# YouTube Shorts — pack + how to run

**Product:** Quiet Half-Hour (long-form). **Short:** one story-payoff ad per episode → CTR to that episode.  
**Recipe:** [`../youtube-shorts-strategy.md`](../youtube-shorts-strategy.md)  
**Mac code plan:** [`mac-patch-plan.md`](mac-patch-plan.md)  
**Remotion cwd:** `~/Desktop/workstation/thirty-minutes-to-quiet`

---

## Ep-01 upload pack (review now)

| File | Absolute path |
| --- | --- |
| Combined paste | `/cursor/stores/bc-979cf905-ac33-490c-8d80-26d82f82b8ac/docs/shorts/ep-01-peace-be-still/shorts-meta.txt` |
| Title | `…/docs/shorts/ep-01-peace-be-still/title.txt` |
| Description | `…/docs/shorts/ep-01-peace-be-still/description.txt` |
| Tags | `…/docs/shorts/ep-01-peace-be-still/tags.txt` |
| Pinned comment | `…/docs/shorts/ep-01-peace-be-still/pinned-comment.txt` |
| Related video | `…/docs/shorts/ep-01-peace-be-still/related-video.txt` |
| Cut window | `…/docs/shorts/ep-01-peace-be-still/cut-window.txt` |

Desktop worker copies meta into the Remotion `out/` + `public/` pack when rendering the Short MP4.

---

## Terminal (after Mac patch)

```bash
cd ~/Desktop/workstation/thirty-minutes-to-quiet

# Meta only (long-form youtube-meta + shorts-meta)
npm run captions:build -- ep-01-peace-be-still

# Short video only (ep-01 review — preferred first)
npm run shorts:render -- ep-01-peace-be-still

# Full episode render (later episodes: long-form + Short together)
npm run episode:render -- ep-02-david-and-goliath

# Emergency: long-form without Short (only if flag exists)
npm run episode:render -- ep-02-david-and-goliath --skip-shorts
```

Outputs:

```
out/<slug>/
  <slug>.mp4
  youtube-meta.txt
  …
  shorts/
    <slug>-story-short.mp4
    shorts-meta.txt
```

---

## Chat (Desktop Agent in Remotion folder)

| Say this | Means |
| --- | --- |
| `Render short for episode ep-01-peace-be-still` | `shorts:render` only — for review |
| `Build shorts meta for ep-01-peace-be-still` | `captions:build` (includes shorts-meta) |
| `Render episode ep-02-david-and-goliath` | Full pack including Short (once wired) |
| `Create episode N: …` | Existing generate path; Short comes on render |

Mirror these lines into the Remotion README when applying the patch.

---

## Ep-02

Same pipeline after ep-01 Short is approved. No separate creative brief required — story resolve window + auto meta.
