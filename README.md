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

- **Live beds:** `public/assets/master/{intro,prayer,lullaby-1,lullaby-2,lullaby-3}.mp3` (Studio uses these via `staticFile`).
- **Demo mode (current):** masters are short ACE Music demos (~45–60s). Remotion **loops** them for the full intro/story beds, prayer, and 30‑min lullaby until full-length tracks replace the same filenames. Soft duck under VO still applies. See `generation-summary.json` (`demoMode: true`) and `arpeggio-backup/` for prior ffmpeg placeholders.
- **Generation:** [ACE Music](https://acemusic.ai) online (MCP `ace-music` → `https://acemusic.ai/mcp`). Local ACE-Step is **not** used on this 8GB Mac.
- **Prompts / brief:** agent store `docs/music-brief.md`; `scripts/acestep-track-prompts.sh`.
- **Review staging:** `public/assets/master/acestep-staging/demo/` (ACE exports) and `…/demo-live/` (30s cuts of live beds). Do not overwrite live masters until you approve and copy.
- **Preview in Studio:** `npm run dev` → open `NightDevotional-ep-01-peace-be-still` (lullaby‑1). Scrub Intro / Prayer / Lullaby; unmute timeline audio. Swap `lullabyVariation` in the episode module to hear lullaby‑2 (This Little Light of Mine) or lullaby‑3.

## Layout (essentials)

```
src/episodes/          # episode modules + index
public/assets/master/  # live music (+ acestep-staging/)
public/episodes/       # narration, captions, art
out/<slug>/            # publish bundle (gitignored)
```
