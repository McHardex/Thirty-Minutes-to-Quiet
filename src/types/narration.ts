/** One Kokoro clip written under public/episodes/<slug>/audio/. */
export type NarrationClip = {
  id: string;
  /** Filename relative to the episode audio/ folder. */
  file: string;
  text: string;
  speed: number;
  /** Kokoro voice. Always the parent narrator. */
  voice: string;
  durationSec: number;
  durationFrames: number;
};

/**
 * durations.json written by scripts/generate-narration.ts.
 * Scene durations include a 2s breathing gap after each spoken clip
 * (intro / story beats / mid / story2) so Remotion pacing matches VO.
 */
export type NarrationDurations = {
  fps: number;
  /**
   * Bump when the spoken render changes for the same script
   * (lead-in trim, voice). Old takes are regenerated.
   */
  take?: number;
  /** Parent narrator voice for the episode. */
  voice: string;
  breathingGapSec: number;
  breathingGapFrames: number;
  verse: NarrationClip;
  storyPart1: NarrationClip[];
  midStoryCue: NarrationClip;
  storyPart2: NarrationClip[];
  /** Effective Remotion scene lengths (seconds), VO + breathing gap. */
  sceneDurationSec: {
    intro: number;
    storyPart1: number[];
    midStoryCue: number;
    storyPart2: number[];
  };
};

export type NarrationAvailability = {
  verse: boolean;
  storyPart1: boolean[];
  midStoryCue: boolean;
  storyPart2: boolean[];
};

export const narrationAudioPublicPath = (
  slug: string,
  file: string,
): string => `episodes/${slug}/audio/${file}`;

export const narrationDurationsPublicPath = (slug: string): string =>
  `episodes/${slug}/audio/durations.json`;
