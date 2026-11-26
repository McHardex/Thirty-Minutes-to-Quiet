#!/usr/bin/env bash
# Chunked ACE-Step staging: generate proven-safe 5s clips, crossfade-concat to targets.
# Live masters untouched. Requires ACE-Step at ACESTEP_HOME.
set -u
export PATH="$HOME/.local/bin:$PATH"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ACE="${ACESTEP_HOME:-$HOME/Desktop/workstation/ACE-Step-1.5}"
STAGING="$ROOT/public/assets/master/acestep-staging"
LOG="$STAGING/generation.log"
STATUS="$STAGING/STATUS.txt"
CHUNK_SEC="${ACESTEP_CHUNK_SEC:-5}"
CROSS_MS="${ACESTEP_CROSSFADE_MS:-400}"

if [[ ! -f "$ACE/generate_track.py" ]]; then
  echo "ACE-Step not found at $ACE" >&2
  exit 1
fi

mkdir -p "$STAGING/chunks"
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
  echo "mode=chunked chunk_sec=$CHUNK_SEC crossfade_ms=$CROSS_MS"
  echo "note=Live masters untouched; staging only."
} >"$STATUS"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG"; }
: >>"$LOG"
log "=== ACE-Step chunked staging job ==="

# Kill spare Cursor renderers to free unified memory (best-effort).
free_ram() {
  ps -axo rss,pid,comm 2>/dev/null | awk '/Cursor Helper \(Renderer\)/ {system("kill "$2" 2>/dev/null")}'
  sleep 1
}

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

# Concat list of mp3s with acrossfade into dest lasting ~target_sec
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
    cp -f "${files[0]}" "$dest"
    return 0
  fi
  # Build ffmpeg acrossfade chain
  local filter="" inputs=()
  local i
  for i in "${!files[@]}"; do
    inputs+=(-i "${files[$i]}")
  done
  local cross
  cross=$(python3 -c "print($CROSS_MS/1000)")
  # sequential acrossfade: [0][1]acrossfade -> [a01]; [a01][2]acrossfade ...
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
  # Trim/pad to target length
  ffmpeg -y -i "$tmp" -t "$target_sec" -codec:a libmp3lame -q:a 4 "$dest" >>"$LOG" 2>&1 || {
    # if shorter than target, just use concat result
    mv -f "$tmp" "$dest"
  }
  rm -f "$tmp"
  log "OK concat $(basename "$dest") ($(wc -c <"$dest") bytes) target=${target_sec}s"
  return 0
}

build_track() {
  local name="$1" target_sec="$2" bpm="$3" base_seed="$4" caption="$5"
  local out="$STAGING/$name"
  if [[ -s "$out" ]]; then
    log "SKIP $name (exists)"
    return 0
  fi
  # Need enough chunks so sum - overlaps ≈ target
  # each join loses CROSS_MS; approx n * chunk ≈ target + (n-1)*cross
  local n
  n=$(python3 -c "import math; c=$CHUNK_SEC; x=$CROSS_MS/1000; t=$target_sec; print(max(1, math.ceil((t-x)/(c-x)) if c>x else math.ceil(t/c)))")
  log "START $name target=${target_sec}s chunks=$n"
  local chunks=()
  local i seed cpath
  for ((i=0; i<n; i++)); do
    seed=$((base_seed + i * 17))
    cpath="$STAGING/chunks/${name%.mp3}-c${i}-s${seed}.mp3"
    if ! gen_chunk "$caption" "$bpm" "$seed" "$cpath"; then
      log "FAIL $name (chunk $i)"
      return 1
    fi
    chunks+=("$cpath")
  done
  concat_chunks "$out" "$target_sec" "${chunks[@]}"
}


loop_to_duration() {
  local src="$1" dest="$2" target_sec="$3"
  local dur
  dur=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$src" 2>/dev/null || echo 0)
  python3 - "$src" "$dest" "$target_sec" "$dur" "$CROSS_MS" <<'PY2'
import subprocess, sys
src, dest, target, dur, cross_ms = sys.argv[1:6]
target = float(target); dur = float(dur or 0); cross = float(cross_ms)/1000
if dur <= 0:
    raise SystemExit(f"bad duration for {src}")
# Build stream_loop then trim
# Use acrossfade loop: concat copies with acrossfade at seams
n = max(1, int(__import__("math").ceil((target + cross) / max(dur - cross, 0.1))))
inputs = []
args = ["ffmpeg", "-y"]
for i in range(n):
    args += ["-i", src]
if n == 1:
    args += ["-t", str(target), "-codec:a", "libmp3lame", "-q:a", "4", dest]
else:
    filt = f"[0][1]acrossfade=d={cross}:c1=tri:c2=tri"
    if n == 2:
        filter_complex = filt
    else:
        parts = [f"[0][1]acrossfade=d={cross}:c1=tri:c2=tri[a1]"]
        prev = "a1"
        for i in range(2, n-1):
            parts.append(f"[{prev}][{i}]acrossfade=d={cross}:c1=tri:c2=tri[a{i}]")
            prev = f"a{i}"
        parts.append(f"[{prev}][{n-1}]acrossfade=d={cross}:c1=tri:c2=tri")
        filter_complex = ";".join(parts)
    args += ["-filter_complex", filter_complex, "-t", str(target), "-codec:a", "libmp3lame", "-q:a", "4", dest]
subprocess.run(args, check=True)
print(f"looped {src} -> {dest} target={target}s n={n}")
PY2
}

build_looped_track() {
  local name="$1" target_sec="$2" unique_sec="$3" bpm="$4" base_seed="$5" caption="$6"
  local out="$STAGING/$name"
  local unique="$STAGING/chunks/${name%.mp3}-unique.mp3"
  if [[ -s "$out" ]]; then
    log "SKIP $name (exists)"
    return 0
  fi
  if [[ ! -s "$unique" ]]; then
    build_track "${name%.mp3}-unique.mp3" "$unique_sec" "$bpm" "$base_seed" "$caption" || return 1
    # build_track writes to STAGING/; move into chunks
    mv -f "$STAGING/${name%.mp3}-unique.mp3" "$unique"
  fi
  log "LOOP $name unique=$(wc -c <"$unique") -> ${target_sec}s"
  loop_to_duration "$unique" "$out" "$target_sec" || return 1
  log "OK $name ($(wc -c <"$out") bytes)"
}


# Default: demo preview only. Set ACESTEP_FULL_MASTERS=1 after you approve quality.
FULL_MASTERS="${ACESTEP_FULL_MASTERS:-0}"

build_track "preview-20s.mp3" 20 55 42 \
  "gentle felt piano melody, warm night lullaby, peaceful Christian devotion, no drones no humming, instrumental"

if [[ "$FULL_MASTERS" != "1" && "$FULL_MASTERS" != "true" && "$FULL_MASTERS" != "yes" ]]; then
  log "Demo-only mode (preview-20s). Set ACESTEP_FULL_MASTERS=1 after approval to build intro/prayer/lullabies."
else
  log "Full masters mode enabled"

  # shellcheck source=acestep-track-prompts.sh
  source "$ROOT/scripts/acestep-track-prompts.sh"
  build_track "intro.mp3" 45 "$ACESTEP_BPM_INTRO" "$ACESTEP_SEED_INTRO" \
    "$ACESTEP_PROMPT_INTRO"

  build_track "prayer.mp3" 60 55 202 \
    "quiet solo felt piano melody, reverent prayer atmosphere, sparse and intimate, no drones no humming, 55 BPM, instrumental"

  build_looped_track "lullaby-1.mp3" 120 30 55 303 \
    "Jesus Loves Me inspired lullaby, soft felt piano melody only, gentle childlike peace, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

  build_looped_track "lullaby-2.mp3" 120 30 55 404 \
    "All Through the Night inspired lullaby, soft acoustic guitar melody with warm strings, tender night hush, no drones no humming, seamless loop friendly, 55 BPM, instrumental"

  build_looped_track "lullaby-3.mp3" 120 30 55 505 \
    "Be Still My Soul inspired lullaby, felt piano melody with soft airy pad accents, serene calm, no drones no humming, seamless loop friendly, 55 BPM, instrumental"
fi

{
  echo "finished=$(date -Iseconds)"
  echo "files:"
  ls -la "$STAGING"/*.mp3 2>/dev/null || echo "(none)"
} | tee -a "$STATUS" | tee -a "$LOG"
log "=== DONE ==="
echo "done=$(date -Iseconds)" >>"$STATUS"
