#!/usr/bin/env bash
# Background ACE-Step master generation into staging (does not replace live fallback masters).
# Live Studio keeps using public/assets/master/*.mp3 until you promote staging files.
set -u
export PATH="$HOME/.local/bin:$PATH"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ACE="$ROOT/tools/ace-step"
STAGING="$ROOT/public/assets/master/acestep-staging"
LOG="$ROOT/public/assets/master/acestep-staging/generation.log"
STATUS="$ROOT/public/assets/master/acestep-staging/STATUS.txt"

mkdir -p "$STAGING"
{
  echo "started=$(date -Iseconds)"
  echo "device=cpu"
  echo "note=Live fallback masters untouched. Review staging then copy over if you like quality."
} >"$STATUS"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG"; }

generate_one() {
  local name="$1" duration="$2" bpm="$3" seed="$4" caption="$5"
  local out="$STAGING/$name"
  if [[ -f "$out" && -s "$out" ]]; then
    log "SKIP $name (already exists)"
    return 0
  fi
  log "START $name (${duration}s @ ${bpm} BPM)"
  if (
    cd "$ACE" && uv run python generate_track.py \
      --caption "$caption" \
      --bpm "$bpm" \
      --duration "$duration" \
      --device cpu \
      --seed "$seed" \
      --out "$out"
  ) >>"$LOG" 2>&1; then
    log "OK $name ($(wc -c <"$out") bytes)"
    return 0
  else
    log "FAIL $name"
    return 1
  fi
}

log "=== ACE-Step background job ==="
log "Staging: $STAGING"

# Short preview first so quality can be checked without waiting for all masters
generate_one "preview-20s.mp3" 20 55 42 \
  "gentle felt piano soft ambient instrumental night lullaby, peaceful Christian devotion"

# Full masters (same prompts as scripts/generate-master-audio.ts)
generate_one "intro.mp3" 45 58 101 \
  "gentle felt piano and harp opening, warm lullaby introduction, soft ambient pad, peaceful Christian night devotion, 58 BPM, instrumental"

generate_one "prayer.mp3" 60 55 202 \
  "quiet solo felt piano with soft ambient pad, reverent prayer atmosphere, sparse and intimate, 55 BPM, instrumental"

generate_one "lullaby-1.mp3" 120 55 303 \
  "Jesus Loves Me inspired lullaby, felt piano with warm soft vocal hum pads, gentle and childlike peace, seamless loop friendly, 55 BPM, instrumental"

generate_one "lullaby-2.mp3" 120 55 404 \
  "All Through the Night inspired lullaby, soft acoustic guitar and warm strings, tender night hush, seamless loop friendly, 55 BPM, instrumental"

generate_one "lullaby-3.mp3" 120 55 505 \
  "Be Still My Soul inspired lullaby, felt piano and soft ambient pad, serene contemplative calm, seamless loop friendly, 55 BPM, instrumental"

{
  echo "finished=$(date -Iseconds)"
  echo "files:"
  ls -la "$STAGING"/*.mp3 2>/dev/null || echo "(none)"
} | tee -a "$STATUS" | tee -a "$LOG"

log "=== DONE ==="
echo "done=$(date -Iseconds)" >>"$STATUS"
