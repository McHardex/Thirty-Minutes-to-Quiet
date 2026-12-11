import {
  defaultLullabyVariation,
  interludeBedsForSleep,
  type EpisodeModule,
} from "../types/episode";

type ScaffoldInput = {
  episodeNumber: number;
  slug: string;
  title: string;
  reference: string;
  verse: string;
  hook: string;
  part1: string[];
  part2: string[];
  nlTitle: string;
  youtubeTags?: string[];
};

/**
 * A registered story module without plates or narration yet.
 * Not wired into QuietHalfHour until the stills exist.
 */
export const scaffoldEpisode = (input: ScaffoldInput): EpisodeModule => {
  const lullabyVariation = defaultLullabyVariation(input.episodeNumber);
  const [bedA] = interludeBedsForSleep(lullabyVariation);
  const folder = `episodes/ep${String(input.episodeNumber).padStart(2, "0")}/images`;
  const beat = (text: string, image: string, durationSec: number) => ({
    text,
    imagePath: `${folder}/${image}.jpg`,
    durationSec,
  });
  return {
    slug: input.slug,
    episode: {
      episodeNumber: input.episodeNumber,
      title: input.title,
      alsoSearchedAs: input.hook,
      lullabyVariation,
      youtubeTags: input.youtubeTags,
      atmosphere: {
        twilight: `${folder}/atmosphere-twilight.jpg`,
        candlelight: `${folder}/atmosphere-candlelight.jpg`,
        sleep: `${folder}/atmosphere-sleep.jpg`,
      },
      verse: { reference: input.reference, text: input.verse },
      storyPart1: input.part1.map((text, index) =>
        beat(text, `0${index + 1}-scene`, 14),
      ),
      midStoryCue: {
        bed: bedA,
        text: "Let us rest here a moment. You are safe. The story will go on softly.",
        audioPath: `episodes/${input.slug}/audio/mid-story-cue.wav`,
        imagePath: `${folder}/atmosphere-candlelight.jpg`,
        durationSec: 16,
      },
      storyPart2: input.part2.map((text, index) =>
        beat(text, `0${index + 5}-scene`, 14),
      ),
      nl: {
        title: input.nlTitle,
        verse: { reference: input.reference, text: input.verse },
        storyPart1: input.part1,
        midStoryCue: "Laten we hier even rusten. Je bent veilig.",
        storyPart2: input.part2,
      },
    },
  };
};
