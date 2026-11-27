# Thirty Minutes to Quiet

A Remotion project that builds **the Quiet Half-Hour** — a **30-minute Christian bedtime routine** for YouTube (Bible story → prayer → night song → soft fade). Exact template: **1920×1080 @ 30fps**, **30:00**.

---

## 1. What this is

| | |
| --- | --- |
| **Channel** | Thirty Minutes to Quiet |
| **Ritual** | the Quiet Half-Hour |
| **Category** | 30-minute Christian bedtime *routine* (not “Bible bedtime stories”) |
| **Promise** | A complete bedtime routine — Bible story, prayer, and a familiar night song — so the room can go quiet |

Do **not** claim “ready to sleep in 30 minutes” or guaranteed sleep.

---

## 2. Open this folder in Cursor

```
~/Desktop/workstation/thirty-minutes-to-quiet
```

Open Cursor (and any Desktop Agent chat that needs ACE Music MCP) from **this** folder.

---

## 3. Install and preview episode 01

```bash
npm i
npm run dev
```

In Remotion Studio, open:

**`QuietHalfHour-ep-01-peace-be-still`**

Unmute timeline audio. Scrub Intro / Story / Prayer / Lullaby.

> Studio id used to be `NightDevotional-…`. It is now `QuietHalfHour-<slug>`. Render CLI still accepts the old prefix.

---

## 4. Where things live / how to regenerate

| What | Where |
| --- | --- |
| Story + episode config | `src/episodes/` (e.g. `ep-01-peace-be-still`) |
| Narration audio | `public/episodes/<slug>/audio/` |
| Music beds (live) | `public/assets/master/` |
| Captions + YouTube text pack | `public/episodes/<slug>/` |

```bash
# New episode (agent workflow)
npm run episode:new -- "Generate Episode N: Title"

# Rebuild Kokoro narration for a slug
npm run episode:narrate -- ep-01-peace-be-still

# Rebuild captions + youtube-meta + thumbnail brief
npm run captions:build -- ep-01-peace-be-still

# Full render → out/<slug>/ upload pack (--test ≈ 30s smoke)
npm run episode:render -- ep-01-peace-be-still
```

---

## 5. YouTube upload pack

**Text pack** (after `captions:build`) lands in:

```
public/episodes/<slug>/
  en.srt
  nl.srt
  youtube-meta.txt
  thumbnail-brief.txt
```

**Full pack** (after `episode:render`) lands in `out/<slug>/` (gitignored): MP4 + the files above + `thumbnail.png`.

Title formula: `[Story hook] | 30-Minute Christian Bedtime Routine`  
Ep-01: `Peace, Be Still | 30-Minute Christian Bedtime Routine`

Chapters in `youtube-meta.txt` come from the Remotion timeline — paste as-is. Regenerate after any VO or section timing change.

---

## 6. Brand names (locked)

- **Channel:** Thirty Minutes to Quiet  
- **Ritual:** the Quiet Half-Hour  
- **Title suffix:** `30-Minute Christian Bedtime Routine`  
- **Studio composition id:** `QuietHalfHour-<slug>`

---

## 7. Brand docs (Project store)

Source of truth (not in this repo):

- `docs/youtube-brand-lock.md` — channel packaging, title formula, upload pack  
- `docs/figma-make-brand-kit.md` — logo / banner / thumbnail Make prompts  
- `preferences.md` — production north star + workflow prefs  

In Cursor Projects these live under this project’s Agent Store Context (`docs/` + `preferences.md`).
