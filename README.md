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

## 3. Preview episode 01

```bash
npm i
npm run dev
```

In Remotion Studio, open **`QuietHalfHour-ep-01-peace-be-still`**.  
Unmute audio. Scrub Intro / Story / Prayer / Lullaby.

You do **not** need brand docs or Context to preview.

---

## 4. Where files live

| What | Folder |
| --- | --- |
| Story text / episode settings | `src/episodes/` |
| Spoken voice files | `public/episodes/<slug>/audio/` |
| Music | `public/assets/master/` |
| Captions + YouTube paste text | `public/episodes/<slug>/` |
| QuietMark logo | `public/brand/quiet-mark.png` / `.svg` |
| Liked thumb system example | `public/brand/thumbnail-examples/thumb-TEMPLATE-daniel.png` |
| Channel About / banner tagline | `docs/channel/` |
| Finished video + upload pack | `out/<slug>/` (created when you render) |

`<slug>` for episode 01 is `ep-01-peace-be-still`.

**Thumbnails — ask first.** Never invent a thumbnail scene. Always ask the user for art direction before generating. Layout reference: the Daniel example above. Ep-01 known direction (only when asked to generate): Jesus on the boat with children.

---

## 5. Commands (when to use which)

```bash
# Only if you changed the story/spoken text — rebuilds the voiceover
npm run episode:narrate -- ep-01-peace-be-still

# After content or timing changes — rebuilds captions, YouTube paste text
# (title / description / chapters / tags), and the thumbnail brief
npm run captions:build -- ep-01-peace-be-still

# When you’re ready to upload — exports the MP4 + full upload pack to out/<slug>/
npm run episode:render -- ep-01-peace-be-still

# Short smoke test only (~30s) — not a full episode
npm run episode:render -- ep-01-peace-be-still --test
```

New episode (agent): `npm run episode:new -- "Generate Episode N: Title"`

---

## 6. What you get for YouTube

After `captions:build`, paste-ready text is in `public/episodes/<slug>/`:

- `en.srt` / `nl.srt` — captions  
- `youtube-meta.txt` — title, description, chapters, tags (paste as-is)  
- `thumbnail-brief.txt` — thumbnail instructions  

After `episode:render`, `out/<slug>/` has those files plus the MP4 and `thumbnail.png`.

---

## 7. Extra packaging notes (optional)

Day-to-day Studio work does not need these. They’re packaging notes in this Cursor Project’s Context under `docs/` (channel packaging, Figma Make prompts, preferences) if you want deeper YouTube/brand detail later.
