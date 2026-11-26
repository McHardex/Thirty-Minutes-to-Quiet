#!/usr/bin/env bash
# Wait until the Mac has enough free RAM, then start ACE-Step staging generation.
# On 8GB machines, Chrome + Cursor often leave too little headroom for DiT diffusion.
set -u
export PATH="$HOME/.local/bin:$PATH"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAGING="$ROOT/public/assets/master/acestep-staging"
LOG="$STAGING/watchdog.log"
BG="$ROOT/scripts/generate-master-audio-acestep-chunked.sh"
# Require roughly this much unused PhysMem (MB) before launching.
MIN_FREE_MB="${ACESTEP_MIN_FREE_MB:-1200}"
# Soft check: Chrome RSS should be under this (MB) when possible.
MAX_CHROME_MB="${ACESTEP_MAX_CHROME_MB:-800}"

mkdir -p "$STAGING"
log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG"; }

free_mb() {
  # PhysMem unused from top (MB). Fallback 0.
  local v
  v="$(top -l 1 -s 0 2>/dev/null | sed -n 's/.*[^0-9]\([0-9][0-9]*\)M unused.*/\1/p' | head -1)"
  if [[ -z "$v" ]]; then echo 0; else echo "$v"; fi
}

chrome_mb() {
  ps -axo rss,comm 2>/dev/null | awk '/Google Chrome/ {s+=$1} END {printf "%.0f\n", s/1024}'
}

# Demo-first: only require preview unless ACESTEP_FULL_MASTERS=1
if [[ "${ACESTEP_FULL_MASTERS:-0}" == "1" || "${ACESTEP_FULL_MASTERS:-0}" == "true" ]]; then
  needed=(preview-20s.mp3 intro.mp3 prayer.mp3 lullaby-1.mp3 lullaby-2.mp3 lullaby-3.mp3)
else
  needed=(preview-20s.mp3)
fi
all_done() {
  local f
  for f in "${needed[@]}"; do
    [[ -s "$STAGING/$f" ]] || return 1
  done
  return 0
}

if all_done; then
  log "All staging masters already present — exiting"
  exit 0
fi

log "Watchdog start (min_free=${MIN_FREE_MB}MB max_chrome=${MAX_CHROME_MB}MB)"
while true; do
  if all_done; then
    log "All staging masters present — done"
    exit 0
  fi
  if pgrep -f 'generate-master-audio-acestep-chunked.sh|generate_track.py' >/dev/null 2>&1; then
    log "Generation already running — waiting"
    sleep 60
    continue
  fi
  free="$(free_mb)"
  chrome="$(chrome_mb)"
  free="${free:-0}"
  chrome="${chrome:-0}"
  # Non-numeric fallbacks (top/ps glitches must not abort the loop).
  [[ "$free" =~ ^[0-9]+$ ]] || free=0
  [[ "$chrome" =~ ^[0-9]+$ ]] || chrome=0
  log "free=${free}MB chrome=${chrome}MB"
  if (( free >= MIN_FREE_MB && chrome <= MAX_CHROME_MB )); then
    log "Memory gate open — launching ACE-Step staging job"
    nohup bash "$BG" >>"$STAGING/nohup.out" 2>&1 &
    log "launched pid=$!"
    # Give it time; if it dies quickly, loop will retry when free again
    sleep 120
  else
    log "Waiting for free RAM (close Chrome / spare Cursor windows)"
    sleep 45
  fi
done
