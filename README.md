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

**YouTube title formula:** `[Story hook] | 30-Minute Christian Bedtime Routine`  
Ep-01 example: `Peace, Be Still | 30-Minute Christian Bedtime Routine`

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

Agent runs `npm run episode:render -- <slug>` (MP4 + Daniel-bold thumb + story Short + copies into `out/<slug>/`). Takes a while; leave the chat running.

### Story Short only (review without re-encoding 30:00)

Needs an existing `out/<slug>/<slug>.mp4`.

```
Render short for episode ep-01-peace-be-still
```

Agent runs `npm run shorts:render -- <slug>` → `out/<slug>/shorts/`.

Smoke test only (~30s long-form, still composes brand thumb; skips Short):

```
Test render ep-02-david-and-goliath
```

### Smaller rebuilds via chat

| Say in chat | What it runs |
| --- | --- |
| Re-narrate ep-02… | `npm run episode:narrate -- <slug>` |
| Rebuild captions for ep-02… | `npm run captions:build -- <slug>` (includes shorts-meta) |
| Build shorts meta for ep-01… | `npm run shorts:meta -- <slug>` (same as captions:build) |
| Render short for episode ep-01… | `npm run shorts:render -- <slug>` |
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
| Finished video + upload pack | `out/<slug>/` (created when you render) |

**Thumbnails — ask first.** Never invent a thumbnail scene. Always ask for art direction before generating art. Then drop the plate at `public/episodes/<slug>/thumbnail-art.png` and run `episode:thumbnail` (or `episode:render`, which calls it). Layout: Daniel-bold lock (QuietMark icon only; fixed subline `Christian bedtime for kids`).

---

## 6. Commands (CLI, same as chat)

```bash
# Only if you changed the story/spoken text — rebuilds the voiceover
npm run episode:narrate -- ep-02-david-and-goliath

# After content or timing changes — rebuilds captions, YouTube paste text
# (title / description / chapters / tags), thumbnail brief, and shorts-meta
npm run captions:build -- ep-02-david-and-goliath

# Brand YouTube thumb (Daniel-bold) — needs thumbnail-art.png already in place
npm run episode:thumbnail -- ep-02-david-and-goliath

# Story Short only (9:16) — needs out/<slug>/<slug>.mp4 already rendered
npm run shorts:render -- ep-01-peace-be-still

# After ep-01 Short review — same for ep-02:
npm run captions:build -- ep-02-david-and-goliath
npm run shorts:render -- ep-02-david-and-goliath

# When you’re ready to upload — MP4 + brand thumb + Short + full pack → out/<slug>/
npm run episode:render -- ep-02-david-and-goliath

# Emergency: long-form without Short
npm run episode:render -- ep-02-david-and-goliath --skip-shorts

# Short smoke test only (~30s) — not a full episode (still composes brand thumb; skips Short)
npm run episode:render -- ep-02-david-and-goliath --test
```

Swap the slug for any registered episode. New episode via agent CLI wrapper: `npm run episode:new -- "Generate Episode N: Title"`.

---

## 7. What you get for YouTube

After `captions:build`, paste-ready text is in `public/episodes/<slug>/`:

- `en.srt` / `nl.srt` — captions  
- `youtube-meta.txt` — title, description, chapters, tags (paste as-is)  
- `thumbnail-brief.txt` — thumbnail instructions  
- `shorts-meta.txt` / `shorts-window.json` — Shorts title, description, pinned comment, cut window  

After `episode:thumbnail` or `episode:render`, brand `thumbnail.png` (1920×1080) is in both `out/<slug>/` and `public/episodes/<slug>/`. Render also adds the MP4. The pack thumb is the Daniel-bold compose (template + art + StoryHook), not a Remotion title-card still.

After `shorts:render` or a full `episode:render` (without `--skip-shorts`):

```
out/<slug>/shorts/
  <slug>-story-short.mp4
  shorts-meta.txt
```

V1 Short = last ~40s of Story (resolve → calm) + QuietMark CTA. No new thumb art — story frames + overlay text.

---

## 8. Extra packaging notes (optional)

Day-to-day Studio work does not need these. They’re packaging notes in this Cursor Project’s Context under `docs/` (channel packaging, Figma Make prompts, preferences) if you want deeper YouTube/brand detail later.
