import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import {
  EpisodeThumbnail,
  type EpisodeThumbnailProps,
} from "./components/EpisodeThumbnail";
import {
  TrailerThumbnail,
  type TrailerThumbnailProps,
} from "./components/TrailerThumbnail";
import {
  TrailerCoverVertical,
  type TrailerCoverVerticalProps,
} from "./components/TrailerCoverVertical";
import {
  ChannelTrailer,
  channelTrailerDefaultProps,
  type ChannelTrailerProps,
} from "./compositions/ChannelTrailer";
import {
  PARENT_SHORT_FRAMES,
  ParentRoutineShort,
  type ParentRoutineShortProps,
} from "./compositions/ParentRoutineShort";
import {
  CHANNEL_TRAILER_FRAMES,
  CHANNEL_TRAILER_HEIGHT,
  CHANNEL_TRAILER_WIDTH,
} from "./timeline/channelTrailer";
import {
  THUMBNAIL_HEIGHT,
  THUMBNAIL_WIDTH,
} from "./constants/thumbnail";
import {
  CROSSFADE_FRAMES,
  FPS,
  HEIGHT,
  LULLABY_FINAL_DIM_SEC,
  PRAYER_DURATION_SEC,
  PRAYER_TRACK_DURATION_SEC,
  TOTAL_DURATION_SEC,
  WIDTH,
} from "./constants/timeline";
import { getEpisodeModuleBySlug } from "./episodes";
import {
  QuietHalfHour,
  type AudioAvailability,
  type QuietHalfHourProps,
} from "./QuietHalfHour";
import { SHORTS_HEIGHT, SHORTS_WIDTH } from "./timeline/shortsMeta";
import {
  MASTER_AUDIO_PATHS,
  getQuietHalfHourDurationInFrames,
  INTERLUDE_BED_PATHS,
  resolveLullabyDurationInFrames,
  resolveSleepLullabyPath,
  type EpisodeConfig,
  type InterludeBedId,
} from "./types/episode";
import type {
  NarrationAvailability,
  NarrationDurations,
} from "./types/narration";
import { fetchNarrationDurations } from "./utils/fetchNarrationDurations";
import { fetchWordCaptions } from "./utils/fetchWordCaptions";
import { publicMediaExists } from "./utils/mediaExists";
import { resolveSceneDurations } from "./utils/narrationTiming";

/**
 * Remotion Studio can only save defaultProps when each <Composition> has a
 * JSX string-literal `id` and an inline object-literal `defaultProps` whose
 * values are statically extractable (JSON literals / staticFile / Date).
 * Episode modules stay the source of truth — calculateMetadata replaces the
 * stub episode + audio from the slug before render.
 *
 * @see https://www.remotion.dev/docs/troubleshooting/cannot-save-default-props
 */
const resolveEpisodeOrThrow = (slug: string): EpisodeConfig => {
  const mod = getEpisodeModuleBySlug(slug);
  if (!mod) {
    throw new Error(`Unknown episode slug: ${slug}`);
  }
  return mod.episode;
};

const resolveNarrationAvailability = (
  slug: string,
  episode: EpisodeConfig,
  narrationFiles: {
    verse?: string;
    storyPart1: string[];
    midStoryCue?: string;
    storyPart2: string[];
  } | null,
): NarrationAvailability => {
  const pathFor = (file: string | undefined) =>
    file ? `episodes/${slug}/audio/${file}` : "";

  return {
    verse: Boolean(
      narrationFiles?.verse && publicMediaExists(pathFor(narrationFiles.verse)),
    ),
    storyPart1: episode.storyPart1.map((_, i) => {
      const file = narrationFiles?.storyPart1[i];
      return Boolean(file && publicMediaExists(pathFor(file)));
    }),
    midStoryCue: Boolean(
      narrationFiles?.midStoryCue &&
        publicMediaExists(pathFor(narrationFiles.midStoryCue)),
    ),
    storyPart2: episode.storyPart2.map((_, i) => {
      const file = narrationFiles?.storyPart2[i];
      return Boolean(file && publicMediaExists(pathFor(file)));
    }),
  };
};

const resolveAudioAvailability = (
  slug: string,
  episode: EpisodeConfig,
  narration: NarrationDurations | null,
): AudioAvailability => {
  const lullabyPath = resolveSleepLullabyPath(episode);
  const files: Record<string, boolean> = {};
  for (const track of episode.sleepLullaby?.sequence ?? []) {
    files[track.audioPath] = publicMediaExists(track.audioPath);
  }
  const sequenceReady = (episode.sleepLullaby?.sequence ?? []).some(
    (track) => files[track.audioPath],
  );
  const narrationFiles = narration
    ? {
        verse: narration.verse.file,
        storyPart1: narration.storyPart1.map((c) => c.file),
        midStoryCue: narration.midStoryCue.file,
        storyPart2: narration.storyPart2.map((c) => c.file),
      }
    : null;

  const interludeBeds = (
    Object.keys(INTERLUDE_BED_PATHS) as InterludeBedId[]
  ).reduce(
    (acc, bed) => {
      acc[bed] = publicMediaExists(INTERLUDE_BED_PATHS[bed]);
      return acc;
    },
    {} as Record<InterludeBedId, boolean>,
  );

  return {
    intro: publicMediaExists("assets/master/intro.mp3"),
    prayer: publicMediaExists("assets/master/prayer.mp3"),
    lullaby: sequenceReady || publicMediaExists(lullabyPath),
    files,
    midStory: publicMediaExists(episode.midStoryCue.audioPath),
    interludeBeds,
    narration: resolveNarrationAvailability(slug, episode, narrationFiles),
  };
};

const resolveTemplateDuration = (
  episode: EpisodeConfig,
  timing: ReturnType<typeof resolveSceneDurations>,
) => {
  if (PRAYER_DURATION_SEC < PRAYER_TRACK_DURATION_SEC) {
    throw new Error(
      `Prayer section is ${PRAYER_DURATION_SEC}s but prayer audio is ${PRAYER_TRACK_DURATION_SEC}s. The prayer vocal would be cut.`,
    );
  }
  const lullabyFrames = resolveLullabyDurationInFrames(episode, {
    fps: FPS,
    introSec: timing.introSec,
    prayerSec: PRAYER_DURATION_SEC,
    crossfadeFrames: CROSSFADE_FRAMES,
    totalDurationSec: TOTAL_DURATION_SEC,
    minLullabySec: LULLABY_FINAL_DIM_SEC,
    storyPart1Sec: timing.storyPart1,
    midStoryCueSec: timing.midStoryCue,
    storyPart2Sec: timing.storyPart2,
  });
  // Template is always exactly TOTAL_DURATION_SEC; lullaby fill guarantees it.
  const durationInFrames = getQuietHalfHourDurationInFrames(episode, {
    fps: FPS,
    introSec: timing.introSec,
    prayerSec: PRAYER_DURATION_SEC,
    lullabyFrames,
    crossfadeFrames: CROSSFADE_FRAMES,
    storyPart1Sec: timing.storyPart1,
    midStoryCueSec: timing.midStoryCue,
    storyPart2Sec: timing.storyPart2,
  });
  const expected = Math.round(TOTAL_DURATION_SEC * FPS);
  if (durationInFrames !== expected) {
    throw new Error(
      `Template duration mismatch: expected ${expected}, got ${durationInFrames} (lullabyFrames=${lullabyFrames}).`,
    );
  }
  return { lullabyFrames, durationInFrames };
};

const calculateMetadata: CalculateMetadataFunction<QuietHalfHourProps> = async ({
  props,
}) => {
  const episode = resolveEpisodeOrThrow(props.slug);
  const [narration, wordCaptions] = await Promise.all([
    fetchNarrationDurations(props.slug),
    fetchWordCaptions(props.slug),
  ]);
  const timing = resolveSceneDurations(episode, narration);
  const { durationInFrames } = resolveTemplateDuration(episode, timing);

  return {
    durationInFrames,
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    props: {
      ...props,
      episode,
      narration,
      wordCaptions,
      audio: resolveAudioAvailability(props.slug, episode, narration),
    },
  };
};

const compositionDurationInFrames = (slug: string): number => {
  const episode = resolveEpisodeOrThrow(slug);
  const timing = resolveSceneDurations(episode, null);
  return resolveTemplateDuration(episode, timing).durationInFrames;
};

const thumbnailCalculateMetadata: CalculateMetadataFunction<
  EpisodeThumbnailProps
> = async ({ props }) => {
  const episode = resolveEpisodeOrThrow(props.slug);
  const storyHook =
    props.storyHook.trim().length > 0 ? props.storyHook : episode.title;
  return {
    durationInFrames: 1,
    fps: FPS,
    width: THUMBNAIL_WIDTH,
    height: THUMBNAIL_HEIGHT,
    props: {
      ...props,
      storyHook,
    },
  };
};

const channelTrailerCalculateMetadata: CalculateMetadataFunction<
  ChannelTrailerProps
> = async ({ props }) => ({
  durationInFrames: CHANNEL_TRAILER_FRAMES,
  fps: FPS,
  width: CHANNEL_TRAILER_WIDTH,
  height: CHANNEL_TRAILER_HEIGHT,
  props: {
    ...props,
    prayerAvailable: publicMediaExists(MASTER_AUDIO_PATHS.prayer),
  },
});

const parentShortCalculateMetadata: CalculateMetadataFunction<
  ParentRoutineShortProps
> = ({ props }) => {
  return {
    durationInFrames: PARENT_SHORT_FRAMES,
    fps: FPS,
    width: SHORTS_WIDTH,
    height: SHORTS_HEIGHT,
    props: {
      ...props,
      musicAvailable: publicMediaExists(MASTER_AUDIO_PATHS.intro),
    },
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="QuietHalfHour-ep-01-peace-be-still"
        component={QuietHalfHour}
        durationInFrames={compositionDurationInFrames("ep-01-peace-be-still")}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          slug: "ep-01-peace-be-still",
          episode: {
            episodeNumber: 1,
            title: "Peace, Be Still",
            lullabyVariation: 1,
            atmosphere: {
              twilight: "episodes/ep01/images/atmosphere-twilight.jpg",
              candlelight: "episodes/ep01/images/atmosphere-candlelight.jpg",
              sleep: "episodes/ep01/images/atmosphere-sleep.jpg",
            },
            verse: {
              reference: "Mark 4:39 (NKJV)",
              text: 'Then He arose and rebuked the wind, and said to the sea, "Peace, be still!" And the wind ceased and there was a great calm.',
            },
            storyPart1: [],
            midStoryCue: {
              bed: "lullaby-2",
              text: "",
              audioPath: "episodes/ep-01-peace-be-still/audio/mid-story-cue.wav",
              imagePath: "episodes/ep01/images/05-disciples-afraid.jpg",
              durationSec: 1,
            },
            storyPart2: [],
            nl: {
              title: "Vrede, wees stil",
              verse: {
                reference: "Marcus 4:39",
                text: "",
              },
              storyPart1: [],
              midStoryCue: "",
              storyPart2: [],
            },
          },
          audio: {
            intro: false,
            prayer: false,
            lullaby: false,
            midStory: false,
            interludeBeds: {
              "lullaby-1": false,
              "lullaby-2": false,
              "lullaby-3": false,
            },
            narration: {
              verse: false,
              storyPart1: [],
              midStoryCue: false,
              storyPart2: [],
            },
          },
          narration: null,
          wordCaptions: null,
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="QuietHalfHour-ep-02-david-and-goliath"
        component={QuietHalfHour}
        durationInFrames={compositionDurationInFrames(
          "ep-02-david-and-goliath",
        )}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          slug: "ep-02-david-and-goliath",
          episode: {
            episodeNumber: 2,
            title: "David and Goliath",
            lullabyVariation: 2,
            atmosphere: {
              twilight: "episodes/ep02/images/atmosphere-twilight.jpg",
              candlelight: "episodes/ep02/images/atmosphere-candlelight.jpg",
              sleep: "episodes/ep02/images/atmosphere-sleep.jpg",
            },
            verse: {
              reference: "1 Samuel 17:47 (NKJV)",
              text: "Then all this assembly shall know that the Lord does not save with sword and spear; for the battle is the Lord's, and He will give you into our hands.",
            },
            storyPart1: [],
            midStoryCue: {
              bed: "lullaby-1",
              text: "",
              audioPath:
                "episodes/ep-02-david-and-goliath/audio/mid-story-cue.wav",
              imagePath: "episodes/ep02/images/atmosphere-candlelight.jpg",
              durationSec: 1,
            },
            storyPart2: [],
            nl: {
              title: "David en Goliath",
              verse: {
                reference: "1 Samuel 17:47",
                text: "",
              },
              storyPart1: [],
              midStoryCue: "",
              storyPart2: [],
            },
          },
          audio: {
            intro: false,
            prayer: false,
            lullaby: false,
            midStory: false,
            interludeBeds: {
              "lullaby-1": false,
              "lullaby-2": false,
              "lullaby-3": false,
            },
            narration: {
              verse: false,
              storyPart1: [],
              midStoryCue: false,
              storyPart2: [],
            },
          },
          narration: null,
          wordCaptions: null,
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="QuietHalfHour-ep-03-jonah-and-the-big-fish"
        component={QuietHalfHour}
        durationInFrames={compositionDurationInFrames(
          "ep-03-jonah-and-the-big-fish",
        )}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          slug: "ep-03-jonah-and-the-big-fish",
          episode: {
            episodeNumber: 3,
            title: "Jonah and the Big Fish",
            lullabyVariation: 3,
            atmosphere: {
              twilight: "episodes/ep03/images/atmosphere-twilight.jpg",
              candlelight: "episodes/ep03/images/atmosphere-candlelight.jpg",
              sleep: "episodes/ep03/images/atmosphere-sleep.jpg",
            },
            verse: {
              reference: "Jonah 2:9 (NKJV)",
              text: "But I will sacrifice to You With the voice of thanksgiving; I will pay what I have vowed. Salvation is of the Lord.",
            },
            storyPart1: [],
            midStoryCue: {
              bed: "lullaby-2",
              text: "",
              audioPath:
                "episodes/ep-03-jonah-and-the-big-fish/audio/mid-story-cue.wav",
              imagePath: "episodes/ep03/images/atmosphere-candlelight.jpg",
              durationSec: 1,
            },
            storyPart2: [],
            nl: {
              title: "Jona en de grote vis",
              verse: {
                reference: "Jona 2:9",
                text: "",
              },
              storyPart1: [],
              midStoryCue: "",
              storyPart2: [],
            },
          },
          audio: {
            intro: false,
            prayer: false,
            lullaby: false,
            midStory: false,
            interludeBeds: {
              "lullaby-1": false,
              "lullaby-2": false,
              "lullaby-3": false,
            },
            narration: {
              verse: false,
              storyPart1: [],
              midStoryCue: false,
              storyPart2: [],
            },
          },
          narration: null,
          wordCaptions: null,
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="QuietHalfHour-ep-04-noah-and-the-big-boat"
        component={QuietHalfHour}
        durationInFrames={compositionDurationInFrames(
          "ep-04-noah-and-the-big-boat",
        )}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          slug: "ep-04-noah-and-the-big-boat",
          episode: {
            episodeNumber: 4,
            title: "Noah and the Big Boat",
            alsoSearchedAs: "Noah's Ark",
            lullabyVariation: 1,
            atmosphere: {
              twilight: "episodes/ep04/images/atmosphere-twilight.jpg",
              candlelight: "episodes/ep04/images/atmosphere-candlelight.jpg",
              sleep: "episodes/ep04/images/atmosphere-sleep.jpg",
            },
            verse: {
              reference: "Genesis 9:13 (NKJV)",
              text: "I set My rainbow in the cloud, and it shall be for the sign of the covenant between Me and the earth.",
            },
            storyPart1: [],
            midStoryCue: {
              bed: "lullaby-2",
              text: "",
              audioPath:
                "episodes/ep-04-noah-and-the-big-boat/audio/mid-story-cue.wav",
              imagePath: "episodes/ep04/images/atmosphere-candlelight.jpg",
              durationSec: 1,
            },
            storyPart2: [],
            nl: {
              title: "Noach en de grote boot",
              verse: {
                reference: "Genesis 9:13",
                text: "",
              },
              storyPart1: [],
              midStoryCue: "",
              storyPart2: [],
            },
          },
          audio: {
            intro: false,
            prayer: false,
            lullaby: false,
            midStory: false,
            interludeBeds: {
              "lullaby-1": false,
              "lullaby-2": false,
              "lullaby-3": false,
            },
            narration: {
              verse: false,
              storyPart1: [],
              midStoryCue: false,
              storyPart2: [],
            },
          },
          narration: null,
          wordCaptions: null,
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="QuietHalfHour-ep-05-baby-jesus-and-the-three-gifts"
        component={QuietHalfHour}
        durationInFrames={compositionDurationInFrames(
          "ep-05-baby-jesus-and-the-three-gifts",
        )}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          slug: "ep-05-baby-jesus-and-the-three-gifts",
          episode: {
            episodeNumber: 5,
            title: "Baby Jesus and the Three Gifts",
            alsoSearchedAs: "Christmas, the Nativity",
            lullabyVariation: 2,
            atmosphere: {
              twilight: "episodes/ep05/images/atmosphere-twilight.jpg",
              candlelight: "episodes/ep05/images/atmosphere-candlelight.jpg",
              sleep: "episodes/ep05/images/atmosphere-sleep.jpg",
            },
            verse: {
              reference: "Luke 2:7 (NKJV)",
              text: "And she brought forth her firstborn Son, and wrapped Him in swaddling cloths, and laid Him in a manger, because there was no room for them in the inn.",
            },
            storyPart1: [],
            midStoryCue: {
              bed: "lullaby-1",
              text: "",
              audioPath:
                "episodes/ep-05-baby-jesus-and-the-three-gifts/audio/mid-story-cue.wav",
              imagePath: "episodes/ep05/images/atmosphere-candlelight.jpg",
              durationSec: 0,
            },
            storyPart2: [],
            nl: {
              title: "Baby Jezus en de drie geschenken",
              verse: { reference: "Lukas 2:7", text: "" },
              storyPart1: [],
              midStoryCue: "",
              storyPart2: [],
            },
          },
          audio: {
            intro: false,
            prayer: false,
            lullaby: false,
            midStory: false,
            interludeBeds: {
              "lullaby-1": false,
              "lullaby-2": false,
              "lullaby-3": false,
            },
            narration: {
              verse: false,
              storyPart1: [],
              midStoryCue: false,
              storyPart2: [],
            },
          },
          narration: null,
          wordCaptions: null,
        }}
        calculateMetadata={calculateMetadata}
      />
      {/*
        Daniel-bold brand thumb — still only (1 frame).
        Art must already live under public/episodes/<slug>/thumbnail-art.*
        (ask user for direction before generating new art).
      */}
      <Composition
        id="Thumbnail-ep-01-peace-be-still"
        component={EpisodeThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={THUMBNAIL_WIDTH}
        height={THUMBNAIL_HEIGHT}
        defaultProps={{
          slug: "ep-01-peace-be-still",
          artPath: "episodes/ep-01-peace-be-still/thumbnail-art.png",
          storyHook: "Peace, Be Still",
        }}
        calculateMetadata={thumbnailCalculateMetadata}
      />
      <Composition
        id="Thumbnail-ep-02-david-and-goliath"
        component={EpisodeThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={THUMBNAIL_WIDTH}
        height={THUMBNAIL_HEIGHT}
        defaultProps={{
          slug: "ep-02-david-and-goliath",
          artPath: "episodes/ep-02-david-and-goliath/thumbnail-art.png",
          storyHook: "David and Goliath",
        }}
        calculateMetadata={thumbnailCalculateMetadata}
      />
      <Composition
        id="Thumbnail-ep-03-jonah-and-the-big-fish"
        component={EpisodeThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={THUMBNAIL_WIDTH}
        height={THUMBNAIL_HEIGHT}
        defaultProps={{
          slug: "ep-03-jonah-and-the-big-fish",
          artPath: "episodes/ep-03-jonah-and-the-big-fish/thumbnail-art.png",
          storyHook: "Jonah and the Big Fish",
        }}
        calculateMetadata={thumbnailCalculateMetadata}
      />
      <Composition
        id="Thumbnail-ep-04-noah-and-the-big-boat"
        component={EpisodeThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={THUMBNAIL_WIDTH}
        height={THUMBNAIL_HEIGHT}
        defaultProps={{
          slug: "ep-04-noah-and-the-big-boat",
          artPath: "episodes/ep-04-noah-and-the-big-boat/thumbnail-art.png",
          storyHook: "Noah and the Big Boat",
        }}
        calculateMetadata={thumbnailCalculateMetadata}
      />
      <Composition
        id="Thumbnail-ep-05-baby-jesus-and-the-three-gifts"
        component={EpisodeThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={THUMBNAIL_WIDTH}
        height={THUMBNAIL_HEIGHT}
        defaultProps={{
          slug: "ep-05-baby-jesus-and-the-three-gifts",
          artPath: "episodes/ep-05-baby-jesus-and-the-three-gifts/thumbnail-art.png",
          storyHook: "Baby Jesus and the Three Gifts",
        }}
        calculateMetadata={thumbnailCalculateMetadata}
      />
      {/*
        Parent Short only (9:16). Kids story-short and Version A story-first are dropped.
        Render: npm run shorts:render -- <slug>
      */}
      <Composition
        id="ChannelTrailer"
        component={ChannelTrailer}
        durationInFrames={CHANNEL_TRAILER_FRAMES}
        fps={FPS}
        width={CHANNEL_TRAILER_WIDTH}
        height={CHANNEL_TRAILER_HEIGHT}
        defaultProps={channelTrailerDefaultProps()}
        calculateMetadata={channelTrailerCalculateMetadata}
      />
      <Composition
        id="TrailerThumbnail"
        component={TrailerThumbnail}
        durationInFrames={1}
        fps={FPS}
        width={THUMBNAIL_WIDTH}
        height={THUMBNAIL_HEIGHT}
        defaultProps={{
          titleLine1: "A Quiet Half-Hour",
          titleLine2: "Tonight",
        } satisfies TrailerThumbnailProps}
      />
      <Composition
        id="TrailerCoverVertical"
        component={TrailerCoverVertical}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          titleLine1: "A Quiet Half-Hour",
          titleLine2: "Tonight",
        } satisfies TrailerCoverVerticalProps}
      />
      <Composition
        id="ParentShort-ep-01-peace-be-still"
        component={ParentRoutineShort}
        durationInFrames={PARENT_SHORT_FRAMES}
        fps={FPS}
        width={SHORTS_WIDTH}
        height={SHORTS_HEIGHT}
        defaultProps={{
          storyTitle: "Jesus Calms the Storm",
          imagePath: "episodes/ep01/images/atmosphere-twilight.jpg",
          musicAvailable: false,
        }}
        calculateMetadata={parentShortCalculateMetadata}
      />
      <Composition
        id="ParentShort-ep-02-david-and-goliath"
        component={ParentRoutineShort}
        durationInFrames={PARENT_SHORT_FRAMES}
        fps={FPS}
        width={SHORTS_WIDTH}
        height={SHORTS_HEIGHT}
        defaultProps={{
          storyTitle: "David and Goliath",
          imagePath: "episodes/ep02/images/atmosphere-twilight.jpg",
          musicAvailable: false,
        }}
        calculateMetadata={parentShortCalculateMetadata}
      />
      <Composition
        id="ParentShort-ep-03-jonah-and-the-big-fish"
        component={ParentRoutineShort}
        durationInFrames={PARENT_SHORT_FRAMES}
        fps={FPS}
        width={SHORTS_WIDTH}
        height={SHORTS_HEIGHT}
        defaultProps={{
          storyTitle: "Jonah and the Big Fish",
          imagePath: "episodes/ep03/images/atmosphere-twilight.jpg",
          musicAvailable: false,
        }}
        calculateMetadata={parentShortCalculateMetadata}
      />
      <Composition
        id="ParentShort-ep-04-noah-and-the-big-boat"
        component={ParentRoutineShort}
        durationInFrames={PARENT_SHORT_FRAMES}
        fps={FPS}
        width={SHORTS_WIDTH}
        height={SHORTS_HEIGHT}
        defaultProps={{
          storyTitle: "Noah's Ark",
          imagePath: "episodes/ep04/images/atmosphere-twilight.jpg",
          musicAvailable: false,
        }}
        calculateMetadata={parentShortCalculateMetadata}
      />
      <Composition
        id="ParentShort-ep-05-baby-jesus-and-the-three-gifts"
        component={ParentRoutineShort}
        durationInFrames={PARENT_SHORT_FRAMES}
        fps={FPS}
        width={SHORTS_WIDTH}
        height={SHORTS_HEIGHT}
        defaultProps={{
          storyTitle: "The Birth of Jesus",
          imagePath: "episodes/ep05/images/atmosphere-twilight.jpg",
          musicAvailable: false,
        }}
        calculateMetadata={parentShortCalculateMetadata}
      />
    </>
  );
};
