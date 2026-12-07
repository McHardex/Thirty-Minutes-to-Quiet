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

/** Silent quiet beats (empty text) use the planned ambience hold, not VO pacing. */
const isSilentBeat = (beat: { text: string; kind?: string }): boolean =>
  !beat.text.trim() && beat.kind === "interlude";

const isSilentMidCue = (text: string): boolean => !text.trim();

/**
 * Effective scene durations (seconds) for QuietHalfHour / captions.
 * When durations.json exists, each spoken scene is lead-in + clip + tail
 * (intro is at least the fixed twilight floor).
 * Silent interludes / mid-cues keep `durationSec` so the room stays quiet.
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
      narration.storyPart1.map((clip, index) => {
        const beat = episode.storyPart1[index]!;
        if (isSilentBeat(beat) || !clip.text.trim()) {
          return beat.durationSec;
        }
        return voicedSceneSec(clip.durationSec);
      }),
      episode.storyPart1,
    ),
    midStoryCue: isSilentMidCue(episode.midStoryCue.text)
      ? episode.midStoryCue.durationSec
      : voicedSceneSec(narration.midStoryCue.durationSec),
    storyPart2: alignBeatDurations(
      narration.storyPart2.map((clip, index) => {
        const beat = episode.storyPart2[index]!;
        if (isSilentBeat(beat) || !clip.text.trim()) {
          return beat.durationSec;
        }
        return voicedSceneSec(clip.durationSec);
      }),
      episode.storyPart2,
    ),
  };
};
