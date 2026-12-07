---
name: quiet-half-hour-bible-story
description: >-
  Write and revise Quiet Half-Hour (Thirty Minutes to Quiet) Bible story beats and
  quiet interludes (ages ~3–8, wonder→rest). Use when authoring or editing episode
  storyPart1, midStoryCue, storyPart2, interlude copy, NL mirrors, or ep-XX story
  narration. Scope is story + interludes only — not prayer lyrics, not lullaby hymn
  music. Category is a 30-minute Christian bedtime routine, not “Bible bedtime stories.”
---

# Quiet Half-Hour — Bible Story

## Brand context

- **Channel:** Thirty Minutes to Quiet
- **Ritual:** the Quiet Half-Hour
- **Category:** 30-minute Christian bedtime *routine* (never lead with “Bible bedtime stories”)
- YouTube title formula (packaging, not spoken copy; long video and Short): `[Story hook] · Christian bedtime for kids`
- After story/VO changes, regenerate the upload pack: `npm run captions:build -- <slug>`

## Scope

**In:** spoken story beats, mid-story cue, interludes, English + `nl` mirrors, image/bed fields for those beats.

**Out:** prayer song / Lord’s Prayer text, lullaby hymn masters and lyrics, atmosphere music generation, Remotion visual components (except assigning existing still paths), YouTube title/description drafting (see `src/timeline/youtubeMeta.ts`).

## North star

Guiding children from wonder into peaceful rest—structure every visual, musical, and vocal element to gently transition a child from engaged curiosity at the start into deep, undisturbed sleep by the end.

Operational standard: every second must feel like a trusted parent dimming the lights, opening an illustrated Bible, and singing a child gently to sleep.

Arc: **curiosity → calm → rest**. Reject choices that wake, startle, announce process, or break the quiet handoff into sleep.

## Story craft (ages ~3–8)

1. **Faithful public-domain retelling** — Keep every main beat of the passage (who, where, what Jesus says/does, how it ends). Soften wording; do not invent miracles, omit Jesus’ words, or add modern plot twists.
2. **Kid-entertaining without scare spikes** — Warm sensory detail, gentle onomatopoeia, wonder. Storms, fear, and danger stay mild and brief; never linger on peril, gore, or panic. Prefer “worried / held on / needed help” over terror language.
3. **Descending bedtime energy** — Early/mid story may have a mild climax (wind, waves). The **final third** (late mid-cue + storyPart2) must calm: shorter sentences, softer verbs, restful close. The child should feel safer at the end than in the middle.
4. **Spoken for Kokoro** — Use `...` breath pauses. Avoid tongue-twisters, ALL CAPS, and stage directions. Address the child sparingly (“little one”) — not every beat.
5. **No process talk** — Never say “interlude,” “pause,” “next part,” “in a moment we’ll…,” “when you are ready,” or meta “the story continues.” The room just grows quieter.

## Interludes

Quiet beats inside `storyPart1` / `storyPart2` (and the mid-story cue) that reset the room.

| Do | Don’t |
|----|--------|
| Distinct bed via `interludeBedsForSleep(lullabyVariation)` (never tonight’s sleep hymn) | Reuse the story intro bed or the sleep-ending lullaby |
| Softer, slower copy (breath, warmth, stillness) | Plot exposition or new story facts |
| Optional `trimBeforeSec` so reused hymns don’t start on the same phrase | Announce “interlude,” “pause,” or section labels |
| Atmosphere stills when the story plate would feel too busy | Scare imagery or loud onomatopoeia |

Narration tone: parent whispering beside the bed — not a host cueing the next segment.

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

**Image paths:** keep episode photographic story plates (`episodes/epNN/images/01–….jpg`) for plot beats; interludes may use `atmosphere-*.jpg`. Do not invent new filenames unless assets already exist.

**Beds:** interludes and mid-story use `interludeBedsForSleep(lullabyVariation)` so quiet beats never steal tonight’s sleep hymn (`defaultLullabyVariation(episodeNumber)` unless overridden). Prayer (`prayer.mp3`) and the ending lullaby stay outside this skill.

**NL mirror:** Every EN beat (including interludes and mid-cue) has a Dutch string at the same index/order. Same meaning, same softness, natural Dutch for ages ~3–8.

**Timing:** `durationSec` is a planning hint; after copy changes, regenerate Kokoro (`af_heart`; story1/verse `0.75`, mid/story2/interludes `0.68`) and rebuild captions so live lengths come from `durations.json`. Keep composition **30:00**; do not touch prayer masters or prayer text highlighting.

## Output checklist (new or revised episode story)

- [ ] Passage main beats present and faithful (public-domain / KJV-family sense)
- [ ] Ages ~3–8: warm, clear, no scare spikes or process announcements
- [ ] Energy descends; final story third lands in calm / safety / wonder-at-rest
- [ ] Interludes + mid-cue: distinct beds, softer/slower tone, never named as interludes
- [ ] `storyPart1` / `midStoryCue` / `storyPart2` schema + image paths + beds valid
- [ ] `nl` arrays match EN lengths and meaning 1:1
- [ ] Kokoro regenerated for changed lines; captions/word timings + YouTube upload pack rebuilt (`npm run captions:build -- <slug>`)
- [ ] Prayer.mp3, hymn masters, 30:00 template, atmosphere config, and no-prayer-highlight rule left intact
