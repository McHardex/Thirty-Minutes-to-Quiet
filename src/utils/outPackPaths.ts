import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Upload-pack layout under out/<slug>/:
 *
 *   main/   — full Quiet Half-Hour (30:00) + long-form YouTube paste pack
 *   shorts/ — parent Short (9:16) only
 *
 * One story = two videos: quiet-half-hour.mp4 + parent-short.mp4.
 * Do not output story-first.mp4 or story-short.mp4.
 */
export const OUT_MAIN_DIR = "main";
export const OUT_SHORTS_DIR = "shorts";

export const OUT_MAIN_VIDEO = "quiet-half-hour.mp4";
export const OUT_SHORTS_VIDEO = "parent-short.mp4";
/** Legacy kids-Short paste pack path — deleted on parent Short render, never rewritten. */
export const OUT_SHORTS_META = "youtube-meta.txt";

export type OutPackPaths = {
  slugRoot: string;
  mainDir: string;
  shortsDir: string;
  mainVideo: string;
  shortsVideo: string;
  /** Path of the dropped kids-Short paste pack (cleanup only). */
  shortsMeta: string;
};

export const outPackPaths = (outRoot: string, slug: string): OutPackPaths => {
  const slugRoot = path.join(outRoot, slug);
  const mainDir = path.join(slugRoot, OUT_MAIN_DIR);
  const shortsDir = path.join(slugRoot, OUT_SHORTS_DIR);
  return {
    slugRoot,
    mainDir,
    shortsDir,
    mainVideo: path.join(mainDir, OUT_MAIN_VIDEO),
    shortsVideo: path.join(shortsDir, OUT_SHORTS_VIDEO),
    shortsMeta: path.join(shortsDir, OUT_SHORTS_META),
  };
};

/**
 * Find the long-form MP4 for tooling: prefer main/, then legacy flat path.
 */
export const resolveLongFormMp4 = (outRoot: string, slug: string): string | null => {
  const pack = outPackPaths(outRoot, slug);
  const legacy = path.join(pack.slugRoot, `${slug}.mp4`);
  if (existsSync(pack.mainVideo)) {
    return pack.mainVideo;
  }
  if (existsSync(legacy)) {
    return legacy;
  }
  return null;
};
