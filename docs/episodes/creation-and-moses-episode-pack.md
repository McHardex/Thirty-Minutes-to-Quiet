# Creation and Moses episode pack

Build specification for the coding agent: episode ep-06 (Creation) and ep-07 (Moses) for Thirty Minutes to Quiet. Every choice below traces to the search-demand research and the narration retention findings. Do not substitute generic episode defaults where this pack says otherwise.

## Why these two episodes, in this order

- The channel has five long videos. Without a sixth, the playlist and the Watch Next links only loop the same five, so a parent who finishes the set has nowhere new to go.
- Creation is the biggest gap in the catalogue, then Moses. Build Creation first (ep-06), Moses second (ep-07).
- Titles are search-first, not routine-first. The re-aim of the existing five put the words parents actually search for — "bedtime prayer for kids", "Christian bedtime stories for kids", the story name itself — at the front of the title. The two titles in this pack do the same, and carry the 30-minute routine phrase in the description first line and tags instead. Do not reorder them.
- No volume numbers are quoted in this pack because the keyword tools checked returned no usable YouTube volumes. The demand evidence behind these choices is YouTube autocomplete, Google Trends, Studio Research, and the competitor gap analysis. Do not invent search volumes in code comments, metadata, or commit messages.

## What the retention data says

Jonah holds viewers for an average of 9:36. Peace, Be Still and David and Goliath hold them for about 2:20 each. Same channel, same devotion format, very different hold. The narration comparison found four structural differences:

| Measure | Jonah | Peace | David |
| --- | ---: | ---: | ---: |
| Average view duration | 9:36 | ~2:20 | ~2:20 |
| Story narration length | ~158s | 217–236s range | 217–236s range |
| Title payoff lands | ~3:09 (the fish) | ~4:06 | ~5:03 |
| Plot-free interludes | None | Present | Present |
| Mid-story cue | None | Present | Present |

Read this as a strong association, not proof of causation — traffic source and title also differ between videos. The working hypothesis, and the template for both episodes in this pack, is Jonah's structure: a shorter story, told continuously, with the moment the title promised arriving early. Peace and David's structure — longer story, plot-free interludes, a mid-story cue, late payoff — is explicitly not the template.

## Shared template for ep-06 and ep-07

The devotion itself does not change: exactly 30:00 (1,800s, 30fps, 1920×1080), intro, verse read twice (NKJV), story, prayer, lullaby, captions only during verse, story, and prayer. What changes is narration pacing inside that frame, following Jonah.

### Timing rules

- **Intro (0:00–0:45).** Welcome narration begins within the first 10 seconds. No long music-only opening.
- **Verse (0:45–1:45).** NKJV, read twice, slowly, with captions.
- **Post-verse bridge: maximum 10–15 seconds of music.** This is the intro fix. The current template leaves a 76-second music-only stretch after the verse before the story starts; that stretch is where a parent who clicked for a story decides to leave. First story word lands by 1:55 at the latest, ideally by 1:50.
- **Story: continuous, no breaks.** No plot-free interlude. No mid-story cue. No "now close your eyes" pause in the middle of the plot. Quiet and breathing cues belong after the payoff or in the transition into prayer, never between story beats.
- **Story narration length: 150–190 seconds of spoken narration**, in line with Jonah's ~158s, not the 217–236s of Peace and David. Eight scenes, each carrying plot. If a scene does not move the story forward, cut it rather than padding it.
- **Title payoff by 3:00.** The moment the title promised — the light in Creation, the parted sea in Moses — starts no later than about 2:45 and is fully on screen by 3:00. This is earlier than Jonah's 3:09 on purpose: Jonah is the best performer and still pays off after the average Peace/David viewer has already left.
- **Prayer (120s)** follows the story, then the lullaby fills the remainder to exactly 30:00. All time saved by removing interludes, the mid-story cue, and the 76-second bridge goes to the lullaby. Do not pad the story to fill old segment slots.
- If the timeline engine requires segment slots, set the interlude and mid-story cue durations to zero for these two episodes. Do not delete the code paths the existing five episodes depend on, and do not re-render the existing five.

### Prayer shape

Keep the prayer simple and repeatable: short lines a child can say after the narrator, with a pause after each line. A short, repeat-after-me prayer is the proven shape in this niche; ours sits inside the full routine rather than standing alone.

### Outputs per episode

One episode means exactly two renders: the main 30-minute video and the vertical Short. Do not render a story-first cut. Do not render a parent Short. If render scripts or the episode rule still mention either, remove those references as part of this work.

- **Thumbnail:** kid-friendly only — cute 3D cartoon, big-eyed, smiling, bright and saturated. No realistic or solemn adult-oriented art. Current template: navy panel 28% wide, title at 140px, no "CHRISTIAN BEDTIME FOR KIDS" subline, keep "QUIET HALF-HOUR" and the QuietMark. Brand colours: dark navy #0B1026, gold, cream.
- **Short:** vertical 1080×1920, hero face only, no text. Open on the payoff frame in the first second — the burst of light for Creation, the parted sea for Moses.

## Episode ep-06 — Creation

Suggested slug: `ep-06-in-the-beginning-creation`. Register the episode and its metadata in the existing registry and `youtubeMeta`, following the project episode rule.

- **Title (exact):** In the Beginning — Creation | Christian Bedtime Stories for Kids
- **Description first line (exact):** In the beginning, God created the heavens and the earth — a gentle Creation Bible story for kids, followed by a bedtime prayer and lullaby in a 30-minute Christian bedtime routine.
- **Verse (NKJV, read twice):** Genesis 1:1 — "In the beginning God created the heavens and the earth."
- **Tags:** in the beginning, creation story for kids, bible creation story, Genesis 1 for kids, God created the world, seven days of creation, christian bedtime stories for kids, bedtime prayer for kids, bedtime prayers for kids, christian bedtime routine for kids, night prayer for kids, bible stories for kids, kids bible story, sleep story for kids

The title leads with the story name and "Christian Bedtime Stories for Kids" because that is the search this video is built to win; the routine and prayer phrases live in the description first line and the tags, so the video still matches those searches too.

### Story beats

Eight scenes, biblical order, darkness kept warm and safe — never scary. The payoff is the light.

1. **1:55–2:15 — Before anything.** Quiet, warm navy dark. God was there before the sun, before the sea, before us. Gentle, not empty or frightening.
2. **2:15–2:40 — God speaks.** God decides to make a beautiful world, and He makes it by speaking. Build anticipation in the narration: "And God said…"
3. **2:40–3:00 — Payoff: "Let there be light."** Golden light fills the screen. This scene must start by 2:45 and complete by 3:00. God calls the light Day and the dark Night — the first bedtime in the Bible, and the reason this story belongs at night.
4. **Sky and water.** Clouds, blue sky, gentle waves. God separates the waters and makes the sky.
5. **Land and growing things.** Dry land, green trees, flowers, fruit. Everything growing quietly.
6. **Sun, moon, and stars.** The sun for the day, the moon and stars to watch over the night. Slow this scene down; it is the sleepiest visual in the episode.
7. **Birds, fish, and animals.** Cute, calm, big-eyed animals. No loud or fast movement.
8. **People, and rest.** God makes people, looks at everything He made, and sees that it is very good (echo Genesis 1:31 here, in the narration). On the seventh day, God rested — and so do we. Lead straight into prayer.

### Prayer

Thank God, line by line with pauses, for the light, the moon and stars, the animals, and the people who love the child. Close by asking God to watch over the child through the night He made.

### Thumbnail and Short

Thumbnail hero: a cute, smiling Earth character with big eyes, golden light behind it, short title text "In the Beginning". Short cover: the same hero face, vertical, no text, opening on the light burst.

## Episode ep-07 — Moses

Suggested slug: `ep-07-moses-and-the-red-sea`. Register the episode and its metadata in the existing registry and `youtubeMeta`, following the project episode rule.

- **Title (exact):** Moses and the Red Sea — Bedtime Prayer for Kids
- **Description first line (exact):** Moses and the Red Sea is a gentle Bible bedtime story for kids — story, bedtime prayer and lullaby in a 30-minute Christian bedtime routine, so your child can rest knowing God makes a way.
- **Verse (NKJV, read twice):** Exodus 14:14 — "The LORD will fight for you, and you shall hold your peace."
- **Tags:** Moses and the Red Sea, Moses bible story for kids, parting of the Red Sea, Exodus 14 for kids, Moses story for kids, bedtime prayer for kids, bedtime prayers for kids, christian bedtime routine for kids, christian bedtime stories for kids, night prayer for kids, bible stories for kids, bible bedtime story, sleep story for kids

The title leads with the story name and "Bedtime Prayer for Kids", the phrase the existing five were re-aimed at; the routine phrase lives in the description first line and the tags.

### Story beats

Eight scenes. Start at the sea, not with baby Moses or the plagues — the backstory is compressed into two sentences so the payoff lands by 3:00. Keep the telling gentle throughout: no violence described or shown, no drowning, the army never depicted up close. The story a child takes to sleep is "God makes a way and keeps us safe", not the battle.

1. **1:55–2:15 — The sea ahead.** Moses is leading God's people to freedom. In front of them: the big, wide sea, under the stars. Two sentences of backstory maximum.
2. **2:15–2:40 — "Do not be afraid."** The people are worried; there is no way through. Moses tells them not to be afraid — God will make a way. Echo the verse here.
3. **2:40–3:00 — Payoff: the sea parts.** Moses raises his staff, a gentle wind blows, and the water opens into two sparkling walls with a dry path between them. This scene must start by 2:45 and complete by 3:00.
4. **Walking through.** Dry ground under their feet, fish visible in the water walls, everything calm and wondrous rather than dangerous.
5. **Safe together.** Children holding hands, families walking, nobody rushing. God is with them in the middle of the sea.
6. **The other side.** Everyone reaches dry land safely. The sea closes softly behind them. One line only: God kept every one of them safe.
7. **Thank You, God.** The people thank God under the stars. Quiet joy, not a loud celebration.
8. **Rest.** God who made a way through the sea watches over His people at night — and over the child listening. Lead straight into prayer.

### Prayer

Thank God, line by line with pauses, that He makes a way, that the child does not need to be afraid, and that God is near through the night. Close with the verse's promise of peace, in child-sized words.

### Thumbnail and Short

Thumbnail hero: a cute 3D cartoon Moses — big eyes, smiling, staff raised — with the parted sea behind him, short title text "Moses & the Red Sea". No realistic or solemn bearded-adult art. Short cover: the same hero, vertical, no text, opening on the parted sea.

## Acceptance checks

Check these on the rendered files and metadata before handoff. Report each one with its measured value, not a tick alone.

### Timing, measured from the render

- [ ] Total duration is 30:00 (1,800s, ±1s), 1920×1080, 30fps.
- [ ] First narration word lands within 10 seconds.
- [ ] Gap between the end of the verse and the first story word is 15 seconds or less (target 10). Report the measured gap; the old value was 76 seconds.
- [ ] Payoff scene starts by 2:45 and is fully on screen by 3:00 — the light for ep-06, the parted sea for ep-07. Report both timestamps.
- [ ] Spoken story narration totals 150–190 seconds. Report the measured total.
- [ ] No plot-free interlude and no mid-story cue anywhere in the story; no narration gap longer than 4 seconds between story beats.
- [ ] Captions appear only during verse, story, and prayer.

### Metadata and assets

- [ ] Title, description first line, and tags match this pack character for character in `youtubeMeta`; total tag length is within YouTube's 500-character limit.
- [ ] Verse text is NKJV, read twice, with the correct reference on screen and in captions.
- [ ] Thumbnail follows the current template (navy panel 28%, title 140px, no subline, "QUIET HALF-HOUR" and QuietMark present) and the art is kid-friendly cute 3D cartoon.
- [ ] Exactly two renders per episode: main video and vertical Short (1080×1920, hero face, no text, payoff frame first). No story-first cut, no parent Short.
- [ ] Lint, typecheck, and tests pass; the episode is registered so the playlist and Watch Next can include it once published.

### Handoff and after publish

- The user reviews each rendered video himself first. Do not upload until he says it is okay, then upload unpublished for his final approval before publishing.
- After publish, add the episode to the main playlist in story order and to Watch Next, so the set no longer loops only five.
- Measure the hypothesis, not just the launch: at the same age and from organic traffic only (advertising views distort retention), compare average view duration and the retention curve at the story start, the 3:00 payoff, and the prayer against Jonah, Peace, and David. Also record which search terms Studio shows for each video. If ep-06 and ep-07 hold viewers closer to Jonah than to Peace/David, the Jonah template becomes the default for every episode after them.
