# Kingdom Night Devotional

Remotion (TypeScript) video generator — **1920×1080 @ 30fps**.

## Commands

**Install dependencies**

```console
npm i
```

**Start Remotion Studio**

```console
npm run dev
```

**Render video**

```console
npx remotion render KingdomNightDevotional
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Project layout

- `assets/master/` — working copies / notes for master audio (mirror media into `public/`)
- `public/assets/master/` — master media served via `staticFile("assets/master/...")`
- `episodes/` — per-episode JSON scripts (`episodes/ep01/episode.json`)
- `public/episodes/` — episode images/audio via `staticFile("episodes/...")`
- `src/components/` — DimBackground, StoryCard, PrayerCard
- `src/NightDevotional.tsx` — main timeline composition
- `src/types/episode.ts` — `EpisodeConfig` TypeScript schema

Composition id: `NightDevotional` (1920×1080 @ 30fps). Duration = intro (90s) + story from episode.json + prayer (60s) + lullaby (30 min), minus 45-frame crossfades between scenes.

## Agent skills

Remotion agent skills are installed under `.agents/skills/` (via `npx remotion skills add`). Update with:

```console
npx remotion skills update
```

See [Remotion agents](https://www.remotion.dev/docs/agents).

## Docs

[Remotion fundamentals](https://www.remotion.dev/docs/the-fundamentals)
