#!/usr/bin/env bash
# Short ACE-Step demos (~30s) for review — does NOT build full masters.
# Also expects demo-live/ 30s arpeggio excerpts (created separately or by this script).
# Live Studio masters untouched.
set -u
export PATH="$HOME/.local/bin:$PATH"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ACE="${ACESTEP_HOME:-$HOME/Desktop/workstation/ACE-Step-1.5}"
STAGING="$ROOT/public/assets/master/acestep-staging"
LIVE="$ROOT/public/assets/master"
DEMO="$STAGING/demo"
DEMO_LIVE="$STAGING/demo-live"
LOG="$STAGING/demo-generation.log"
STATUS="$STAGING/STATUS.txt"
CHUNK_SEC="${ACESTEP_CHUNK_SEC:-5}"
CROSS_MS="${ACESTEP_CROSSFADE_MS:-400}"
DEMO_SEC="${ACESTEP_DEMO_SEC:-30}"

if [[ ! -f "$ACE/generate_track.py" ]]; then
  echo "ACE-Step not found at $ACE" >&2
  exit 1
fi

mkdir -p "$DEMO" "$DEMO_LIVE" "$STAGING/chunks"
export PYTHONUNBUFFERED=1
export PYTORCH_ENABLE_MPS_FALLBACK=1
export ACESTEP_CPU_DTYPE="${ACESTEP_CPU_DTYPE:-bfloat16}"
export ACESTEP_INIT_LLM="${ACESTEP_INIT_LLM:-false}"
export ACESTEP_QUANTIZATION="${ACESTEP_QUANTIZATION:-none}"
export ACESTEP_DISK_OFFLOAD="${ACESTEP_DISK_OFFLOAD:-1}"
export ACESTEP_GENERATION_TIMEOUT="${ACESTEP_GENERATION_TIMEOUT:-28800}"
if [[ -f "$ACE/.env" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ACE/.env"
  set +a
fi

{
  echo "started=$(date -Iseconds)"
  echo "mode=short-demos demo_sec=$DEMO_SEC"
  echo "note=Review staging/demo vs staging/demo-live. Full masters not generating."
} >"$STATUS"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG"; }
: >"$LOG"
log "=== ACE-Step short demo job (${DEMO_SEC}s each) ==="

free_ram() {
  ps -axo rss,pid,comm 2>/dev/null | awk '/Cursor Helper \(Renderer\)/ {system("kill "$2" 2>/dev/null")}'
  sleep 1
}

# Live arpeggio 30s excerpts for A/B
for f in intro prayer lullaby-1 lullaby-2 lullaby-3; do
  src="$LIVE/$f.mp3"
  dest="$DEMO_LIVE/${f}-30s.mp3"
  if [[ -s "$dest" ]]; then
    log "SKIP live demo $(basename "$dest")"
    continue
  fi
  if [[ ! -s "$src" ]]; then
    log "MISS live $src"
    continue
  fi
  ffmpeg -y -i "$src" -t 30 -codec:a libmp3lame -q:a 4 "$dest" >>"$LOG" 2>&1
  log "OK live demo $(basename "$dest")"
done

gen_chunk() {
  local caption="$1" bpm="$2" seed="$3" out="$4"
  if [[ -s "$out" ]]; then
    log "SKIP chunk $(basename "$out")"
    return 0
  fi
  free_ram
  local rc=0
  (
    cd "$ACE" && uv run python -u generate_track.py \
      --caption "$caption" --bpm "$bpm" --duration "$CHUNK_SEC" \
      --device cpu --seed "$seed" --quantization none --out "$out"
  ) >>"$LOG" 2>&1 || rc=$?
  if [[ "$rc" -ne 0 || ! -s "$out" ]]; then
    log "FAIL chunk $(basename "$out") rc=$rc"
    rm -f "$out"
    return 1
  fi
  log "OK chunk $(basename "$out") ($(wc -c <"$out") bytes)"
  return 0
}

concat_chunks() {
  local dest="$1" target_sec="$2"
  shift 2
  local files=("$@")
  local n=${#files[@]}
  if (( n == 0 )); then
    log "FAIL concat empty for $dest"
    return 1
  fi
  if (( n == 1 )); then
    ffmpeg -y -i "${files[0]}" -t "$target_sec" -codec:a libmp3lame -q:a 4 "$dest" >>"$LOG" 2>&1 \
      || cp -f "${files[0]}" "$dest"
    return 0
  fi
  local filter="" inputs=() i cross
  for i in "${!files[@]}"; do
    inputs+=(-i "${files[$i]}")
  done
  cross=$(python3 -c "print($CROSS_MS/1000)")
  if (( n == 2 )); then
    filter="[0][1]acrossfade=d=${cross}:c1=tri:c2=tri"
  else
    filter="[0][1]acrossfade=d=${cross}:c1=tri:c2=tri[a1];"
    local prev="a1"
    for ((i=2; i<n-1; i++)); do
      filter+="[${prev}][${i}]acrossfade=d=${cross}:c1=tri:c2=tri[a${i}];"
      prev="a${i}"
    done
    filter+="[${prev}][$((n-1))]acrossfade=d=${cross}:c1=tri:c2=tri"
  fi
  local tmp="${dest}.tmp.mp3"
  ffmpeg -y "${inputs[@]}" -filter_complex "$filter" -codec:a libmp3lame -q:a 4 "$tmp" >>"$LOG" 2>&1 || {
    log "FAIL ffmpeg concat $dest"
    return 1
  }
  ffmpeg -y -i "$tmp" -t "$target_sec" -codec:a libmp3lame -q:a 4 "$dest" >>"$LOG" 2>&1 || mv -f "$tmp" "$dest"
  rm -f "$tmp"
  log "OK demo $(basename "$dest") ($(wc -c <"$dest") bytes) ${target_sec}s"
  return 0
}

build_demo() {
  local stem="$1" bpm="$2" base_seed="$3" caption="$4"
  local out="$DEMO/${stem}-${DEMO_SEC}s.mp3"
  if [[ -s "$out" ]]; then
    log "SKIP demo $(basename "$out")"
    return 0
  fi
  local n
  n=$(python3 -c "import math; c=$CHUNK_SEC; x=$CROSS_MS/1000; t=$DEMO_SEC; print(max(1, math.ceil((t-x)/(c-x)) if c>x else math.ceil(t/c)))")
  log "START demo $stem ${DEMO_SEC}s chunks=$n"
  local chunks=() i seed cpath
  for ((i=0; i<n; i++)); do
    seed=$((base_seed + i * 17))
    # Reuse intro chunks from aborted full run when present
    if [[ "$stem" == "intro" && -s "$STAGING/chunks/intro-c${i}-s${seed}.mp3" ]]; then
      cpath="$STAGING/chunks/intro-c${i}-s${seed}.mp3"
      log "REUSE $(basename "$cpath")"
    else
      cpath="$STAGING/chunks/demo-${stem}-c${i}-s${seed}.mp3"
      if ! gen_chunk "$caption" "$bpm" "$seed" "$cpath"; then
        log "FAIL demo $stem (chunk $i)"
        return 1
      fi
    fi
    chunks+=("$cpath")
  done
  concat_chunks "$out" "$DEMO_SEC" "${chunks[@]}"
}

# Keep preview in demo folder
if [[ -s "$STAGING/preview-20s.mp3" && ! -s "$DEMO/preview-20s.mp3" ]]; then
  cp -f "$STAGING/preview-20s.mp3" "$DEMO/preview-20s.mp3"
  log "Copied preview-20s into demo/"
fi

build_demo "intro" 58 101 \
  "gentle felt piano and harp opening melody, warm lullaby introduction, peaceful Christian night devotion, no drones no humming, 58 BPM, instrumental"

build_demo "prayer" 55 202 \
  "quiet solo felt piano melody, reverent prayer atmosphere, sparse and intimate, no drones no humming, 55 BPM, instrumental"

build_demo "lullaby-1" 55 303 \
  "Jesus Loves Me inspired lullaby, soft felt piano melody only, gentle childlike peace, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

build_demo "lullaby-2" 55 404 \
  "All Through the Night inspired lullaby, soft acoustic guitar melody with warm strings, tender night hush, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

build_demo "lullaby-3" 55 505 \
  "Be Still My Soul inspired lullaby, felt piano melody with soft airy pad accents, serene calm, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

{
  echo "finished=$(date -Iseconds)"
  echo "demo_ace:"
  ls -la "$DEMO"/*.mp3 2>/dev/null || echo "(none)"
  echo "demo_live:"
  ls -la "$DEMO_LIVE"/*.mp3 2>/dev/null || echo "(none)"
} | tee -a "$STATUS" | tee -a "$LOG"
log "=== DEMO DONE — review demo/ vs demo-live/ ==="
echo "done=$(date -Iseconds)" >>"$STATUS"
echo "mode=short-demos-ready-for-review" >>"$STATUS"
