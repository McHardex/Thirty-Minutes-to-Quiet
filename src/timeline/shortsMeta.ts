import { FPS } from "../constants/timeline";
import {
  resolveSleepLullabyTitle,
  type EpisodeConfig,
} from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import { resolveSceneDurations } from "../utils/narrationTiming";
import { getQuietHalfHourSections } from "./sections";
import {
  buildYoutubeTags,
  buildYoutubeTitle,
  CHRISTMAS_HASHTAGS,
  defaultStoryShortWindow,
  frameToChapterTimestamp,
  getStorySectionBoundsSec,
  YOUTUBE_BRAND,
} from "./youtubeMeta";

/** One vertical Short scene (native 9:16 — not a crop of the long-form). */
export type ShortsBeat = {
  id: string;
  beatIndex: number;
  imagePath: string;
  text: string;
  durationSec: number;
  narrationFile: string | null;
  narrationDurationFrames: number | null;
  isInterlude: boolean;
  /** Whisper-aligned karaoke captions (scene-local ms), optional. */
  captions?: { text: string; startMs: number; endMs: number }[];
};

/** Target story length before CTA (seconds). */
export const SHORTS_STORY_TARGET_SEC = 38;

/** Story-resolve window only (seconds on the long-form timeline). */
export type ShortsWindow = {
  startSec: number;
  endSec: number;
};

export const SHORTS_COMPOSITION_ID_PREFIX = "StoryShort";
/** QuietMark end card hold (overlaps a soft dissolve out of story). */
export const SHORTS_CTA_SEC_DEFAULT = 5;
/** Soft dissolve story → CTA (shared by composition duration math). */
export const SHORTS_CTA_FADE_SEC = 1.8;
/** Picture dissolve between Shorts beats (near long-form 4s so the cut reads soft). */
export const SHORTS_CROSSFADE_SEC = 3.5;
export const SHORTS_CROSSFADE_FRAMES = SHORTS_CROSSFADE_SEC * FPS;
export const SHORTS_WIDTH = 1080;
export const SHORTS_HEIGHT = 1920;

/** Story timeline frames after beat crossfades. */
export const shortsStoryFramesAfterCrossfades = (
  beatDurationSecs: number[],
  fps: number = FPS,
  crossfadeFrames: number = SHORTS_CROSSFADE_FRAMES,
): number => {
  const beatFrames = beatDurationSecs.map((sec) =>
    Math.max(1, Math.round(sec * fps)),
  );
  const raw = beatFrames.reduce((sum, n) => sum + n, 0);
  const overlaps = Math.max(0, beatFrames.length - 1) * crossfadeFrames;
  return Math.max(1, raw - overlaps);
};

/** Total Short length in frames: story + CTA − dissolve overlap. */
export const storyShortDurationInFrames = (
  storyFrames: number,
  ctaSec: number = SHORTS_CTA_SEC_DEFAULT,
  fps: number = FPS,
  fadeSec: number = SHORTS_CTA_FADE_SEC,
): number => {
  const ctaFrames = Math.max(1, Math.round(ctaSec * fps));
  const fadeFrames = Math.min(
    storyFrames - 1,
    Math.max(1, Math.round(fadeSec * fps)),
  );
  return storyFrames + ctaFrames - fadeFrames;
};

export const storyShortCompositionId = (slug: string): string =>
  `${SHORTS_COMPOSITION_ID_PREFIX}-${slug}`;

export { defaultStoryShortWindow, getStorySectionBoundsSec };

/**
 * Prefer the spoken story resolve (first non-interlude storyPart2 beat) → calm,
 * not a blind "last 40s of Story" which can miss the key line when part2 is long.
 * Falls back to last-40s-of-story when part2 has no spoken resolve beat.
 */
const resolveWindowFromStoryPayoff = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null,
): ShortsWindow | null => {
  const sections = getQuietHalfHourSections(episode, narration);
  const bounds = getStorySectionBoundsSec(episode, narration);
  const resolve = sections.find(
    (s) =>
      s.kind === "story2" &&
      typeof s.beatIndex === "number" &&
      episode.storyPart2[s.beatIndex]?.kind !== "interlude",
  );
  if (!resolve) {
    return null;
  }
  const resolveStart = resolve.startFrame / FPS;
  // Optional ~5s lead-in so the key line is not orphaned at frame 0.
  const startSec = Math.max(bounds.startSec, resolveStart - 5);
  const endSec = Math.min(bounds.endSec, startSec + 40);
  if (endSec <= startSec) {
    return null;
  }
  return { startSec, endSec };
};

/** Atmosphere beds are fine in long-form; Shorts need story pictures on screen. */
const isAtmospherePlate = (imagePath: string): boolean =>
  /(?:^|\/)atmosphere-/i.test(imagePath);

/**
 * Companion 9:16 plate for Shorts, when authored beside the long-form still:
 * `episodes/ep-02-david-and-goliath/images/06-david-speaks.jpg`
 * → `episodes/ep-02-david-and-goliath/images/shorts/06-david-speaks.jpg`
 */
export const shortsVerticalPlatePath = (imagePath: string): string => {
  const trimmed = imagePath.trim();
  const slash = trimmed.lastIndexOf("/");
  if (slash < 0) {
    return `shorts/${trimmed}`;
  }
  return `${trimmed.slice(0, slash)}/shorts/${trimmed.slice(slash + 1)}`;
};

export const isShortsVerticalPlate = (imagePath: string): boolean =>
  /\/images\/shorts\//i.test(imagePath);

/**
 * Resolve beats for a native vertical Short: first spoken storyPart2 beat
 * (the resolve) + following *story* beats until ~SHORTS_STORY_TARGET_SEC.
 * Skips atmosphere interludes so we keep David/Goliath (or Jesus) plates,
 * not a sleep bed that crops badly in 9:16.
 */
export type ListShortsBeatsOptions = {
  /**
   * Optional hero still for beat 0 (usually `episodes/<slug>/thumbnail-art.png`).
   * Thumb art is composed to read the story at a glance — better Shorts open
   * than a wide landscape plate cropped or letterboxed in 9:16.
   */
  heroImagePath?: string | null;
};

export const listShortsBeats = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
  options: ListShortsBeatsOptions = {},
): ShortsBeat[] => {
  const timing = resolveSceneDurations(episode, narration);
  const beats: ShortsBeat[] = [];
  const picked = episode.shorts?.part2BeatIndexes;
  if (picked && picked.length > 0) {
    for (const i of picked) {
      const beat = episode.storyPart2[i];
      if (!beat || beat.kind === "interlude") {
        continue;
      }
      const clip = narration?.storyPart2[i];
      beats.push({
        id: `story2-${String(i + 1).padStart(2, "0")}`,
        beatIndex: i,
        imagePath: beat.imagePath,
        text: beat.text,
        durationSec: timing.storyPart2[i] ?? beat.durationSec,
        narrationFile: clip?.file ?? null,
        narrationDurationFrames: clip?.durationFrames ?? null,
        isInterlude: false,
      });
    }
    const hero = options.heroImagePath?.trim();
    if (hero && beats.length > 0) {
      beats[0] = { ...beats[0]!, imagePath: hero };
    }
    return beats;
  }

  let started = false;
  let totalSec = 0;

  for (let i = 0; i < episode.storyPart2.length; i++) {
    const beat = episode.storyPart2[i]!;
    const isInterlude = beat.kind === "interlude";
    if (!started) {
      if (isInterlude) {
        continue;
      }
      started = true;
    } else if (isAtmospherePlate(beat.imagePath)) {
      continue;
    }
    const durationSec = timing.storyPart2[i] ?? beat.durationSec;
    const clip = narration?.storyPart2[i];
    beats.push({
      id: `story2-${String(i + 1).padStart(2, "0")}`,
      beatIndex: i,
      imagePath: beat.imagePath,
      text: beat.text,
      durationSec,
      narrationFile: clip?.file ?? null,
      narrationDurationFrames: clip?.durationFrames ?? null,
      isInterlude,
    });
    totalSec += durationSec;
    if (beats.length >= 2 && totalSec >= SHORTS_STORY_TARGET_SEC) {
      break;
    }
    if (totalSec >= SHORTS_STORY_TARGET_SEC + 12) {
      break;
    }
  }

  const hero = options.heroImagePath?.trim();
  if (hero && beats.length > 0) {
    beats[0] = { ...beats[0]!, imagePath: hero };
  }

  return beats;
};

/** Absolute long-form window covering the selected Shorts beats (for meta). */
export const windowFromShortsBeats = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null,
  beats: ShortsBeat[],
): ShortsWindow | null => {
  if (beats.length === 0) {
    return null;
  }
  const sections = getQuietHalfHourSections(episode, narration);
  const first = beats[0]!;
  const last = beats[beats.length - 1]!;
  const startSection = sections.find(
    (s) => s.kind === "story2" && s.beatIndex === first.beatIndex,
  );
  const endSection = sections.find(
    (s) => s.kind === "story2" && s.beatIndex === last.beatIndex,
  );
  if (!startSection || !endSection) {
    return null;
  }
  return {
    startSec: startSection.startFrame / FPS,
    endSec:
      (endSection.startFrame + endSection.durationInFrames) / FPS,
  };
};

/**
 * Resolve Shorts window: episode.shorts override → beats-derived window →
 * story resolve payoff → else last 40s of Story.
 */
export const resolveStoryShortWindow = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
): ShortsWindow => {
  const bounds = getStorySectionBoundsSec(episode, narration);
  const override = episode.shorts;
  if (
    override &&
    typeof override.startSec === "number" &&
    typeof override.endSec === "number" &&
    override.endSec > override.startSec
  ) {
    return {
      startSec: Math.max(bounds.startSec, override.startSec),
      endSec: Math.min(bounds.endSec, override.endSec),
    };
  }
  const beats = listShortsBeats(episode, narration);
  const fromBeats = windowFromShortsBeats(episode, narration, beats);
  if (fromBeats) {
    return fromBeats;
  }
  return (
    resolveWindowFromStoryPayoff(episode, narration) ??
    defaultStoryShortWindow(bounds.startSec, bounds.endSec)
  );
};

const formatCutWindow = (window: ShortsWindow, ctaSec: number): string => {
  const startFrame = Math.round(window.startSec * FPS);
  const endFrame = Math.round(window.endSec * FPS);
  const startLabel = frameToChapterTimestamp(startFrame);
  const endLabel = frameToChapterTimestamp(endFrame);
  const storySec = Math.max(0, window.endSec - window.startSec);
  const totalSec = Math.round(storySec + ctaSec);
  return `${startLabel} → ${endLabel} story resolve (+ ${ctaSec}s QuietMark CTA) · 1080×1920 · ~${totalSec}s`;
};

export type BuildShortsMetaArgs = {
  hook: string;
  longFormTitle: string;
  nightSong: string;
  tags: string[];
  window: ShortsWindow;
  ctaSec?: number;
  alsoSearchedAs?: string;
  hashtags?: readonly string[];
};

/**
 * Paste-ready Shorts upload text. Made for Kids turns off comments and
 * related videos, so the description link is the path to the long episode.
 */
export const buildShortsMetaText = (args: BuildShortsMetaArgs): string => {
  const ctaSec = args.ctaSec ?? SHORTS_CTA_SEC_DEFAULT;
  const longFormUrlPlaceholder =
    "[paste full episode URL here — https://…]";
  const alsoSearched = args.alsoSearchedAs?.trim();

  const description = [
    `${args.hook}. A 30-minute Christian bedtime routine for kids.`,
    ``,
    ...(alsoSearched ? [`Also searched as ${alsoSearched}.`, ``] : []),
    `Watch the full routine (${args.longFormTitle}):`,
    longFormUrlPlaceholder,
    ``,
    `Bible story, prayer, and ${args.nightSong}. Press play when lights go down.`,
    ``,
    (args.hashtags ?? YOUTUBE_BRAND.hashtags).join(" "),
  ].join("\n");

  // Paste blocks — same short labels as long-form youtube-meta (+ Shorts extras).
  return [
    "=== TITLE ===",
    args.longFormTitle,
    "",
    "=== DESCRIPTION ===",
    description,
    "",
    "=== TAGS ===",
    args.tags.join(", "),
    "",
    "=== CUT WINDOW ===",
    formatCutWindow(args.window, ctaSec),
    "",
    "=== STUDIO ===",
    "Made for kids turns off comments and related videos. The description link is how a parent opens the full episode.",
    "Publish the long video first, then replace the URL placeholder.",
    "Language: English. Altered or synthetic content: Yes — AI pictures, voice, and music.",
    "Subtitles: skip. Do not upload a Shorts SRT.",
    "Tags: paste the TAGS block only if Studio shows the Tags field.",
    "",
  ].join("\n");
};

/** Episode-aware Shorts meta + window for captions/render scripts. */
export const buildEpisodeShortsPack = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
  ctaSec: number = SHORTS_CTA_SEC_DEFAULT,
): { window: ShortsWindow; metaText: string; tags: string[] } => {
  const window = resolveStoryShortWindow(episode, narration);
  const longFormTitle = buildYoutubeTitle(episode);
  const nightSong = resolveSleepLullabyTitle(episode);
  const deduped = buildYoutubeTags(episode);

  return {
    window,
    tags: deduped,
    metaText: buildShortsMetaText({
      hook: episode.title,
      longFormTitle,
      nightSong,
      tags: deduped,
      window,
      ctaSec,
      alsoSearchedAs: episode.alsoSearchedAs,
      hashtags:
        episode.episodeNumber === 5 ? CHRISTMAS_HASHTAGS : YOUTUBE_BRAND.hashtags,
    }),
  };
};
