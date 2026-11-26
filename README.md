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

- `assets/master/` — reusable intro, prayer, and lullaby audio
- `episodes/` — per-episode JSON scripts, images, and mid-story cues
- `src/components/` — reusable visual layers and dim modes
- `src/types/episode.ts` — `EpisodeConfig` TypeScript schema

## Agent skills

Remotion agent skills are installed under `.agents/skills/` (via `npx remotion skills add`). Update with:

```console
npx remotion skills update
```

See [Remotion agents](https://www.remotion.dev/docs/agents).

## Docs

[Remotion fundamentals](https://www.remotion.dev/docs/the-fundamentals)
