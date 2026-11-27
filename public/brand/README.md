# Brand assets (in-repo)

| Path | Use |
| --- | --- |
| `quiet-mark.png` / `quiet-mark.svg` | QuietMark logo — **icon only** (arch + moon + book + three dots). Never caption “QuietMark” under the mark. On thumbs: no circular badge plate behind the icon. |
| `quiet-mark-icon.svg` | Transparent QuietMark for Daniel-bold thumbs (no navy plate, no circle) |
| `fonts/Newsreader.ttf` (+ Italic) | Thumbnail type (serif stack) |
| `thumbnail-examples/thumb-TEMPLATE-daniel.png` | Liked thumbnail system baseline (Daniel-bold; QuietMark icon only; fixed age subline `Christian bedtime for kids`) |

**Thumbnails:** always ask the user for art direction before generating art. Compose with `npm run episode:thumbnail -- <slug>` (also hooked from `episode:render`). Art plate: `public/episodes/<slug>/thumbnail-art.png`. See repo README, `.cursor/rules/new-episode.mdc`, and `docs/channel/`.
