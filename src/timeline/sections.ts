import {
  CROSSFADE_FRAMES,
  FPS,
  INTRO_DURATION_SEC,
  LULLABY_DURATION_SEC,
  PRAYER_DURATION_SEC,
} from "../constants/timeline";
import type { EpisodeConfig } from "../types/episode";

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
 * startFrame[i] = sum(durations[0..i-1]) − i × CROSSFADE_FRAMES
 */
export const getNightDevotionalSections = (
  episode: EpisodeConfig,
  fps: number = FPS,
  crossfadeFrames: number = CROSSFADE_FRAMES,
): DevotionalSection[] => {
  const raw: RawSection[] = [
    {
      id: "Intro",
      kind: "intro",
      durationInFrames: Math.round(INTRO_DURATION_SEC * fps),
    },
    ...episode.storyPart1.map((beat, index) => ({
      id: `Story1-${index + 1}`,
      kind: "story1" as const,
      beatIndex: index,
      durationInFrames: Math.round(beat.durationSec * fps),
    })),
    {
      id: "MidStory",
      kind: "midStory",
      durationInFrames: Math.round(episode.midStoryCue.durationSec * fps),
    },
    ...episode.storyPart2.map((beat, index) => ({
      id: `Story2-${index + 1}`,
      kind: "story2" as const,
      beatIndex: index,
      durationInFrames: Math.round(beat.durationSec * fps),
    })),
    {
      id: "Prayer",
      kind: "prayer",
      durationInFrames: Math.round(PRAYER_DURATION_SEC * fps),
    },
    {
      id: "Lullaby",
      kind: "lullaby",
      durationInFrames: Math.round(LULLABY_DURATION_SEC * fps),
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
