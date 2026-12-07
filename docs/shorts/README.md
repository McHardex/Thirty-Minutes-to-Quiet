# YouTube Shorts — how to run

**Product:** Quiet Half-Hour (long-form in `out/<slug>/main/`).  
**Short:** one story-payoff ad per episode in `out/<slug>/shorts/`.  
**Recipe:** Project store `docs/youtube-shorts-strategy.md`

---

## Layout

```
out/<slug>/
  main/
    quiet-half-hour.mp4
    youtube-meta.txt
    thumbnail.png
    …
  shorts/
    story-short.mp4
    youtube-meta.txt
```

## What a Short is

**Not** a cut/crop of the 30-min MP4. A separate Remotion composition (`StoryShort`) at 1080×1920: same calm karaoke + soft dissolves as long-form, directed as a **scroll-stop ad** whose job is: pause → watch the resolve → open the full Quiet Half-Hour.

**Art:** prefer true **9:16** plates under `public/episodes/epXX/images/shorts/` (full-bleed cover). Landscape-only stills are a fallback. Long-form keeps 16:9 plates.

Paste packs use `=== TITLE / DESCRIPTION / TAGS / … ===` sections. **Tags** go in Studio → Details → **Show more** → Tags (not the description). If Made for kids hides Tags, skip that block.

The Short description includes `[paste full episode URL here — https://…]`. Publish the long video first, then replace that placeholder. Made for Kids turns off comments and related videos, so that link is how a parent opens the full episode.

---

## Terminal

```bash
cd ~/Desktop/workstation/thirty-minutes-to-quiet

# Full pack — main/ + shorts/ (video + Shorts meta together)
npm run episode:render -- ep-02-david-and-goliath

# Short only (existing main video; meta written with the Short)
npm run shorts:render -- ep-01-peace-be-still

# Emergency: long-form without Short
npm run episode:render -- ep-02-david-and-goliath --skip-shorts
```

---

## Chat

| Say this | Means |
| --- | --- |
| `Render episode ep-02-david-and-goliath` | Full pack: `main/` + `shorts/` |
| `Render short for episode ep-01-peace-be-still` | Short only + Shorts meta |
| `Create episode N: …` | Existing generate path; Short comes on full render |
