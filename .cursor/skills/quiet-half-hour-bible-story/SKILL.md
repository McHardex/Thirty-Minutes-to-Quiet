---
name: quiet-half-hour-bible-story
description: >-
  Write and revise Quiet Half-Hour (Thirty Minutes to Quiet) Bible story beats
  (ages ~3–8, wonder→rest). Use when authoring or editing episode storyPart1,
  storyPart2, NL mirrors, or ep-XX story narration. Scope is the story only —
  not prayer lyrics, not lullaby hymn music, and not aside lines tucked into
  the plot. Category is a 30-minute Christian bedtime routine, not “Bible bedtime stories.”
---

# Quiet Half-Hour — Bible Story

## Brand context

- **Channel:** Thirty Minutes to Quiet
- **Ritual:** the Quiet Half-Hour
- **Category:** 30-minute Christian bedtime *routine* (search-first titles in `youtubeMeta.ts` — match live strings word for word)
- YouTube packaging (not spoken copy): Shorts title = long-form title; no verse tags; one video = `quiet-half-hour.mp4` + `story-short.mp4` only
- **Future eps (ep-06+):** Jonah retention — continuous story, no plot-free interludes / mid-story cue, payoff by ~3:00, narration ~150–190s. Do not rewrite ep-01–05 timelines.
- After story/VO changes, regenerate the upload pack: `npm run captions:build -- <slug>`

## Scope

**In:** spoken story beats, English + `nl` mirrors, image paths for those beats.

**Out:** prayer song / Lord’s Prayer text, lullaby hymn masters and lyrics, atmosphere music generation, Remotion visual components (except assigning existing still paths), YouTube title/description drafting (see `src/timeline/youtubeMeta.ts`).

## North star

Guiding children from wonder into peaceful rest—structure every visual, musical, and vocal element to gently transition a child from engaged curiosity at the start into deep, undisturbed sleep by the end.

Operational standard: every second must feel like a trusted parent dimming the lights, opening an illustrated Bible, and singing a child gently to sleep.

Arc: **curiosity → calm → rest**. Reject choices that wake, startle, announce process, or break the quiet handoff into sleep.

## Story craft (ages ~3–8)

1. **Faithful public-domain retelling** — Keep every main beat of the passage (who, where, what Jesus says/does, how it ends). Soften wording; do not invent miracles, omit Jesus’ words, or add modern plot twists.
2. **Kid-entertaining without scare spikes** — Warm sensory detail, gentle onomatopoeia, wonder. Storms, fear, and danger stay mild and brief; never linger on peril, gore, or panic. Prefer “worried / held on / needed help” over terror language.
3. **Descending bedtime energy** — Early/mid story may have a mild climax (wind, waves). The **final third** (late mid-cue + storyPart2) must calm: shorter sentences, softer verbs, restful close. The child should feel safer at the end than in the middle.
4. **Spoken for Kokoro** — Use `...` breath pauses. Avoid tongue-twisters, ALL CAPS, and stage directions. Default narrator voice is `af_heart`. When God speaks as dialogue, put those words on their own beat with `voice: GOD_VOICE` (`am_fenrir`) so a bold masculine voice reads them.
5. **No process talk** — Never say “interlude,” “pause,” “next part,” “in a moment we’ll…,” “when you are ready,” or meta “the story continues.”
6. **No asides inside the story** — A story sentence tells what happened. Do not tuck a whisper into the plot: no “soft, wide, and wonderful,” no “you are warm,” no “you are held,” no “little one” in the middle of a beat, no mood line that is not an event (“the sky was soft,” “a quiet cave,” “fresh air, a brand-new chance”). Do not add separate aside beats. The one line that may speak to the child is the very last sentence of the last story beat: `Rest well, little one.`
7. **Length** — Most episodes stay compact. Noah (`ep-04-noah-and-the-big-boat`) is the approved exception: tell the flood story in fuller detail with separate God-speech beats, while still soft for ages 3–8 and still landing in rest before prayer.

## Remotion beat schema

Episode module: `src/episodes/ep-XX-<slug>.ts` exporting `EpisodeModule`.

```ts
storyPart1: StoryBeat[];   // early wonder + mild rise; may include kind: "interlude"
midStoryCue: MidStoryCue;  // always quieter bed + slower pace
storyPart2: StoryBeat[];   // resolve + calm landing; may include kind: "interlude"
nl: { title, verse, storyPart1[], midStoryCue, storyPart2[] } // 1:1 with EN beat counts
```

`StoryBeat`:

- Story: `{ text, imagePath, durationSec }` (optional `kind: "story"`)
- Interlude: `{ kind: "interlude", bed: InterludeBedId /* from interludeBedsForSleep */, text, imagePath, durationSec, trimBeforeSec? }`

`MidStoryCue`: `{ bed, text, audioPath, imagePath, durationSec, trimBeforeSec? }`

**Image paths:** keep episode photographic story plates (`episodes/ep-XX-<slug>/images/01–….jpg` under `public/`) for plot beats; interludes may use `atmosphere-*.jpg`. Do not invent new filenames unless assets already exist.

**Beds:** interludes and mid-story use `interludeBedsForSleep(lullabyVariation)` so quiet beats never steal tonight’s sleep hymn (`defaultLullabyVariation(episodeNumber)` unless overridden). Prayer (`prayer.mp3`) and the ending lullaby stay outside this skill.

**NL mirror:** Every EN beat (including interludes and mid-cue) has a Dutch string at the same index/order. Same meaning, same softness, natural Dutch for ages ~3–8.

**Timing:** `durationSec` is a planning hint; after copy changes, regenerate Kokoro (`af_heart`; story1/verse `0.75`, mid/story2/interludes `0.68`) and rebuild captions so live lengths come from `durations.json`. Keep composition **30:00**; do not touch prayer masters or prayer text highlighting.

## Output checklist (new or revised episode story)

- [ ] Passage main beats present and faithful (public-domain / KJV-family sense)
- [ ] Ages ~3–8: warm, clear, no scare spikes or process announcements
- [ ] Energy descends; final story third lands in calm / safety / wonder-at-rest
- [ ] Story sentences are only the story. No aside phrases inside them. Closing line, if any, is exactly the spirit of `Rest well, little one.`
- [ ] `storyPart1` / `midStoryCue` / `storyPart2` schema + image paths + beds valid
- [ ] `nl` arrays match EN lengths and meaning 1:1
- [ ] Kokoro regenerated for changed lines; captions/word timings + YouTube upload pack rebuilt (`npm run captions:build -- <slug>`)
- [ ] Prayer.mp3, hymn masters, 30:00 template, atmosphere config, and no-prayer-highlight rule left intact
