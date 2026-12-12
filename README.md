# Thirty Minutes to Quiet

Builds **the Quiet Half-Hour** — a **30-minute Christian bedtime routine** for YouTube (Bible story → prayer → night song → soft fade). Video size: **1920×1080 @ 30fps**, exactly **30:00**.

---

## 1. What this is

| | |
| --- | --- |
| **Channel** | Thirty Minutes to Quiet |
| **Ritual** | the Quiet Half-Hour |
| **Category** | 30-minute Christian bedtime *routine* (not “Bible bedtime stories”) |
| **Promise** | Bible story, prayer, and a familiar night song — so the room can go quiet |

Do **not** claim “ready to sleep in 30 minutes.”

**YouTube title formula (long video and Short):** `[Story hook] · Christian bedtime for kids`  
Ep-01 example: `Peace, Be Still · Christian bedtime for kids`

---

## 2. Open this folder in Cursor

```
~/Desktop/workstation/thirty-minutes-to-quiet
```

Open Cursor from **this** folder (needed for ACE Music MCP too).

---

## 3. Preview in Studio

```bash
npm i
npm run dev
```

In Remotion Studio, open a composition (unmute audio; scrub Intro / Story / Prayer / Lullaby):

| Episode | Studio id | Slug |
| --- | --- | --- |
| 01 Peace, Be Still | `QuietHalfHour-ep-01-peace-be-still` | `ep-01-peace-be-still` |
| 02 David and Goliath | `QuietHalfHour-ep-02-david-and-goliath` | `ep-02-david-and-goliath` |
| 03 Jonah and the Big Fish | `QuietHalfHour-ep-03-jonah-and-the-big-fish` | `ep-03-jonah-and-the-big-fish` |

You do **not** need brand docs or Context to preview.

---

## 4. Run from Cursor chat (preferred)

Open this folder in Cursor, then ask in chat. Agents follow `.cursor/rules/new-episode.mdc`.

### New episode

```
Create episode N: <Story title>.
Thumb art: <your direction — characters, mood, focal>.
```

Example:

```
Create episode 3: Daniel and the Lions.
Thumb art: Daniel calm among soft lions, warm moonlight, QuietMark icon only.
```

That pass should produce the module, EN+NL story, narrate, captions/YouTube meta, atmosphere stills, thumb (after your art direction), and `episode:thumbnail` — **not** a full 30-min MP4 unless you ask.

### Full render (30:00 MP4 + upload pack + Short)

After you like the episode (or anytime you want the file):

```
Render episode ep-02-david-and-goliath
```

or:

```
Full render QuietHalfHour-ep-02-david-and-goliath
```

Agent runs `npm run episode:render -- <slug>` → `out/<slug>/main/` (30:00 + long-form pack) **and** `out/<slug>/shorts/` (story Short + Shorts meta). Takes a while; leave the chat running.

### Story Short only (existing episodes, no 30:00 re-encode)

Needs an existing main video. Just ask in chat — agent runs Shorts render (meta is written with it):

```
Render short for episode ep-01-peace-be-still
```

→ `out/<slug>/shorts/story-short.mp4` + `youtube-meta.txt`

Smoke test only (~30s long-form, still composes brand thumb; skips Short):

```
Test render ep-02-david-and-goliath
```

### Smaller rebuilds via chat

| Say in chat | What it runs |
| --- | --- |
| Re-narrate ep-02… | `npm run episode:narrate -- <slug>` |
| Rebuild captions for ep-02… | `npm run captions:build -- <slug>` |
| Render short for episode ep-01… | `npm run shorts:render -- <slug>` (video + Shorts meta) |
| Compose thumbnail for ep-02… | `npm run episode:thumbnail -- <slug>` (needs `thumbnail-art.png`) |

---

## 5. Where files live

| What | Folder |
| --- | --- |
| Story text / episode settings | `src/episodes/` |
| Spoken voice files | `public/episodes/<slug>/audio/` |
| Music | `public/assets/master/` |
| Captions + YouTube paste text | `public/episodes/<slug>/` |
| QuietMark logo | `public/brand/quiet-mark.png` / `.svg` (thumbs use `quiet-mark-icon.svg` — icon only, no circle) |
| Liked thumb system example | `public/brand/thumbnail-examples/thumb-TEMPLATE-daniel.png` |
| Episode thumb art plate | `public/episodes/<slug>/thumbnail-art.png` (curated; ask before generating) |
| Channel About / banner tagline | `docs/channel/` |
| Brand notes / thumb brief template | `docs/brand/` |
| Finished packs | `out/<slug>/main/` (full episode) and `out/<slug>/shorts/` (story Short) |

**Thumbnails — ask first.** Never invent a thumbnail scene. Always ask for art direction before generating art. Then drop the plate at `public/episodes/<slug>/thumbnail-art.png` and run `episode:thumbnail` (or `episode:render`, which calls it). Layout: slim-panel v2 (navy ~28%, QUIET HALF-HOUR + QuietMark only — no kids subline). Short cover: `shorts-cover.png` 1080×1920 hero face, no text.

---

## 6. Commands (CLI, same as chat)

```bash
# Only if you changed the story/spoken text — rebuilds the voiceover
npm run episode:narrate -- ep-02-david-and-goliath

# After content or timing changes — rebuilds long-form captions + youtube-meta
npm run captions:build -- ep-02-david-and-goliath

# Brand YouTube thumb (Daniel-bold) — needs thumbnail-art.png already in place
npm run episode:thumbnail -- ep-02-david-and-goliath

# Story Short only (9:16) + Shorts meta
npm run shorts:render -- ep-01-peace-be-still

# Full pack: main/ (30:00) + shorts/ (story Short + meta)
npm run episode:render -- ep-02-david-and-goliath

# Emergency: long-form without Short
npm run episode:render -- ep-02-david-and-goliath --skip-shorts

# Short smoke test only (~30s) — not a full episode (still composes brand thumb; skips Short)
npm run episode:render -- ep-02-david-and-goliath --test
```

Swap the slug for any registered episode. New episode via agent CLI wrapper: `npm run episode:new -- "Generate Episode N: Title"`.

---

## 7. What you get for YouTube

```
out/<slug>/
  main/
    quiet-half-hour.mp4
    youtube-meta.txt
    thumbnail.png
    en.srt
    nl.srt
    …
  shorts/
    story-short.mp4
    youtube-meta.txt
```

`youtube-meta.txt` (main + Shorts) uses labeled paste blocks built by `buildYoutubeMeta` / Shorts meta — default for every episode via `captions:build` and `episode:render`:

- **TITLE** → Title (search-first live string from `youtubeMeta.ts` — same on the long video and the Short)
- **DESCRIPTION** → Description (story and “30-minute Christian bedtime routine for kids” in the first line, then chapters and three hashtags)
- **TAGS** *(optional)* → Studio **Details → Show more → Tags** — never paste into Description. If the video is **Made for kids**, Tags may be hidden; skip that block.
- **SUBTITLES** / **THUMBNAIL** → paths next to the meta file
- **STUDIO** → language English, Made for kids, AI disclosure, captions, thumbnail, publish when 1080p is ready. Do not paste this block into the description.

Full `episode:render` builds **both** folders (Shorts meta is written with the Short — no separate meta command).  
`shorts:render` alone is for existing episodes when you only want the Short again.

V1 Short = story resolve → calm + QuietMark CTA. No new thumb art — story frames + overlay text.

---

## 8. Extra packaging notes (optional)

Day-to-day Studio work does not need these. They’re packaging notes in this Cursor Project’s Context under `docs/` (channel packaging, Figma Make prompts, preferences) if you want deeper YouTube/brand detail later.
