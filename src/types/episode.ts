export type StoryBeat = {
  text: string;
  imagePath: string;
  durationSec: number;
};

export type MidStoryCue = {
  audioPath: string;
  imagePath: string;
  durationSec: number;
};

export type Verse = {
  reference: string;
  text: string;
};

export type LullabyVariation = 1 | 2 | 3;

export type EpisodeConfig = {
  episodeNumber: number;
  title: string;
  lullabyVariation: LullabyVariation;
  verse: Verse;
  storyPart1: StoryBeat[];
  midStoryCue: MidStoryCue;
  storyPart2: StoryBeat[];
};

/** public/ relative paths for locked master audio. */
export const MASTER_AUDIO_PATHS = {
  intro: "assets/master/intro.mp3",
  prayer: "assets/master/prayer.mp3",
  lullaby: (variation: LullabyVariation): string =>
    `assets/master/lullaby-${variation}.mp3`,
} as const;

export const getStoryContentDurationSec = (episode: EpisodeConfig): number => {
  const part1 = episode.storyPart1.reduce(
    (sum, beat) => sum + beat.durationSec,
    0,
  );
  const part2 = episode.storyPart2.reduce(
    (sum, beat) => sum + beat.durationSec,
    0,
  );
  return part1 + episode.midStoryCue.durationSec + part2;
};

/** @deprecated Prefer getStoryContentDurationSec — story beats only. */
export const getEpisodeDurationSec = getStoryContentDurationSec;

/**
 * Count of TransitionSeries sequences in NightDevotional for a given episode.
 * intro + storyPart1 beats + midStory + storyPart2 beats + prayer + lullaby
 */
export const getNightDevotionalSequenceCount = (
  episode: EpisodeConfig,
): number => {
  return (
    1 +
    episode.storyPart1.length +
    1 +
    episode.storyPart2.length +
    1 +
    1
  );
};

/**
 * Total composition frames = sum(sequence frames) − (sequences − 1) × crossfade.
 * Fixed blocks: intro 90s, prayer 60s, lullaby 30 min; story from episode.json.
 */
export const getNightDevotionalDurationInFrames = (
  episode: EpisodeConfig,
  options: {
    fps: number;
    introSec: number;
    prayerSec: number;
    lullabySec: number;
    crossfadeFrames: number;
  },
): number => {
  const {
    fps,
    introSec,
    prayerSec,
    lullabySec,
    crossfadeFrames,
  } = options;

  const sequenceFrames =
    Math.round(introSec * fps) +
    episode.storyPart1.reduce(
      (sum, beat) => sum + Math.round(beat.durationSec * fps),
      0,
    ) +
    Math.round(episode.midStoryCue.durationSec * fps) +
    episode.storyPart2.reduce(
      (sum, beat) => sum + Math.round(beat.durationSec * fps),
      0,
    ) +
    Math.round(prayerSec * fps) +
    Math.round(lullabySec * fps);

  const transitionCount = getNightDevotionalSequenceCount(episode) - 1;

  return Math.max(1, sequenceFrames - transitionCount * crossfadeFrames);
};
