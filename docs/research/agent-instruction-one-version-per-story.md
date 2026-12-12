# AGENT INSTRUCTION — One story = one main video. Stop rendering 4 versions.
## For the coding agent (Cursor). Do this. Do not ask Muse.
## Repo: https://github.com/McHardex/Thirty-Minutes-to-Quiet — Remotion (TypeScript/React)

## The problem
For ep-05 Christmas you rendered 4 videos for one story:
- main/quiet-half-hour.mp4
- main/story-first.mp4
- shorts/parent-short.mp4
- shorts/story-short.mp4

The user reviewed story-first.mp4 and it is NOT good — it cuts out the music and then goes on to the story, not smooth. We do NOT need 4 versions of one story. Do not do this again.

## The new rule — follow it for every episode from now on
One story = ONE main video to upload.

Render ONLY these two files per episode:
1. `main/quiet-half-hour.mp4` — the full 30-minute Quiet Half-Hour. This is the ONLY main upload.
2. `shorts/parent-short.mp4` — one 30–45 sec parent-facing Short. This is the ONLY extra.

Do NOT render, do NOT generate, do NOT output:
- `main/story-first.mp4` — DO NOT BUILD THIS. It is dropped. Do not re-render it, do not fix it and re-render it, do not include it in any render script, pipeline, or episode workflow.
- `shorts/story-short.mp4` — DO NOT BUILD THIS. It is dropped.

If any script, `package.json` script, `scripts/render-episode.ts`, `scripts/render-short.ts`, `.cursor/rules/new-episode.mdc` workflow step, or README step renders story-first or story-short, REMOVE that step. Update the workflow so a new episode produces only the 2 files above, plus the existing non-video files: `main/thumbnail.png`, `main/youtube-meta.txt`, `main/en.srt`, `main/nl.srt`.

## What to change in code
1. Find every place that renders story-first / Version A / story-short. List them in your output.
2. Remove or disable those render steps. Do not leave them running by default.
3. Keep the 30-min `QuietHalfHour` composition exactly as it is — 1,800 seconds, 30 fps, 1920x1080. Do NOT change its timeline, sections, music levels, or captions.
4. Keep the parent Short composition in `src/Shorts.tsx` — 1080x1920, 30–45 sec, parent-facing only.
5. Update `.cursor/rules/new-episode.mdc` if it lists 4 outputs — change it to 2 outputs.
6. Update `README.md` if it lists 4 outputs — change it to 2 outputs.

## Verify before you finish
Run, in order:
1. `npm run lint`
2. `npm run typecheck`
3. `npm run test`
4. Render the next episode (or re-check ep-05) and confirm the `out/ep-XX-*/` folder contains ONLY: `main/quiet-half-hour.mp4`, `main/thumbnail.png`, `main/youtube-meta.txt`, `main/en.srt`, `main/nl.srt`, `shorts/parent-short.mp4`. No `story-first.mp4`, no `story-short.mp4`.

If any command fails, fix it and re-run. Do not report "done" with a failing build. Do not commit, push, upload or publish any video to YouTube. The user publishes.

## Output you must return
- Files changed
- Where story-first / story-short were removed from
- Command results (lint / typecheck / test)
- Confirmation of the 2-file output list for the episode you checked
