# ACE-Step 1.5 (local)

Open-source music generation for Kingdom Night Devotional master audio.

Upstream: https://github.com/ACE-Step/ACE-Step-1.5

## Setup (Apple Silicon)

This folder keeps our thin `generate_track.py` wrapper in git. The full ACE-Step
upstream tree + `.venv` are local-only (gitignored). If upstream sources are
missing, clone them first:

```bash
# from repo root
rm -rf tools/ace-step-tmp
git clone --depth 1 https://github.com/ACE-Step/ACE-Step-1.5.git tools/ace-step-tmp
# preserve our wrapper + README
cp tools/ace-step/generate_track.py tools/ace-step/README.md /tmp/
rsync -a --exclude '.git' tools/ace-step-tmp/ tools/ace-step/
cp /tmp/generate_track.py /tmp/README.md tools/ace-step/
rm -rf tools/ace-step-tmp

cd tools/ace-step
curl -LsSf https://astral.sh/uv/install.sh | sh   # if needed
uv sync

# Download model weights (needs several GB free disk)
uv run acestep-download

# Optional: Gradio UI / API (MLX)
./start_gradio_ui_macos.sh
./start_api_server_macos.sh
```

Configured for **MPS** with **CPU offload** via `generate_track.py`.

## Generate one track

```bash
uv run python generate_track.py \
  --caption "gentle felt piano lullaby" \
  --bpm 55 \
  --duration 60 \
  --device mps \
  --out /tmp/out.mp3
```

Master batch generation (prefers ACE-Step, auto-fallback to ffmpeg):

```bash
cd ../..
npm run generate:master-audio
# or force regenerate:
npx tsx scripts/generate-master-audio.ts --force
```
