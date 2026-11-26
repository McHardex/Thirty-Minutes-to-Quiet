#!/usr/bin/env python3
"""Generate one instrumental track with ACE-Step 1.5 (Apple Silicon MPS / CPU offload).

Usage:
  uv run python generate_track.py \
    --caption "..." --bpm 55 --duration 60 --out /path/to/out.mp3

Exit codes:
  0 success
  2 init / download / generation failure (caller should fallback)
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

os.environ.pop("http_proxy", None)
os.environ.pop("https_proxy", None)
os.environ.pop("HTTP_PROXY", None)
os.environ.pop("HTTPS_PROXY", None)
os.environ.pop("ALL_PROXY", None)

# Prefer DiT-only path when LM weights are unavailable.
os.environ.setdefault("ACESTEP_INIT_LLM", "false")
# Avoid float32 inflate of the bf16 turbo checkpoint on low-RAM Apple Silicon.
os.environ.setdefault("ACESTEP_CPU_DTYPE", "bfloat16")

PROJECT_ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(PROJECT_ROOT))


def convert_to_mp3(src: Path, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() == ".mp3":
        shutil.copy2(src, dest)
        return
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(src),
        "-codec:a",
        "libmp3lame",
        "-q:a",
        "4",
        str(dest),
    ]
    subprocess.run(cmd, check=True, capture_output=True)


def apply_lowmem_patches() -> None:
    """Keep DiT load under 8GB unified memory (tracked; upstream package is gitignored).

    Upstream CPU/MPS init uses float32, which inflates the bf16 turbo weights
    (~4.5GB → ~9GB) and gets jetsam-killed on 8GB Macs. Force bf16 right before
    DiT load and request low_cpu_mem_usage on from_pretrained.
    """
    import torch
    from transformers import AutoModel

    from acestep.core.generation.handler.init_service_loader import (
        InitServiceLoaderMixin,
    )

    if getattr(apply_lowmem_patches, "_applied", False):
        return

    _orig_load = InitServiceLoaderMixin._load_main_model_from_checkpoint
    _orig_from_pretrained = AutoModel.from_pretrained

    def _from_pretrained_lowmem(*args, **kwargs):
        kwargs.setdefault("low_cpu_mem_usage", True)
        return _orig_from_pretrained(*args, **kwargs)

    def _load_main_model_lowmem(self, *args, **kwargs):
        device = getattr(self, "device", "cpu")
        if device in ("cpu", "mps") and getattr(self, "dtype", None) == torch.float32:
            self.dtype = torch.bfloat16
            print(
                "[ace-step] lowmem patch: forcing dtype=bfloat16 before DiT load",
                flush=True,
            )
        return _orig_load(self, *args, **kwargs)

    AutoModel.from_pretrained = _from_pretrained_lowmem  # type: ignore[method-assign]
    InitServiceLoaderMixin._load_main_model_from_checkpoint = _load_main_model_lowmem  # type: ignore[method-assign]
    apply_lowmem_patches._applied = True  # type: ignore[attr-defined]
    print("[ace-step] lowmem patches applied", flush=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="ACE-Step single-track generator")
    parser.add_argument("--caption", required=True)
    parser.add_argument("--lyrics", default="[Instrumental]")
    parser.add_argument("--bpm", type=int, default=55)
    parser.add_argument("--duration", type=float, required=True)
    parser.add_argument("--out", required=True, help="Output .mp3 path")
    parser.add_argument("--config", default="acestep-v15-turbo")
    parser.add_argument("--device", default="mps", help="mps | cpu | auto")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    checkpoints = PROJECT_ROOT / "checkpoints"
    has_weights = checkpoints.exists() and any(checkpoints.iterdir())
    if not has_weights:
        print(
            "[ace-step] checkpoints missing — run `uv run acestep-download` first",
            file=sys.stderr,
        )
        return 2

    try:
        from loguru import logger
        from acestep.handler import AceStepHandler
        from acestep.llm_inference import LLMHandler
        from acestep.inference import (
            GenerationParams,
            GenerationConfig,
            generate_music,
        )
    except Exception as exc:  # noqa: BLE001
        print(f"[ace-step] import failed: {exc}", file=sys.stderr)
        return 2

    try:
        apply_lowmem_patches()
    except Exception as exc:  # noqa: BLE001
        print(f"[ace-step] lowmem patch warning: {exc}", flush=True)

    device = args.device
    if device == "mps":
        try:
            import torch

            if not torch.backends.mps.is_available():
                device = "cpu"
                logger.warning("MPS unavailable — falling back to CPU")
        except Exception:  # noqa: BLE001
            device = "cpu"

    dit_handler = AceStepHandler()
    # On 8GB Apple Silicon, DiT must stay on CPU or from_pretrained + .to(mps)
    # spikes past unified memory and the process is jetsam-killed mid-load.
    status_msg, ok = dit_handler.initialize_service(
        project_root=str(PROJECT_ROOT),
        config_path=args.config,
        device=device,
        offload_to_cpu=True,
        offload_dit_to_cpu=True,
        use_mlx_dit=False,
    )
    if not ok:
        print(f"[ace-step] DiT init failed: {status_msg}", file=sys.stderr)
        return 2

    # thinking=False skips LM planning; still construct a handler object.
    llm_handler = LLMHandler()

    params = GenerationParams(
        task_type="text2music",
        thinking=False,
        caption=args.caption,
        lyrics=args.lyrics,
        instrumental=True,
        bpm=args.bpm,
        duration=float(args.duration),
        vocal_language="en",
        inference_steps=8,
        guidance_scale=1.0,
        seed=args.seed,
    )
    config = GenerationConfig(batch_size=1, audio_format="wav")

    with tempfile.TemporaryDirectory(prefix="ace-step-out-") as tmp:
        result = generate_music(
            dit_handler,
            llm_handler,
            params=params,
            config=config,
            save_dir=tmp,
        )
        if not result.success or not result.audios:
            print(
                f"[ace-step] generation failed: {getattr(result, 'error', None) or getattr(result, 'status_message', 'unknown')}",
                file=sys.stderr,
            )
            return 2

        src = Path(result.audios[0]["path"])
        try:
            convert_to_mp3(src, out_path)
        except Exception as exc:  # noqa: BLE001
            print(f"[ace-step] ffmpeg convert failed: {exc}", file=sys.stderr)
            return 2

    print(f"[ace-step] wrote {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
