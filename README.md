# Kingdom Night Devotional

Remotion (TypeScript) bedtime video generator — **1920×1080 @ 30fps**.

Each episode is a quiet family night: opening Scripture → warm Bible story → Lord’s Prayer → 10-minute sing-along lullaby → soft instrumental sleep (about **33 minutes** total).

## Quick start

```bash
npm i
npm run dev
```

Open Studio and select a composition such as **`NightDevotional-ep-01-peace-be-still`**.

## Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Remotion Studio (preview timeline) |
| `npm run lint` | ESLint + TypeScript check |
| `npm run captions:build -- <slug>` | Build captions + YouTube meta for one episode |
| `npm run episode:narrate -- <slug>` | Local Kokoro TTS → `public/episodes/<slug>/audio/` |
| `npm run episode:new -- "Generate Episode N: Title"` | Agent workflow to author a new episode |
| `npm run episode:render -- <slug>` | Full publish bundle → `out/<slug>/` |
| `npm run episode:render -- <slug> --test` | 30s verification render (frames 0–900) |
| `npm run generate:master-audio` | Generate master music beds into `public/assets/master/` |

Examples:

```bash
npm run captions:build -- ep-01-peace-be-still
npm run episode:render -- ep-01-peace-be-still --test
npm run episode:new -- "Generate Episode 2: Jonah and the Fish"
```

## Episode workflow

1. **Author** — TypeScript module at `src/episodes/ep-XX-<slug>.ts` (NKJV verse, story beats, Dutch `nl`, lullaby variation). Register once in `src/episodes/index.ts`.
2. **Captions** — `npm run captions:build -- ep-XX-<slug>` writes sidecars under `public/episodes/<slug>/`.
3. **Preview** — `npm run dev`, open `NightDevotional-<slug>`.
4. **Publish** — `npm run episode:render -- ep-XX-<slug>` writes the YouTube-ready bundle under `out/<slug>/`.

Cursor rule: `.cursor/rules/new-episode.mdc` (triggered by “Generate Episode N: Title”).

## Generated files — what each is for

### Captions & meta (`public/episodes/<slug>/`)

Built by `scripts/build-captions.ts`. These are the **source** sidecars; the render step copies them into `out/`. Timestamps follow narration `durations.json` when present.

| File | Meant for |
|------|-----------|
| **`en.srt`** | English subtitles timed to the 30fps composition (intro, story, prayer, lullaby lyrics). Upload as the English track on YouTube (or burn in later if you choose). |
| **`nl.srt`** | Dutch (`nl`) child-friendly subtitles with the same timestamps as `en.srt`. Second language track for bilingual families. |
| **`youtube-meta.txt`** | Ready-to-paste YouTube **title**, warm family **description** (includes NKJV reference), and **chapter markers** (`MM:SS` labels: Opening Scripture, Bedtime Story, The Lord’s Prayer, 10-Minute Sing-Along Lullaby, 20-Minute Instrumental Sleep). |

### Narration (`public/episodes/<slug>/audio/`)

Built by `scripts/generate-narration.ts` (local **Kokoro** TTS — no cloud API keys). Voice defaults to `af_heart` (`TTS_VOICE` to override). Background music softly ducks under these clips in Remotion.

| File | Meant for |
|------|-----------|
| **`verse.wav`** | Spoken NKJV verse during the twilight intro (speed 0.95). |
| **`story-part1-XX.wav`** | Spoken story beats, part 1 (speed 0.95). |
| **`mid-story-cue.wav`** | Quiet “snuggle deeper” transition (speed 0.88). |
| **`story-part2-XX.wav`** | Shorter lulling closing beats (speed 0.88). |
| **`durations.json`** | Clip lengths at 30fps plus scene durations with **2s breathing gaps** — drives Remotion timing + captions. |

### Publish bundle (`out/<slug>/`)

Built by `scripts/render-episode.ts` (`npm run episode:render`). Gitignored — regenerate anytime.

| File | Meant for |
|------|-----------|
| **`<slug>.mp4`** | The final H.264 + AAC video to upload to YouTube (or share). Full render ≈ full episode; `--test` is a ~30s smoke check only. |
| **`thumbnail.png`** | Suggested YouTube thumbnail — still from the warm opening title/verse card (intro, before sleep dim). |
| **`en.srt`** | Copy of the English captions for upload alongside the MP4. |
| **`nl.srt`** | Copy of the Dutch captions for upload alongside the MP4. |
| **`youtube-meta.txt`** | Copy of the paste block — use when filling the YouTube upload form. |

### Master audio (`public/assets/master/`)

Shared music beds used by every episode (via Remotion `staticFile`).

| File | Meant for |
|------|-----------|
| **`intro.mp3`** | Soft opening bed under the twilight Scripture card. |
| **`prayer.mp3`** | Quiet bed under the candlelight Lord’s Prayer. |
| **`lullaby-1.mp3`** | 30-min loop variation 1 (*Jesus Loves Me*). |
| **`lullaby-2.mp3`** | Variation 2 (*All Through the Night*). |
| **`lullaby-3.mp3`** | Variation 3 (*Be Still, My Soul*). |
| **`acestep-staging/`** | Optional ACE-Step AI renders (staging only). Does **not** replace live masters until you copy files over after reviewing quality. Studio keeps using the soft arpeggio fallback until then. |

Generate / regenerate masters:

```bash
# ACE-Step install is outside this repo (default):
#   ~/Desktop/workstation/ACE-Step-1.5
# Override with ACESTEP_HOME if needed. See tools/ace-step/README.md.

npm run generate:master-audio
# soft plucked arpeggio beds (no continuous drone):
MUSIC_PROVIDER=fallback npm run generate:master-audio -- --force
# background ACE-Step into staging (does not touch live masters):
./scripts/generate-master-audio-acestep-bg.sh
```

### Episode media (`public/episodes/epXX/`)

Per-episode images (and optional mid-story cue audio) referenced by the episode module’s `imagePath` / `audioPath`. Not auto-generated by the caption/render scripts — place artwork here for Remotion to load.

## Project layout

```
src/
  episodes/          # ep-XX-<slug>.ts modules + index registry
  components/        # DimBackground, StoryCard, PrayerCard, audio helpers
  timeline/          # section offsets, YouTube meta builder
  types/episode.ts   # EpisodeConfig + nl + EpisodeModule
  NightDevotional.tsx
  Root.tsx           # one Composition per registered slug
scripts/
  build-captions.ts
  render-episode.ts
  generate-master-audio.ts
public/
  assets/master/     # live music beds (+ optional acestep-staging/)
  episodes/<slug>/   # en.srt, nl.srt, youtube-meta.txt
  episodes/epXX/     # images / cue audio for that episode
out/<slug>/          # publish bundle (gitignored)
.cursor/rules/       # new-episode agent rule
```

Composition id pattern: `NightDevotional-<slug>` (e.g. `NightDevotional-ep-01-peace-be-still`).

Timeline: intro **90s** + story from the episode module + prayer **60s** + lullaby **30 min**, with **45-frame** crossfades between scenes.

## Agent skills

Remotion agent skills live under `.agents/skills/` (`npx remotion skills add`). Update with `npx remotion skills update`.

See [Remotion agents](https://www.remotion.dev/docs/agents) and [fundamentals](https://www.remotion.dev/docs/the-fundamentals).
