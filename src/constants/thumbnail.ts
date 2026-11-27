/**
 * Daniel-bold YouTube thumbnail lock (1920×1080).
 * Fixed every episode: layout, ritual label, QuietMark icon-only, kids age subline.
 * Swap every episode: story art plate + StoryHook lines.
 *
 * Ask first before generating new art. Compose with:
 *   npm run episode:thumbnail -- <slug>
 */
export const THUMBNAIL_WIDTH = 1920;
export const THUMBNAIL_HEIGHT = 1080;

export const THUMBNAIL_COMPOSITION_ID_PREFIX = "Thumbnail";

export const thumbnailCompositionId = (slug: string): string =>
  `${THUMBNAIL_COMPOSITION_ID_PREFIX}-${slug}`;

/** QuietMark icon only — no word, no circular badge plate. */
export const THUMBNAIL_QUIET_MARK_ICON = "brand/quiet-mark-icon.svg";

export const THUMBNAIL_FONT_REGULAR = "brand/fonts/Newsreader.ttf";
export const THUMBNAIL_FONT_ITALIC = "brand/fonts/Newsreader-Italic.ttf";

/** Liked layout reference under public/. */
export const THUMBNAIL_TEMPLATE_EXAMPLE =
  "brand/thumbnail-examples/thumb-TEMPLATE-daniel.png";

export const THUMBNAIL_NAVY = "#0B1A2B";
export const THUMBNAIL_CREAM = "#F3EDE2";
export const THUMBNAIL_GOLD = "#E8C98A";

/** Ritual label — small tracked gold caps, top-left. */
export const THUMBNAIL_RITUAL_LABEL = "Quiet Half-Hour";

/**
 * Fixed kids age subline under StoryHook (above QuietMark).
 * Render as small tracked gold caps. Do not invent alternate age copy.
 */
export const THUMBNAIL_KIDS_SUBLINE = "Christian bedtime for kids";

/** Preferred art filename under public/episodes/<slug>/. */
export const THUMBNAIL_ART_BASENAMES = [
  "thumbnail-art.png",
  "thumbnail-art.jpg",
  "thumbnail-art.jpeg",
  "thumbnail-art.webp",
] as const;

/**
 * Split StoryHook for the two-line Daniel stack.
 * Prefer comma split ("Peace, Be Still" → "Peace," / "Be Still").
 */
export const splitStoryHook = (
  hook: string,
): { line1: string; line2: string | null } => {
  const trimmed = hook.trim();
  if (!trimmed) {
    return { line1: "", line2: null };
  }
  if (trimmed.includes(",")) {
    const [a, ...rest] = trimmed.split(",");
    const line2 = rest.join(",").trim();
    return {
      line1: `${(a ?? "").trim()},`,
      line2: line2.length > 0 ? line2 : null,
    };
  }
  const words = trimmed.split(/\s+/);
  if (words.length >= 3) {
    const mid = Math.floor(words.length / 2);
    return {
      line1: words.slice(0, mid).join(" "),
      line2: words.slice(mid).join(" "),
    };
  }
  return { line1: trimmed, line2: null };
};
