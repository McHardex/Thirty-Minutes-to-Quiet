# YouTube Shorts — how to run

**Product:** Quiet Half-Hour (long-form in `out/<slug>/main/`).  
**Short:** one parent-facing Short per episode in `out/<slug>/shorts/`.  
**Rule:** one story = two videos only — `quiet-half-hour.mp4` + `parent-short.mp4`.  
Do **not** render `story-first.mp4` (Version A) or `story-short.mp4` (kids Short).

---

## Layout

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
    parent-short.mp4
```

## What a Short is

A separate Remotion composition (`ParentShort` / `ParentRoutineShort`) at 1080×1920: ~40 seconds, three parent-readable cards on a calm atmosphere plate. Not a cut/crop of the 30-min MP4, and not a kids story resolve clip.

Paste packs for the long video use `=== TITLE / DESCRIPTION / TAGS / … ===` sections in `main/youtube-meta.txt`. **Tags** go in Studio → Details → **Show more** → Tags (not the description). If Made for kids hides Tags, skip that block.

---

## Terminal

```bash
cd ~/Desktop/workstation/thirty-minutes-to-quiet

# Full pack — main/ + shorts/parent-short.mp4
npm run episode:render -- ep-02-david-and-goliath

# Parent Short only
npm run shorts:render -- ep-01-peace-be-still

# Emergency: long-form without Short
npm run episode:render -- ep-02-david-and-goliath --skip-shorts
```

---

## Chat

| Say this | Means |
| --- | --- |
| `Render episode ep-02-david-and-goliath` | Full pack: `main/` + `shorts/parent-short.mp4` |
| `Render short for episode ep-01-peace-be-still` | Parent Short only |
| `Create episode N: …` | Existing generate path; parent Short comes on full render |
