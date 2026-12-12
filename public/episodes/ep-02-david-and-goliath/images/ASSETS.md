# Episode 02 visual assets

Generated 2026-11-27 for Thirty Minutes to Quiet — `ep-02-david-and-goliath`.

## Provenance

- **Source:** Cursor `GenerateImage` (agent-authored stills for this project).
- **License posture:** Original generative assets created for this repo; not scraped stock and not third-party stock photography. Do not replace with copyrighted third-party art without clearance.
- **Style brief:** Soft photographic / cinematic bedtime for Christian kids ages 3–8. Warm practical light (dusk hills, lantern, candle). Peaceful David-and-Goliath scenes — gentle courage and faith, never scary battle gore. No baked-in captions; story text is overlaid in Remotion.

## Story stills

| File | Scene |
| --- | --- |
| `01-shepherd-fields.jpg` | Golden-hour hills, David watching sheep |
| `02-valley-camp.jpg` | Soft dusk valley with distant camp tents |
| `03-david-remembers.jpg` | David thoughtful on a hillside at twilight |
| `04-no-heavy-armor.jpg` | David setting aside armor that is too heavy |
| `05-brook-stones.jpg` | Five smooth stones by a quiet brook |
| `06-david-speaks.jpg` | Small David speaking calmly in the valley |
| `07-lord-helps.jpg` | Soft heavenly light around David |
| `08-wonder-rest.jpg` | Child resting at night after the story |

## Atmosphere beds

| File | Used in |
| --- | --- |
| `atmosphere-twilight.jpg` | Intro / verse / quiet beat |
| `atmosphere-candlelight.jpg` | Prayer / mid-story cue |
| `atmosphere-sleep.jpg` | Lullaby — Jesus resting with a child |

## Thumbnail plate

Curated art (ask-first direction: small David with sling/catapult, very big Goliath, Jesus in the corner enabling David) lives at:

`public/episodes/ep-02-david-and-goliath/thumbnail-art.png`

Motion is applied in Remotion via `KenBurnsImage` plus `TransitionSeries` fades. Long-form story plates are 1280×720 (16:9).

## Shorts plates (9:16)

True vertical stills for `StoryShort` (full-bleed — not a crop of the long-form). Prefer these when present:

| File | Scene |
| --- | --- |
| `shorts/01-david-goliath.jpg` | David with sling facing Goliath (hero / scroll-stop) |
| `shorts/06-david-speaks.jpg` | Same confrontation beat (maps to storyPart2-01) |
| `shorts/07-lord-helps.jpg` | David after faith / soft light (payoff beat) |

Path pattern the renderer looks for: `episodes/<slug>/images/shorts/<same-filename-as-long-form>`.
