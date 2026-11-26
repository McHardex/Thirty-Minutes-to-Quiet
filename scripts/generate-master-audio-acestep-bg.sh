#!/usr/bin/env bash
# Background ACE-Step master generation into staging (does not replace live fallback masters).
# Live Studio keeps using public/assets/master/*.mp3 until you promote staging files.
set -u
export PATH="$HOME/.local/bin:$PATH"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ACE="${ACESTEP_HOME:-$HOME/Desktop/workstation/ACE-Step-1.5}"
STAGING="$ROOT/public/assets/master/acestep-staging"
LOG="$ROOT/public/assets/master/acestep-staging/generation.log"
STATUS="$ROOT/public/assets/master/acestep-staging/STATUS.txt"

if [[ ! -f "$ACE/generate_track.py" ]]; then
  echo "ACE-Step not found at $ACE (set ACESTEP_HOME). See tools/ace-step/README.md" >&2
  exit 1
fi

mkdir -p "$STAGING"
: >"$LOG"
{
  echo "started=$(date -Iseconds)"
  echo "device=cpu-then-mps"
  echo "note=Live masters use soft arpeggio fallback until you promote staging ACE-Step files."
  echo "offload=dit-on-cpu use_mlx_dit=false"
} >"$STATUS"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG"; }

# On 8GB Apple Silicon, prefer CPU + DiT offload first (MPS jetsam-kills mid-load).
# Fall back to MPS only if CPU fails.
export PYTHONUNBUFFERED=1
export PYTORCH_ENABLE_MPS_FALLBACK=1
# Tier-2 8GB: native bf16 + accelerate disk offload (see ACE-Step-1.5/.env).
export ACESTEP_CPU_DTYPE="${ACESTEP_CPU_DTYPE:-bfloat16}"
export ACESTEP_INIT_LLM="${ACESTEP_INIT_LLM:-false}"
export ACESTEP_QUANTIZATION="${ACESTEP_QUANTIZATION:-none}"
export ACESTEP_DISK_OFFLOAD="${ACESTEP_DISK_OFFLOAD:-1}"
export ACESTEP_GENERATION_TIMEOUT="${ACESTEP_GENERATION_TIMEOUT:-28800}"
# Prefer workstation ACE-Step .env when present
if [[ -f "$ACE/.env" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ACE/.env"
  set +a
fi

run_ace() {
  local caption="$1" bpm="$2" duration="$3" seed="$4" out="$5" device="$6"
  local rc=0
  (
    cd "$ACE" && uv run python -u generate_track.py \
      --caption "$caption" \
      --bpm "$bpm" \
      --duration "$duration" \
      --device "$device" \
      --seed "$seed" \
      --out "$out"
  ) >>"$LOG" 2>&1 || rc=$?
  if [[ "$rc" -ne 0 ]]; then
    log "run_ace exit=$rc device=$device out=$out"
  fi
  return "$rc"
}

generate_one() {
  local name="$1" duration="$2" bpm="$3" seed="$4" caption="$5"
  local out="$STAGING/$name"
  if [[ -f "$out" && -s "$out" ]]; then
    log "SKIP $name (already exists)"
    return 0
  fi
  log "START $name (${duration}s @ ${bpm} BPM) device=cpu"
  if run_ace "$caption" "$bpm" "$duration" "$seed" "$out" cpu; then
    log "OK $name ($(wc -c <"$out") bytes) via cpu"
    return 0
  fi
  log "cpu failed for $name — retrying on mps"
  rm -f "$out"
  if run_ace "$caption" "$bpm" "$duration" "$seed" "$out" mps; then
    log "OK $name ($(wc -c <"$out") bytes) via mps"
    return 0
  fi
  log "FAIL $name"
  return 1
}

log "=== ACE-Step background job ==="
log "Staging: $STAGING"

# Short preview first so quality can be checked without waiting for all masters
generate_one "preview-20s.mp3" 20 55 42 \
  "gentle felt piano melody, warm night lullaby, peaceful Christian devotion, no drones no humming, instrumental"

# Full masters (aligned with scripts/generate-master-audio.ts)
generate_one "intro.mp3" 45 58 101 \
  "gentle felt piano and harp opening melody, warm lullaby introduction, peaceful Christian night devotion, no drones no humming, 58 BPM, instrumental"

generate_one "prayer.mp3" 60 55 202 \
  "quiet solo felt piano melody, reverent prayer atmosphere, sparse and intimate, no drones no humming, 55 BPM, instrumental"

generate_one "lullaby-1.mp3" 120 55 303 \
  "Jesus Loves Me inspired lullaby, soft felt piano melody only, gentle childlike peace, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

generate_one "lullaby-2.mp3" 120 55 404 \
  "All Through the Night inspired lullaby, soft acoustic guitar melody with warm strings, tender night hush, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

generate_one "lullaby-3.mp3" 120 55 505 \
  "Be Still My Soul inspired lullaby, felt piano melody with soft airy pad accents, serene calm, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

{
  echo "finished=$(date -Iseconds)"
  echo "files:"
  ls -la "$STAGING"/*.mp3 2>/dev/null || echo "(none)"
} | tee -a "$STATUS" | tee -a "$LOG"

log "=== DONE ==="
echo "done=$(date -Iseconds)" >>"$STATUS"
