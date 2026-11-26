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
- **Full-length masters (current):** ACE Music full tracks are live. `MASTER_AUDIO_DEMO_MODE` is **off** — intro / story / prayer beds do **not** loop (tracks cover scene length). Soft duck under VO still applies. Lullaby hymn masters (~4 min) still loop across the 30‑min sleep block until crossfade beds land. See `generation-summary.json` (`demoMode: false`). Short demos remain under `acestep-staging/demo/`; prior ffmpeg placeholders in `arpeggio-backup/`.
- **Generation:** [ACE Music](https://acemusic.ai) online (MCP `ace-music` → `https://acemusic.ai/mcp`). Local ACE-Step is **not** used on this 8GB Mac.
- **Prompts / brief:** agent store `docs/music-brief.md`; `scripts/acestep-track-prompts.sh`.
- **Staging:** `public/assets/master/acestep-staging/` (full exports + `demo/` / `demo-live/`).
- **Preview in Studio:** `npm run dev` → open `NightDevotional-ep-01-peace-be-still` (lullaby‑1). Scrub Intro / Prayer / Lullaby; unmute timeline audio. Swap `lullabyVariation` in the episode module to hear lullaby‑2 (This Little Light of Mine) or lullaby‑3.

## Layout (essentials)

```
src/episodes/          # episode modules + index
public/assets/master/  # live music (+ acestep-staging/)
public/episodes/       # narration, captions, art
out/<slug>/            # publish bundle (gitignored)
```
