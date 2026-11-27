# Thirty Minutes to Quiet

Remotion generator for **the Quiet Half-Hour** — a **30-minute Christian bedtime routine** (not “Bible bedtime stories”). Scripture → story → Lord’s Prayer → sing-along night song → soft fade. Fixed template: **1920×1080 @ 30fps**, exact **30:00**.

**Channel:** Thirty Minutes to Quiet  
**Ritual:** the Quiet Half-Hour  
**Promise:** a complete bedtime routine (Bible story, prayer, familiar night song) so the room can go quiet — no sleep-guarantee claims.

Brand lock (source of truth in Project store): `docs/youtube-brand-lock.md`.

## Workflow

```bash
npm i
npm run dev                          # Studio — open NightDevotional-<slug>
npm run episode:new -- "Generate Episode N: Title"
npm run episode:narrate -- <slug>    # Kokoro TTS → public/episodes/<slug>/audio/
npm run captions:build -- <slug>     # upload pack text: en/nl.srt + youtube-meta.txt + thumbnail-brief.txt
npm run episode:render -- <slug>     # out/<slug>/ full YouTube upload pack (use --test for ~30s smoke)
```

Composition id: `NightDevotional-<slug>` (e.g. `NightDevotional-ep-01-peace-be-still`). Internal IDs stay stable; user-facing copy uses the channel/ritual brand above.

### YouTube upload pack

Every `captions:build` writes pack text under `public/episodes/<slug>/`.  
`episode:render` assembles the full pack in `out/<slug>/`:

| Artifact | Path |
| --- | --- |
| Video | `out/<slug>/<slug>.mp4` |
| Meta (title / description / tags / chapters) | `youtube-meta.txt` |
| Captions EN / NL | `en.srt`, `nl.srt` |
| Thumbnail | `thumbnail.png` |
| Thumbnail brief | `thumbnail-brief.txt` |

Title formula: `[Story hook] | 30-Minute Christian Bedtime Routine`  
Ep-01: `Peace, Be Still | 30-Minute Christian Bedtime Routine`

**Chapters** in `youtube-meta.txt` are computed from the Remotion section timeline (narration-aware). Paste them as-is — do not scrub-estimate or re-confirm at publish. Regenerate after any VO or section timing change:

```bash
npm run captions:build -- ep-01-peace-be-still
```

## Music

- **Live beds:** `public/assets/master/{intro,prayer,lullaby-1,lullaby-2,lullaby-3}.mp3` (Studio uses these via `staticFile`).
- **Full-length masters (current):** ACE Music full tracks are live. `MASTER_AUDIO_DEMO_MODE` is **off** — intro / story / prayer beds do **not** loop. `public/assets/master/prayer.mp3` is the supplied ACE Music prayer narration (afinfo 169.464s); the prayer section is that length plus a 4s end pad so the vocal is not cut off. Do not regenerate it. Soft duck under VO still applies. Every composition is **exactly 30 minutes** (`TOTAL_DURATION_SEC`); lullaby fills the remainder with crossfade-looped ~4‑min hymn masters and a final 2‑min fade to silence. See `generation-summary.json` (`demoMode: false`). Short demos remain under `acestep-staging/demo/`; prior ffmpeg placeholders in `arpeggio-backup/`.
- **Generation:** [ACE Music](https://acemusic.ai) online (MCP `ace-music` → `https://acemusic.ai/mcp`). Local ACE-Step is **not** used on this 8GB Mac.
- **Prompts / brief:** agent store `docs/music-brief.md`; `scripts/acestep-track-prompts.sh`.
- **Staging:** `public/assets/master/acestep-staging/` (full exports + `demo/` / `demo-live/`).
- **Lullaby rotation:** Prayer is shared/fixed. Sleep ending rotates across the three hymn masters via `defaultLullabyVariation(episodeNumber)` → `((n - 1) % 3) + 1` (ep 1 → Jesus Loves Me, 2 → This Little Light of Mine, 3 → Be Still, My Soul, 4 → Jesus Loves Me…). Override `lullabyVariation` only when a story needs a specific hymn. Story interludes use `interludeBedsForSleep(sleep)` so they never reuse tonight’s sleep hymn.
- **Preview in Studio:** `npm run dev` → open `NightDevotional-ep-01-peace-be-still` (lullaby‑1). Scrub Intro / Prayer / Lullaby; unmute timeline audio. Override `lullabyVariation` in the episode module to hear lullaby‑2 or lullaby‑3.

## Layout (essentials)

```
src/episodes/          # episode modules + index
public/assets/master/  # live music (+ acestep-staging/)
public/episodes/       # narration, captions, youtube pack text, art
out/<slug>/            # YouTube upload pack (gitignored)
```
