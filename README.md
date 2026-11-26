# Kingdom Night Devotional

Remotion bedtime video — **1920×1080 @ 30fps**. Scripture → story → Lord’s Prayer → sing-along lullaby → sleep music (~33 min).

## Workflow

```bash
npm i
npm run dev                          # Studio — open NightDevotional-<slug>
npm run episode:new -- "Generate Episode N: Title"
npm run episode:narrate -- <slug>    # Kokoro TTS → public/episodes/<slug>/audio/
npm run captions:build -- <slug>     # en/nl.srt + youtube-meta.txt
npm run episode:render -- <slug>     # out/<slug>/ (use --test for ~30s smoke)
```

Composition id: `NightDevotional-<slug>` (e.g. `NightDevotional-ep-01-peace-be-still`).

## Music

- **Live beds:** `public/assets/master/{intro,prayer,lullaby-1,lullaby-2,lullaby-3}.mp3` (Studio uses these).
- **ACE-Step install:** `~/Desktop/workstation/ACE-Step-1.5` (`ACESTEP_HOME`).
- **Prompts / brief:** agent store `docs/music-brief.md`; captions in `scripts/acestep-track-prompts.sh`.
- **Demos (review before promoting):** `public/assets/master/acestep-staging/demo/` (ACE) and `…/demo-live/` (live 30s cuts). Staging never overwrites live masters until you copy files over.

### 8GB Mac

Run ACE-Step from **Terminal.app** (not inside Cursor). Quit Studio / spare Cursor windows first. One clip at a time. Example:

```bash
cd ~/Desktop/workstation/ACE-Step-1.5
set -a; source .env; set +a
uv run python -u generate_track.py \
  --caption "…" --bpm 68 --duration 30 --device cpu --quantization none \
  --out ~/Desktop/workstation/kingdom-night-devotional/public/assets/master/acestep-staging/demo/intro-30s.mp3
```

## Layout (essentials)

```
src/episodes/          # episode modules + index
public/assets/master/  # live music (+ acestep-staging/)
public/episodes/       # narration, captions, art
out/<slug>/            # publish bundle (gitignored)
```
