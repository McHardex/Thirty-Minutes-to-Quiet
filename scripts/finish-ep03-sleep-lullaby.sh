#!/usr/bin/env bash
# Wait for episode-scoped ACE sleep file, remeasure loop constants, then render.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="$ROOT/public/episodes/ep-03-jonah-and-the-big-fish/audio/kingdom-night-lullaby-3-main.mp3"
EP_TS="$ROOT/src/episodes/ep-03-jonah-and-the-big-fish.ts"
MAX_WAIT_SEC="${1:-7200}"
POLL_SEC=15

echo "Waiting up to ${MAX_WAIT_SEC}s for: $TARGET"
elapsed=0
while [[ ! -f "$TARGET" ]]; do
  if (( elapsed >= MAX_WAIT_SEC )); then
    echo "TIMEOUT: sleep lullaby still missing at $TARGET" >&2
    exit 2
  fi
  sleep "$POLL_SEC"
  elapsed=$((elapsed + POLL_SEC))
  if (( elapsed % 60 == 0 )); then
    echo "… still waiting (${elapsed}s)"
  fi
done

echo "Found $(ls -la "$TARGET")"
DURATION="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$TARGET")"
echo "ffprobe duration=$DURATION"

# Leading / trailing silence at -45dB (same as shared lullaby constants)
SILENCE_LOG="$(mktemp)"
ffmpeg -hide_banner -i "$TARGET" -af silencedetect=noise=-45dB:d=0.2 -f null - 2>"$SILENCE_LOG" || true
python3 - "$DURATION" "$SILENCE_LOG" "$EP_TS" <<'PY'
import re, sys
duration = float(sys.argv[1])
log = open(sys.argv[2]).read()
ep_ts = sys.argv[3]
starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", log)]
lead = 0.1
if starts and starts[0] < 0.05 and ends:
    lead = max(0.05, min(2.0, ends[0]))
# Trailing silence: last silence that reaches near EOF
tail = 0.8
track = duration
if starts:
    last_start = starts[-1]
    if duration - last_start >= 0.25:
        tail = max(0.25, duration - last_start)
        # usable loop ends at silence start if mid-track breath is preferred
        # Default: full file minus tiny epsilon when EOF silence exists
        track = last_start if duration - last_start >= 0.25 else duration
# Prefer full duration when no useful EOF silence (will loop with short join)
if tail < 0.25:
    track = duration
    tail = 0.8

def fmt(x: float) -> str:
    return f"{x:.3f}".rstrip("0").rstrip(".") if "." in f"{x:.3f}" else str(x)

text = open(ep_ts).read()
# Replace the three numeric fields inside sleepLullaby block
import re as _re
def repl_field(name, value, s):
    return _re.sub(
        rf"({name}:\s*)[0-9.]+",
        rf"\g<1>{fmt(value)}",
        s,
        count=1,
    )
# Only touch sleepLullaby numbers — match first occurrence after sleepLullaby:
block_m = _re.search(r"sleepLullaby:\s*\{.*?\n\s*\},", text, _re.S)
if not block_m:
    raise SystemExit("sleepLullaby block not found")
block = block_m.group(0)
block2 = block
block2 = repl_field("trackDurationSec", track, block2)
block2 = repl_field("leadSilenceSec", lead, block2)
block2 = repl_field("tailSilenceSec", tail, block2)
text2 = text[: block_m.start()] + block2 + text[block_m.end() :]
open(ep_ts, "w").write(text2)
print(f"Updated sleepLullaby timing: track={fmt(track)} lead={fmt(lead)} tail={fmt(tail)}")
PY
rm -f "$SILENCE_LOG"

cd "$ROOT"
npm run episode:render -- ep-03-jonah-and-the-big-fish
echo "RENDER_DONE"
ls -la "$ROOT/out/ep-03-jonah-and-the-big-fish/main/" 2>/dev/null || true
ls -la "$ROOT/out/ep-03-jonah-and-the-big-fish/shorts/" 2>/dev/null || true
