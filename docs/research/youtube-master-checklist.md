# AGENT TASK — Thirty Minutes to Quiet: implement everything below
## For the coding agent (Cursor). Do the work. Do not ask Muse to do it.
## Repo: https://github.com/McHardex/Thirty-Minutes-to-Quiet — Remotion (TypeScript/React)

You are the coding agent for this repo. Implement every task in this file, in order, and verify each one with the acceptance check given. Do not skip a task. Do not change the devotion idea. Do not break the 1,800-second timeline.

If a task conflicts with the repo, stop that task, write the exact conflict in your output, and continue with the next task. Do not silently guess.

---

## 0. The product — you must preserve this

Build a short Christian devotion at night, in a child's room. Parent turns off the light and starts a devotion:
1. Quiet begins — calm, dark, sleep-inducing music, low volume
2. Bible reading — a short Bible passage, read slowly and calmly
3. A short Bible story — told in a relaxing, gentle way, so the child feels ready to sleep, NOT overstimulated
4. Prayer — the Lord's Prayer, read slowly, with on-screen text
5. Lullaby song(s) — sleep-inducing, to close the night

By the end of the story and the start of the singing, the child should be getting sleepy, and hopefully sleeps through the music. Parents can mute the story and read it themselves — captions are ON during verse/story/prayer.

DO NOT turn this into a sleep-aid / overnight loop. DO NOT add loud, fast, bright or overstimulating visuals, music or narration. DO NOT add a subscribe shout, loud outro, or end-screen music.

---

## 1. Fix these three bugs first

### 1a. Prayer text — Lord's Prayer
- File: `src/timeline/sections.ts`
- Task: Check the fixed bedtime prayer text. Is it the Lord's Prayer? If yes, leave it and write "Prayer is the Lord's Prayer — confirmed" in your output. If no, change the prayer text to the Lord's Prayer, keeping the 120-second prayer section.
- Acceptance: `src/Root.tsx` must NOT throw for prayer audio length. Prayer audio fits the 120s section. Run `npm run typecheck`.

### 1b. Episode numbering mismatch
- Files: `episodes/ep01/episode.json`, `src/episodes/ep-01-*.ts`, `src/episodes/ep-02-jesus-calms-the-storm.ts`, `src/episodes/index.ts`
- Task: `episodes/ep01/episode.json` tells "Peace, Be Still" (Mark 4:39), but `src/episodes/ep-01-*.ts` is Daniel in the lions' den. Fix the registration / numbering so ep01 = the first published video, or rename the JSON to match the code. Do not leave two different ep01s.
- Acceptance: `src/episodes/index.ts` registers 10 episodes, ep-01 to ep-10, each number matches its `episode.json` title. Run `npm run typecheck`.

### 1c. Image paths — .png vs .jpg
- Files: `episodes/ep01/episode.json`, `public/episodes/ep01/images/`
- Task: `episode.json` references story images with `.png` paths, but the committed images are `.jpg`. Fix the paths in `episode.json` to `.jpg` (or convert the images — pick one, do it consistently for all 8 story images + 3 atmosphere images).
- Acceptance: every `imagePath` in every episode resolves to a file that exists. `src/Root.tsx` media check passes. Run `npm run render:ep01` in dry-run / check mode if available, otherwise run the media-existence check.

---

## 2. Do NOT change the fixed timeline

- File: `src/constants/timeline.ts`
- Total is exactly 1,800 seconds (30:00), 30 fps, 1920x1080, `TOTAL_DURATION_SEC = 1800`, `FPS = 30`, `CROSSFADE_FRAMES = 45`.
- Sections: Intro 45s, Verse 60s (NKJV, read twice, 10s pause), Story Part 1 240s, Interlude 60s, Mid-story cue 20s, Story Part 2 420s, Prayer 120s, Lullaby ~735s.
- Story total is 11 min (4 + 7), 8 scenes, 12–16s each, Ken Burns zoom 1.0 → 1.08.
- Music levels in `src/audio/musicPlan.ts` are fixed — do not change them unless a task below says so.
- Acceptance: after all changes, run `npm run test` — `src/utils/timing.test.ts` must pass, total duration must still be 1,800s.

---

## 3. Update YouTube metadata generation — `src/timeline/youtubeMeta.ts`

### 3a. `buildYoutubeTitle` — change the pattern
- Old pattern in README: `Peace, Be Still | Jesus Calms the Storm | 30-Minute Christian Bedtime Story for Kids`
- New pattern, implement it in code:
  `[Story] | Christian Bedtime Story for Kids ([Bible ref]) — 30-Minute Routine`
- Rules in code: max 100 characters, hard limit — truncate / drop " — 30-Minute Routine" first if over 100, never drop the story name or the Bible ref. Never lead with brand/series. Never use "Baby Jesus and the 3 gifts" as a title.
- Per-story titles to generate:
  - Noah: "Noah's Ark | Noah and the Big Boat — Christian Bedtime Story for Kids (Genesis 6–9)" — 99 chars
  - Peace: "Jesus Calms the Storm | Peace, Be Still — Christian Bedtime Story for Kids (30-Minute Routine)"
  - David: "David and Goliath | Christian Bedtime Story for Kids (1 Samuel 17) — 30-Minute Routine)"
  - Jonah: "Jonah and the Big Fish | Christian Bedtime Story for Kids (Jonah 1–2) — 30-Minute Routine)"
  - Christmas: "The Birth of Jesus | Baby Jesus and the Three Wise Men — Christmas Bedtime Story for Kids"
  - Daniel: "Daniel and the Lions' Den | Christian Bedtime Story for Kids (Daniel 6) — 30-Minute Routine)"
  - Joseph: "Joseph and the Colourful Coat | Christian Bedtime Story for Kids (Genesis 37) — 30-Minute Routine)"
  - Moses: "Moses and the Red Sea | Christian Bedtime Story for Kids (Exodus 14) — 30-Minute Routine)"
  - Lost Sheep: "The Lost Sheep | Christian Bedtime Story for Kids (Luke 15) — 30-Minute Routine)"
- Acceptance: run `npm run youtube:meta -- ep01` (and for each episode you touch) — output title matches the list above, ≤100 chars.

### 3b. `buildYoutubeDescription` — change the template
- Old: fixed template, identical on every video. Replace it.
- New first lines, generate per episode in code:
  Line 1: "[Story] — a [gentle/calm/peaceful] Christian bedtime story for kids ([Bible ref]). [One-sentence hook]. Ages 3–8."
  Line 2: "Tonight's 30-minute Quiet Half-Hour is a gentle Christian bedtime routine for kids: Bible reading, story, the Lord's Prayer, and a [song name] lullaby to help your child fall asleep."
  Then: "What's inside: 0:00 Quiet begins • [story] • Prayer • Night song • Soft fade to sleep. For parents: a gentle Christian devotion at night — Bible reading, story, the Lord's Prayer, and a lullaby. You can mute the story and read it out yourself."
  Then chapters, then "Watch next: [next story title]", then 3–5 hashtags only: #ChristianBedtime #BibleStoriesForKids #BedtimeStoryForKids
- Keep "Christian bedtime routine for kids" in every description.
- Christmas first lines, use verbatim:
  "The birth of Jesus — a gentle Christmas bedtime story for kids (Luke 2, Matthew 2:1–12). Mary and Joseph travel to Bethlehem, Baby Jesus is born in a manger, and the Three Wise Men follow the star with three gifts: gold, frankincense and myrrh. Ages 3–8.
  Tonight's 30-minute Quiet Half-Hour includes the Bible story, a short bedtime prayer, and a Christmas lullaby to help your child fall asleep."
- Acceptance: generated `episodes/<slug>/youtube-meta.txt` contains the story-specific first lines, not the old generic template.

### 3c. `buildYoutubeTags` / `buildYoutubeChapters`
- Tags: keep the fixed base list, add per-episode tags from `episode.youtubeTags`. Max 500 characters total. Add: story name, "Christian bedtime story for kids", "Bible bedtime stories for kids", "Christian bedtime routine for kids", "bedtime prayer for kids", "Christian bedtime songs for kids", "Bible stories for kids ages 3-8", "[Story] Bible story for kids", song name, Bible ref. Joseph: add "Colorful" as a tag variant.
- Chapters: start 0:00, ≥3, each ≥10s. Use the REAL repo timings, do not hard-code a different list:
  0:00 Quiet begins | 0:45 Verse — [verse ref] | 1:45 Story Part 1 — [story] | 5:45 Interlude — Shhh… let's take a breath together | 6:45 What do you think happens next? | 7:05 Story Part 2 — [story] | 14:05 Prayer — The Lord's Prayer | 16:05 Night song — [song] | 28:00 Soft fade to sleep
- Verify these timings against `timeline.ts` in code before generating.
- Acceptance: `npm run youtube:meta -- epXX` outputs chapters with those timings.

### 3d. Generate and commit the upload pack
- Script: `scripts/build-youtube-meta.ts`
- Task: generate `episodes/<slug>/youtube-meta.txt` for every episode, and commit it if it is not gitignored. If it is gitignored, write in your output why, and where the generated file lives.
- Acceptance: every episode has a generated meta file, with the new title/description/tags/chapters.

---

## 4. Update thumbnails — `src/Thumbnail.tsx`, `scripts/compose-thumbnail.ts`

- Files: `public/brand/thumbnail/thumbnail-template-1280x720.svg`, `thumbnail-brief-template.md`, `brand-notes.md`, per-episode brief `public/episodes/ep01/thumbnail-brief.txt`
- Current brand: dark navy `#0B1026`, gold `#C9A227`, cream `#F7F3E8`, QuietMark logo, Lora + Inter, "4–6 words max, one child's face, no clutter."
- Change in code:
  - Background: bright sky-blue / warm gold, NOT dark navy as the background. Keep navy `#0B1026` as accent / text colour only.
  - One big character face, centre. One huge line, 3–4 words max, white/cream box, black bold text, readable at 120px on a phone. Small badge top corner. No critical text bottom-right.
  - Keep Lora + Inter, QuietMark logo, 1280x720, <2MB.
  - Update `brand-notes.md` and `thumbnail-brief-template.md` to match the new template.
- Christmas thumbnail: bright sky-blue / warm gold, Baby Jesus in the manger centre, star large above. One huge line in a white/cream box, black bold text: "BABY JESUS IS BORN". Small badge: "3 Wise Men • 3 Gifts".
- Acceptance: run `npm run thumb:ep01` — output is 1280x720, <2MB, bright background, text readable at 120px.

---

## 5. Build Version A — story-first cut, 8–12 min
- STATUS 11 Dec 2026: DROPPED for now. User reviewed story-first.mp4 and found it NOT smooth — it cuts out the music then goes on to the story. Do NOT publish it as-is. Fix first, then re-render.
- FIX REQUIRED: keep the intro music bed under the story, no hard cut, crossfade music 1.5s like the main version. Music must be continuous and smooth from intro into story.
- File: `src/Root.tsx` — add a NEW composition. Do NOT edit `QuietHalfHour` to make it.
- Reuse the same episode scenes, narration and music.
- Structure: 0:00–0:30 quiet begins, story 6–8 min (Part 1 + Part 2, cut the interlude / mid-story cue if needed, keep the question cue only if it fits), prayer 1 min, night song 2 min, soft fade. Total 8–12 min.
- Title for Version A: same as Section 3a, but drop "— 30-Minute Routine".
- Verbal + on-screen "Watch next: [Version B title]" in the last 30 seconds. Do NOT use end screens — they do not work on Made for Kids.
- Acceptance: new composition renders, total 8–12 min, story starts in the first minute, prayer and song are present, no loud outro.

---

## 6. Build the parent Short — `src/Shorts.tsx`, `src/timeline/shortsMeta.ts`

- 1080x1920, 30–45 sec, parent-facing, NOT a kids clip.
- Hooks: "Tonight's story is [story]…", "The 3-step Christian bedtime routine that actually works", "Full 30-minute routine on the channel".
- Acceptance: run `npm run render:short` — output is 1080x1920, 30–45 sec, parent-facing text is readable.

---

## 7. Captions — do NOT change the style

- File: `scripts/build-captions.ts`
- Keep: Whisper, `.srt`/`.vtt` + word-level `captions.json`, karaoke-style, max 2 lines / 32 chars per line, centred at y=830, serif (Lora), 10-frame fade.
- Keep captions ON during verse/story/prayer, OFF during intro/interlude/lullaby.
- Acceptance: `npm run captions:build -- epXX` produces captions that match the narration.

---

## 8. Episodes to build — in this order

1. Christmas / First Christmas — ep-10-the-first-christmas — publish 12–13 Dec. Title in Section 3a. 3 assets: Version A first, Version B same day, parent Short next morning.
2. Daniel and the Lions' Den — 16 Dec
3. Joseph and the Colourful Coat — 19 Dec, "Colourful" in title, "Colorful" in tags
4. Moses and the Red Sea — 23 Dec
5. The Lost Sheep — after Moses
- Do NOT build Creation next.
- Follow `.cursor/rules/new-episode.mdc` — mandatory 8-step workflow, quality gates, per-step commands. Follow `.cursor/skills/quiet-half-hour-bible-story/SKILL.md`. Do not bypass them.
- Per episode, configurable in `src/types/episode.ts` `EpisodeConfig`: `episodeNumber`, `title`, `lullabyVariation` (1–3), `verse` (`reference` + `text`), `storyPart1`/`storyPart2` (each scene: `text`, `imagePath`, `durationSec` 12–16), `midStoryCue`, `youtubeTags`, `shorts`.

---

## 9. Verify everything before you finish

Run, in order, and report the result of each:
1. `npm run lint`
2. `npm run typecheck`
3. `npm run test`
4. `npm run youtube:meta -- ep01` — check title ≤100 chars, description first lines story-specific
5. `npm run thumb:ep01` — check 1280x720, <2MB, bright background
6. `npm run render:ep01` — check total 1,800s, no missing media errors

If any command fails, fix it and re-run. Do not report "done" with a failing build. Do not commit, push, upload or publish any video to YouTube. The user publishes.

---

## 10. Output you must return

For each task above, write:
- Done / Not done / Blocked (with exact conflict)
- Files changed
- Command results (lint / typecheck / test / youtube:meta / thumb / render)

Do not write a summary for Muse. Write it for the user, so he can check that everything is implemented correctly.
