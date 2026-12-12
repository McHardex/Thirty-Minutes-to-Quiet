# Folder realignment — instruction for the coding agent

Read this whole document before moving anything. This is a task list, not a
summary: do the steps in order, verify after each step, and report measured
results. Based on a read-only inspection of this repo on 12 Dec 2026.
**Nothing has been moved yet.**

Hard rules for the whole migration:

- Do NOT push to GitHub without the user's explicit approval.
- Do NOT upload anything to YouTube. Do NOT render a 30-minute main video
  unless the user asks; verification renders are thumbnail stills and one
  Short only (Step 8).
- Use `git mv` for tracked files so history is preserved.
- Never run `git clean -fdx` or any clean that touches `out/`. `out/` is
  ~1.0G of gitignored rendered MP4s and is the only local copy of the
  uploaded videos.
- No Git LFS and no history rewrite in this pass. The repo is ~384M in
  `.git`; shrinking it is a separate, coordinated decision.
- Do not rename episode slugs (see "What must NOT move").

## Decision already made by the user (12 Dec 2026) — do not re-litigate

**Creation = ep-06, Moses = ep-07.** The existing scaffolds currently at
ep-06 Daniel, ep-07 Joseph, ep-08 Moses, ep-09 Lost Sheep are renumbered:
Daniel → ep-08, Joseph → ep-09, Lost Sheep → ep-10, and the Moses scaffold
becomes ep-07 Moses and the Red Sea. The scaffolds have no audio, images or
renders yet, so this is cheap now and expensive later. Do the renumbering
**before** adding any Creation assets (Step 7, or earlier if you start
Creation first — but never after Creation assets exist).

## The current mess (measured 12 Dec 2026)

1. **Three episode trees, two naming schemes.**
   - `episodes/epXX/` at repo root — duplicate images (ep02–ep04), orphan
     `episode.json` + `.gitkeep` placeholders (ep01), no ep05 at all.
     Remotion can only serve files under `public/`, so this tree is dead
     weight.
   - `public/episodes/epXX/images/` — short name, no slug: story,
     atmosphere and Shorts images.
   - `public/episodes/ep-XX-<slug>/` — full slug: narration audio, captions
     (`en.srt`, `nl.srt`, `word-captions.json`), `youtube-meta.txt`,
     `shorts-meta.txt`, `shorts-window.json`, `thumbnail-art.png`,
     `thumbnail.png`, `thumbnail-brief.txt`.
   Same episode, two different folder names in the same code file, e.g.
   `episodes/ep01/images/07-peace-be-still.jpg` vs
   `episodes/ep-01-peace-be-still/audio/mid-story-cue.wav`.
2. **`src/episodes/scaffoldEpisode.ts:27` hardcodes
   `episodes/ep${NN}/images`**, so every new scaffold perpetuates the split.
   `.cursor/rules/new-episode.mdc:39` and
   `.cursor/skills/quiet-half-hour-bible-story/SKILL.md:63` instruct the
   same short-name image path.
3. **Docs in five places:** `README.md`, `docs/channel/`, `docs/shorts/`,
   `docs/episodes/`, `docs/research/`, plus brand markdown inside
   `public/brand/` (`README.md`, `thumbnail/brand-notes.md`,
   `thumbnail/thumbnail-brief-template.md`) alongside runtime assets, and
   `ASSETS.md` duplicated in both image trees. `docs/channel/about.txt` and
   `docs/channel/00-channel-about.txt` are byte-identical duplicates.
4. **Legacy cuts still wired in:** `src/compositions/ParentRoutineShort.tsx`,
   `src/compositions/StoryFirstCut.tsx`, `src/timeline/storyFirstPlan.ts`,
   their compositions in `src/Root.tsx` (`ParentShort-ep-05-…`,
   `StoryFirst-ep-05-…`), and the `package.json` `render:short` script
   pointing at `parent-short.mp4`. Per the one-long-video-plus-one-Short rule
   (`docs/research/agent-instruction-one-version-per-story.md`) these are
   deleted, not reorganised.
5. **`public/assets/master/acestep-staging/` is ~34M** of ACE-Step chunks,
   demos, logs and pid files inside the Remotion public root, so it gets
   bundled/served in Studio. Correctly gitignored, wrongly placed.
6. **Empty/vestigial folders:** root `assets/master/` (only `.gitkeep`),
   `public/episodes/ep01/audio/` (empty — real audio is in the slug folder).
7. **ep-05 thumbnail variants loose and untracked:**
   `thumbnail-art-{original,cleaned,closeup,previous}*` next to the live
   `thumbnail-art.png` / `thumbnail.png`, which are modified in the working
   tree. The working tree is dirty — clean it before migrating (Step 0).

## Target structure

Principle: **one canonical folder per episode, named by the existing slug,
under `public/`** (Remotion `staticFile()` resolves relative to `public/`).
Code stays in `src/`, renders stay in `out/`, docs consolidate under `docs/`.
No slug renames.

```text
thirty-minutes-to-quiet/
├── README.md  package.json  remotion.config.ts  tsconfig.json  .gitignore
├── .cursor/rules/new-episode.mdc
├── .cursor/skills/quiet-half-hour-bible-story/SKILL.md
├── .agents/skills/…            (unchanged)   .claude/skills/… (symlinks, unchanged)
├── docs/
│   ├── channel/                about, handles, avatar, banner, logo
│   ├── brand/                  brand-notes, thumbnail brief template, brand snapshot
│   ├── episodes/               creation-and-moses-episode-pack.md, future packs
│   ├── research/               research reports + README (see docs/research/README.md)
│   └── shorts/README.md
├── src/
│   ├── index.ts  Root.tsx  QuietHalfHour.tsx
│   ├── episodes/ep-XX-<slug>.ts, index.ts, scaffoldEpisode.ts
│   ├── components/  compositions/ (ChannelTrailer, StoryShort only)
│   ├── constants/  timeline/  types/  utils/  data/  audio/
├── public/
│   ├── brand/                  fonts/, quiet-mark*, thumbnail-examples/  (assets only, no .md)
│   ├── assets/master/          intro.mp3, prayer.mp3, lullaby-1..3.mp3, intro-visual.png
│   └── episodes/
│       └── ep-XX-<slug>/       ← THE episode folder, everything for that episode
│           ├── audio/          narration .wav, durations.json, episode songs
│           ├── images/         01-….jpg, atmosphere-*.jpg, ASSETS.md
│           │   ├── shorts/     9:16 plates
│           │   └── refs/       reference images (ep-03)
│           ├── thumbnail-art.png
│           ├── thumbnail.png
│           ├── thumbnail-brief.txt
│           ├── en.srt  nl.srt  word-captions.json
│           └── youtube-meta.txt  shorts-meta.txt  shorts-window.json
├── scripts/                    (unchanged names)
├── tools/ace-step/README.md
└── out/ep-XX-<slug>/{main,shorts}/   (unchanged, gitignored)
```

## Migration map (old → new)

| Old path | New path | Notes |
|---|---|---|
| `public/episodes/ep01/images/*` | `public/episodes/ep-01-peace-be-still/images/*` | incl. `ASSETS.md`, atmosphere plates |
| `public/episodes/ep02/images/*` | `public/episodes/ep-02-david-and-goliath/images/*` | incl. `images/shorts/` |
| `public/episodes/ep03/images/*` | `public/episodes/ep-03-jonah-and-the-big-fish/images/*` | incl. `refs/`, `shorts/` |
| `public/episodes/ep04/images/*` | `public/episodes/ep-04-noah-and-the-big-boat/images/*` | incl. `shorts/` |
| `public/episodes/ep05/images/*` | `public/episodes/ep-05-baby-jesus-and-the-three-gifts/images/*` | incl. `shorts/` |
| `public/episodes/ep01/audio/` (empty) | delete | real audio already in slug folder |
| `episodes/ep02,ep03,ep04/images/*` (root) | delete after diff | verified duplicates of public copies; keep public version where they differ |
| `episodes/ep01/episode.json`, `.gitkeep`s | delete or archive to `docs/episodes/` | confirm nothing reads `episode.json` first (grep found no reader) |
| `episodes/` (root) | remove entirely | |
| `assets/master/.gitkeep` (root) | remove `assets/` entirely | empty |
| `public/brand/README.md`, `public/brand/thumbnail/brand-notes.md`, `thumbnail-brief-template.md` | `docs/brand/` | leave fonts/marks/examples in `public/brand/` |
| `docs/channel/about.txt` vs `00-channel-about.txt` | keep one | byte-identical; keep `00-channel-about.txt` if numbering is the convention |
| `public/assets/master/acestep-staging/` | move outside `public/` (e.g. `tools/ace-step/staging/`) or delete | gitignored; update `.gitignore` + ACE-Step scripts that write there; user decision in Step 0 |
| `public/episodes/ep-05-…/thumbnail-art-{original,cleaned,closeup,previous}*` | `public/episodes/ep-05-…/thumbnail-archive/` or delete | user decision in Step 0; currently untracked |
| `src/compositions/ParentRoutineShort.tsx`, `StoryFirstCut.tsx`, `src/timeline/storyFirstPlan.ts` | delete | plus Root.tsx compositions + `render:short` script |
| Scaffolds: `src/episodes/ep-06-daniel…` → ep-08, `ep-07-joseph…` → ep-09, `ep-08-moses…` → ep-07, `ep-09-lost-sheep…` → ep-10; same for `public/episodes/ep-06…09/` | renumber before adding Creation assets | user decision already made (above) |

## Code/config that must change when images move

Image paths `episodes/epXX/images/…` → `episodes/ep-XX-<slug>/images/…`
appear in:

- `src/episodes/ep-01-….ts` (~15 refs), `ep-02` (~15), `ep-03` (~12),
  `ep-04` (~23), `ep-05` (~12) — atmosphere + every story-beat `imagePath`.
- `src/Root.tsx` — 21 refs in the inline `defaultProps` stubs for the five
  QuietHalfHour compositions. Stubs are replaced by `calculateMetadata`, but
  they must still be valid paths. Script the replacement; do not hand-edit
  21 strings.
- `src/episodes/scaffoldEpisode.ts:27` —
  `const folder = episodes/ep${NN}/images` → `episodes/${input.slug}/images`.
  **Fix this first** (Step 1), or new episodes recreate the mess.
- `src/compositions/StoryShort.tsx:445` — hardcoded
  `episodes/ep01/images/07-peace-be-still.jpg`.
- `src/timeline/shortsMeta.ts` — `shortsVerticalPlatePath()` derives the
  9:16 path from the beat `imagePath`; update doc examples / `epXX`
  assumptions and test it. A wrong derivation silently falls back to
  landscape plates.
- `scripts/render-short.ts` — resolves the vertical plate under `public/`;
  verify after the move.
- `.cursor/rules/new-episode.mdc:39`,
  `.cursor/skills/quiet-half-hour-bible-story/SKILL.md:63`,
  `docs/shorts/README.md`, `README.md` folder table — update instructed
  paths.

No change needed for: audio paths (`episodes/<slug>/audio/…` is already
canonical), thumbnail paths, master audio paths, brand asset paths, `out/`
layout, Remotion entry/config (default `public/` stays).

**Critical verification warning:** a wrong image path may render a blank/dim
background instead of failing (`publicMediaExists()` / `SafeAudio` patterns).
Typecheck will NOT catch string paths. Every step below therefore requires
an existence check for every `imagePath`/`audioPath` string in `src/`, not
just a compile.

## Safe order — do these steps in order, verify after each

### Step 0 — Decide and clean the tree. Move nothing yet.
- Confirm with the user: (a) ep-05 thumbnail variants — archive or delete;
  (b) `acestep-staging` — move or delete. Episode numbering is already
  decided (above), do not re-ask.
- Commit or stash the current dirty ep-05 thumbnail changes and the
  untracked `docs/` additions so the tree is clean before `git mv` runs
  around them. Do not push.
- Back up `out/`, or confirm with the user that the YouTube uploads are the
  archive. Exclude `out/` from every clean step.
- Acceptance: `git status` clean (or only intentionally stashed), decisions
  (a) and (b) recorded.

### Step 1 — Fix the generator first.
- Update `scaffoldEpisode.ts:27` to the slug-based image folder.
- Update `.cursor/rules/new-episode.mdc` and the skill's image-path
  instructions to `public/episodes/ep-XX-<slug>/images/…`.
- Acceptance: `npm run lint && npm run typecheck && npm test` pass; grep
  shows no remaining instruction telling a new episode to use
  `episodes/epNN/images`.

### Step 2 — Move images, one episode at a time, ep-01 first.
For each episode ep-01 … ep-05, in order:
- `git mv public/episodes/epXX/images public/episodes/ep-XX-<slug>/images`
  (ep-01 also: delete empty `public/episodes/ep01/audio/` and the empty
  `public/episodes/ep01/` shell).
- Script-replace `episodes/epXX/images/` → `episodes/ep-XX-<slug>/images/`
  across `src/` (episode module, Root.tsx stubs, StoryShort, shortsMeta).
- Verify: grep shows zero `episodes/epXX/` refs for that episode; every
  `imagePath` in that episode module exists on disk (existence script, not
  eyeballing); `npm run lint && npm run typecheck && npm test` pass.
- Render that episode's thumbnail still only
  (`npm run episode:thumbnail -- ep-XX-<slug>`) and eyeball it.
- Commit per episode. Do not push.
- Acceptance per episode: zero old-path refs, existence check green,
  lint/typecheck/test green, thumbnail still renders with the correct art.

### Step 3 — Delete the root duplicates.
- Diff `episodes/epXX/images` against the new canonical folders one final
  time; keep the public version where they differ.
- `git rm -r episodes/ assets/` (root trees only).
- Verify: grep for `episodes/ep0` returns nothing; Studio opens and all
  five QuietHalfHour + five Thumbnail + five StoryShort compositions list
  without error (`remotion compositions` or Studio).
- Acceptance: root `episodes/` and `assets/` gone, compositions list clean.

### Step 4 — Remove the legacy cuts.
- Delete `src/compositions/ParentRoutineShort.tsx`,
  `src/compositions/StoryFirstCut.tsx`, `src/timeline/storyFirstPlan.ts`,
  their compositions in `src/Root.tsx`, and the `render:short` script in
  `package.json`. Remove story-first / parent-short references from
  `.cursor/rules/new-episode.mdc` and the skill.
- Acceptance: grep for `story-first`, `StoryFirst`, `parent-short`,
  `ParentShort` returns nothing outside `docs/research/` history;
  lint/typecheck/test pass; compositions list clean.

### Step 5 — Consolidate docs.
- `git mv` brand markdown from `public/brand/` to `docs/brand/` (assets
  stay in `public/brand/`). Delete one duplicate channel-about file. Update
  the README folder table and any doc links to moved files.
- Acceptance: no `.md` files under `public/`; grep for old brand-doc paths
  returns nothing; `docs/` contains `channel/`, `brand/`, `episodes/`,
  `research/`, `shorts/`.

### Step 6 — Clean staging.
- Move or delete `public/assets/master/acestep-staging/` per the Step 0
  decision. If moving: update `.gitignore` and every ACE-Step script that
  writes there (`scripts/*acestep*.sh`, `generate-master-audio.ts`), then
  grep to prove no script still targets the old path.
- Acceptance: nothing staging-related under `public/`; `git status` clean;
  Studio bundle no longer includes staging.

### Step 7 — Renumber the scaffolds (single commit).
- Rename together, in one commit: `src/episodes/ep-0X-….ts` filenames,
  slugs inside the modules, `src/episodes/index.ts` imports, and
  `public/episodes/ep-0X-…/` folders — Daniel ep-06→ep-08, Joseph
  ep-07→ep-09, Moses ep-08→ep-07, Lost Sheep ep-09→ep-10. Creation then
  takes ep-06 as a new scaffold per
  `docs/episodes/creation-and-moses-episode-pack.md`.
- Do this before adding any Creation assets.
- Acceptance: lint/typecheck/test pass; `getEpisodeModuleBySlug` resolves
  every slug; grep for the old scaffold numbers returns nothing; episode
  list reads ep-01…ep-05 live, ep-06 Creation, ep-07 Moses, ep-08 Daniel,
  ep-09 Joseph, ep-10 Lost Sheep.

### Step 8 — Final verification. Then stop and report.
- Run an existence-check script over every `staticFile`-bound string in
  `src/` (imagePath, audioPath, artPath, master/brand paths). Report the
  count checked and any missing file by exact path.
- Render one thumbnail still and one Short for a single episode. Do not
  render a 30-minute main unless the user asks.
- `git status` shows only the intended renames/commits.
- **Do not push without explicit user approval.** Report: steps completed,
  commits made (hashes + subjects), existence-check count/result, renders
  verified, and anything you deliberately left alone.

## What must NOT move, and why

- **`public/` as the asset root, and `public/brand/` fonts/marks** —
  Remotion `staticFile()` resolves relative to `public/`;
  `src/constants/thumbnail.ts` hardcodes brand font/mark paths. Move only
  the markdown out of `public/brand/`.
- **`public/assets/master/*.mp3`** — hardcoded in episode types and
  timeline duration constants measured from these exact files. Renaming is
  cosmetic churn; skip it.
- **Episode slugs** (`ep-04-noah-and-the-big-boat`,
  `ep-05-baby-jesus-and-the-three-gifts`, etc.) — they are composition IDs,
  `out/` folder names, audio/caption paths, render-script arguments and a
  `QuietHalfHour.tsx` special case. Public titles already differ from slugs
  ("Noah's Ark", "The Birth of Jesus") and that is fine; document the alias
  mapping in `docs/episodes/` instead of renaming.
- **`src/episodes/*.ts` location** — imports and dynamic imports resolve
  `src/episodes/<slug>.ts`. Colocating code into `public/` breaks the build.
- **`out/` renders** — gitignored, ~1.0G, only local copies. Leave the
  layout exactly as defined; never `git clean` it.
- **`.agents/skills/` + `.claude/skills/` symlinks + `skills-lock.json`** —
  managed by the skills installer; hand-moving breaks symlink targets and
  lockfile hashes.
- **`node_modules/`, `.git/`** — never move or hand-edit.
- **`tools/ace-step/README.md` pointer** — ACE-Step deliberately lives
  outside the repo; keep the pointer, only its staging output is in
  question (Step 6).
