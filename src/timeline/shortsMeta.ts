import { FPS } from "../constants/timeline";
import {
  LULLABY_NAMES,
  type EpisodeConfig,
} from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import { getQuietHalfHourSections } from "./sections";
import {
  buildYoutubeTitle,
  defaultStoryShortWindow,
  frameToChapterTimestamp,
  getStorySectionBoundsSec,
  scriptureBookChapter,
  YOUTUBE_BRAND,
} from "./youtubeMeta";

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
export const SHORTS_WIDTH = 1080;
export const SHORTS_HEIGHT = 1920;

/** Total Short length in frames: story + CTA − dissolve overlap. */
export const storyShortDurationInFrames = (
  storySec: number,
  ctaSec: number = SHORTS_CTA_SEC_DEFAULT,
  fps: number = FPS,
  fadeSec: number = SHORTS_CTA_FADE_SEC,
): number => {
  const storyFrames = Math.max(1, Math.round(storySec * fps));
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

/**
 * Resolve Shorts window: episode.shorts override → story resolve payoff →
 * else last 40s of Story.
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
};

/**
 * Paste-ready Shorts upload text (TITLE / DESCRIPTION / TAGS / PINNED_COMMENT /
 * RELATED_VIDEO / CUT_WINDOW). Tone locked to store docs/shorts pack.
 */
export const buildShortsMetaText = (args: BuildShortsMetaArgs): string => {
  const ctaSec = args.ctaSec ?? SHORTS_CTA_SEC_DEFAULT;
  const hookTag = `#${args.hook.replace(/[^a-zA-Z0-9]+/g, "")}`;
  const description = [
    `${args.hook} — from tonight’s ${YOUTUBE_BRAND.ritualShort}.`,
    ``,
    `A calm Bible moment for kids. The full 30-minute Christian bedtime routine is on the channel: story, prayer, and a familiar night song.`,
    ``,
    `▶ Watch the full ${YOUTUBE_BRAND.ritualShort}:`,
    args.longFormTitle,
    ``,
    `Press play when lights go down.`,
    ``,
    `#ChristianBedtime #KidsFaith #BibleStory #BedtimeRoutine ${hookTag} #Shorts`,
  ].join("\n");

  const pinned = [
    `Full ${YOUTUBE_BRAND.ritualShort} (30 min) → [paste long-form video URL here]`,
    ``,
    `Tonight: ${args.hook} — Bible story, prayer, and ${args.nightSong}. Press play when lights go down.`,
  ].join("\n");

  return [
    "TITLE:",
    `${args.hook} — Christian bedtime for kids`,
    "",
    "DESCRIPTION:",
    description,
    "",
    "TAGS:",
    args.tags.join(", "),
    "",
    "PINNED_COMMENT:",
    pinned,
    "",
    "RELATED_VIDEO:",
    args.longFormTitle,
    "",
    "CUT_WINDOW:",
    formatCutWindow(args.window, ctaSec),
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
  const nightSong = LULLABY_NAMES[episode.lullabyVariation];
  const bookChapter = scriptureBookChapter(episode.verse.reference);
  const tags = [
    "Christian bedtime",
    "bedtime routine for kids",
    "Bible story for kids",
    episode.title.replace(/,/g, ""),
    bookChapter,
    YOUTUBE_BRAND.ritualShort,
    YOUTUBE_BRAND.channelName,
    "Christian kids",
    "Shorts",
  ];
  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const tag of tags) {
    const key = tag.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    deduped.push(tag);
  }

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
    }),
  };
};
