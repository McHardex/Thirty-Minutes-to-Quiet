import type { EpisodeConfig, StoryBeat } from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import {
  INTRO_DURATION_SEC,
  VO_LEAD_IN_SEC,
  VO_TAIL_SEC,
} from "../constants/timeline";

/** Story / interlude scene length: breath, then the line, then a quiet tail. */
export const voicedSceneSec = (clipSec: number): number =>
  VO_LEAD_IN_SEC + clipSec + VO_TAIL_SEC;

export const introSceneSec = (verseSec: number): number =>
  Math.max(INTRO_DURATION_SEC, verseSec + VO_TAIL_SEC);

/** Keep scene lists aligned with the episode when narration is stale or partial. */
const alignBeatDurations = (secs: number[], beats: StoryBeat[]): number[] =>
  beats.map((beat, index) =>
    typeof secs[index] === "number" ? secs[index]! : beat.durationSec,
  );

/**
 * Effective scene durations (seconds) for NightDevotional / captions.
 * When durations.json exists, each spoken scene is lead-in + clip + tail
 * (intro is at least the fixed twilight floor).
 */
export const resolveSceneDurations = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null,
): {
  introSec: number;
  storyPart1: number[];
  midStoryCue: number;
  storyPart2: number[];
} => {
  if (!narration) {
    return {
      introSec: INTRO_DURATION_SEC,
      storyPart1: episode.storyPart1.map((b) => b.durationSec),
      midStoryCue: episode.midStoryCue.durationSec,
      storyPart2: episode.storyPart2.map((b) => b.durationSec),
    };
  }

  return {
    introSec: introSceneSec(narration.verse.durationSec),
    storyPart1: alignBeatDurations(
      narration.storyPart1.map((clip) => voicedSceneSec(clip.durationSec)),
      episode.storyPart1,
    ),
    midStoryCue: voicedSceneSec(narration.midStoryCue.durationSec),
    storyPart2: alignBeatDurations(
      narration.storyPart2.map((clip) => voicedSceneSec(clip.durationSec)),
      episode.storyPart2,
    ),
  };
};
