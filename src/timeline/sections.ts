import {
  CROSSFADE_FRAMES,
  FPS,
  LULLABY_FINAL_DIM_SEC,
  PRAYER_DURATION_SEC,
  TOTAL_DURATION_SEC,
} from "../constants/timeline";
import {
  listStorySegments,
  resolveLullabyDurationInFrames,
  type EpisodeConfig,
} from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import { resolveSceneDurations } from "../utils/narrationTiming";

export type SectionKind =
  | "intro"
  | "story1"
  | "midStory"
  | "story2"
  | "prayer"
  | "lullaby";

/**
 * One TransitionSeries sequence in NightDevotional, with absolute start frame
 * on the composition timeline (accounts for CROSSFADE_FRAMES overlaps).
 */
export type DevotionalSection = {
  id: string;
  kind: SectionKind;
  beatIndex?: number;
  durationInFrames: number;
  startFrame: number;
};

type RawSection = Omit<DevotionalSection, "startFrame">;

/**
 * Exact scene order + durations used by NightDevotional.
 * When narration durations exist, story/intro lengths follow VO + breathing gaps.
 * startFrame[i] = sum(durations[0..i-1]) − i × CROSSFADE_FRAMES
 */
export const getNightDevotionalSections = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
  fps: number = FPS,
  crossfadeFrames: number = CROSSFADE_FRAMES,
): DevotionalSection[] => {
  const timing = resolveSceneDurations(episode, narration);
  const lullabyFrames = resolveLullabyDurationInFrames(episode, {
    fps,
    introSec: timing.introSec,
    prayerSec: PRAYER_DURATION_SEC,
    crossfadeFrames,
    totalDurationSec: TOTAL_DURATION_SEC,
    minLullabySec: LULLABY_FINAL_DIM_SEC,
    storyPart1Sec: timing.storyPart1,
    midStoryCueSec: timing.midStoryCue,
    storyPart2Sec: timing.storyPart2,
  });

  const storySections: RawSection[] = listStorySegments(episode).map(
    (segment) => {
      if (segment.kind === "midStory") {
        return {
          id: segment.name,
          kind: "midStory" as const,
          durationInFrames: Math.round(timing.midStoryCue * fps),
        };
      }
      const sec =
        segment.kind === "story1"
          ? timing.storyPart1[segment.beatIndex]
          : timing.storyPart2[segment.beatIndex];
      return {
        id: segment.name,
        kind: segment.kind,
        beatIndex: segment.beatIndex,
        durationInFrames: Math.round((sec ?? segment.beat.durationSec) * fps),
      };
    },
  );

  const raw: RawSection[] = [
    {
      id: "Intro",
      kind: "intro",
      durationInFrames: Math.round(timing.introSec * fps),
    },
    ...storySections,
    {
      id: "Prayer",
      kind: "prayer",
      durationInFrames: Math.round(PRAYER_DURATION_SEC * fps),
    },
    {
      id: "Lullaby",
      kind: "lullaby",
      durationInFrames: lullabyFrames,
    },
  ];

  return raw.map((section, index) => {
    const priorFrames = raw
      .slice(0, index)
      .reduce((sum, s) => sum + s.durationInFrames, 0);
    return {
      ...section,
      startFrame: priorFrames - index * crossfadeFrames,
    };
  });
};
