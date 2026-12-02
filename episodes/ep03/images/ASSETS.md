# Episode 03 visual assets

Generated 2026-12-02 for Thirty Minutes to Quiet (fish realism pass later same day) — `ep-03-jonah-and-the-big-fish`.

## Provenance

- **Source:** Cursor `GenerateImage` (agent-authored stills for this project).
- **License posture:** Original generative assets created for this repo; not scraped stock and not third-party stock photography. Do not replace with copyrighted third-party art without clearance.
- **Style brief:** Soft photographic / cinematic bedtime for Christian kids ages 3–8. Warm practical light (dawn shore, ship lantern, amber fish-cave). Jonah story of mercy — wonder and second chances, never horror. No baked-in captions; story text is overlaid in Remotion.

## Story stills

| File | Scene |
| --- | --- |
| `01-god-calls-jonah.jpg` | Soft dawn; Jonah hearing God’s call toward distant Nineveh |
| `02-jonah-runs-ship.jpg` | Wooden ship leaving harbor; Jonah sailing away |
| `03-wind-on-sea.jpg` | Mild wind on the ship; sailors holding on (worried, not terrified) |
| `04-into-the-water.jpg` | Sailors gently lowering Jonah into the sea |
| `05-inside-the-fish.jpg` | Quiet amber “cave” inside the great fish; Jonah held safe |
| `06-jonah-prays.jpg` | Jonah praying; soft light of mercy |
| `07-safe-on-shore.jpg` | Great fish at shore; Jonah stepping onto warm sand |
| `08-mercy-and-rest.jpg` | Soft dusk city / second chance; restful close |

## Atmosphere beds

| File | Used in |
| --- | --- |
| `atmosphere-twilight.jpg` | Intro / verse / quiet beat |
| `atmosphere-candlelight.jpg` | Prayer / mid-story cue |
| `atmosphere-sleep.jpg` | Lullaby — Jesus resting with a child |

## Thumbnail plate

Curated art (ask-first direction: dramatic close-up big whale/fish swallowing Jonah in a wild water wave) lives at:

`public/episodes/ep-03-jonah-and-the-big-fish/thumbnail-art.png`

Motion is applied in Remotion via `KenBurnsImage` plus `TransitionSeries` fades. Long-form story plates are 1280×720 (16:9).

## Shorts plates (9:16)

True vertical stills for `StoryShort` (full-bleed — not a crop of the long-form). Prefer these when present:

| File | Scene |
| --- | --- |
| `shorts/01-jonah-fish.jpg` | Dramatic fish / Jonah hero (scroll-stop) |
| `shorts/06-jonah-prays.jpg` | Jonah praying (maps to storyPart2 resolve) |
| `shorts/07-safe-on-shore.jpg` | Shore / second chance |
| `shorts/08-mercy-and-rest.jpg` | Mercy / rest landing |

Path pattern the renderer looks for: `episodes/epXX/images/shorts/<same-filename-as-long-form>`.
