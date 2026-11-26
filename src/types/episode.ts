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

export const getEpisodeDurationSec = (episode: EpisodeConfig): number => {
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
