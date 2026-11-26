import type { EpisodeConfig, StoryBeat } from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import { INTRO_DURATION_SEC } from "../constants/timeline";

/** Keep scene lists aligned with the episode when narration is stale or partial. */
const alignBeatDurations = (secs: number[], beats: StoryBeat[]): number[] =>
  beats.map((beat, index) =>
    typeof secs[index] === "number" ? secs[index]! : beat.durationSec,
  );

/**
 * Effective scene durations (seconds) for NightDevotional / captions.
 * When durations.json exists, VO length + breathing gap wins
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
    introSec: Math.max(INTRO_DURATION_SEC, narration.sceneDurationSec.intro),
    storyPart1: alignBeatDurations(
      narration.sceneDurationSec.storyPart1,
      episode.storyPart1,
    ),
    midStoryCue: narration.sceneDurationSec.midStoryCue,
    storyPart2: alignBeatDurations(
      narration.sceneDurationSec.storyPart2,
      episode.storyPart2,
    ),
  };
};
