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

Paste packs use `=== TITLE / DESCRIPTION / TAGS / … ===` sections. **Tags** go in Studio → Details → **Show more** → Tags (not the description). If Made for kids hides Tags, skip that block.

Description + pinned comment include `[paste full Quiet Half-Hour video URL here — https://…]` — replace with the long-form watch link (unlisted or public). **Related video** is set in Studio (pick the episode), not pasted as text.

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
