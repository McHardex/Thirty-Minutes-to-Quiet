import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import {
  CROSSFADE_FRAMES,
  FPS,
  HEIGHT,
  LULLABY_DURATION_SEC,
  PRAYER_DURATION_SEC,
  WIDTH,
} from "./constants/timeline";
import { EPISODE_MODULES } from "./episodes";
import {
  NightDevotional,
  type AudioAvailability,
  type NightDevotionalProps,
} from "./NightDevotional";
import {
  episodeCompositionId,
  getNightDevotionalDurationInFrames,
  type EpisodeConfig,
} from "./types/episode";
import type { NarrationAvailability } from "./types/narration";
import { loadNarrationDurations } from "./utils/loadNarrationDurations";
import { publicMediaExists } from "./utils/mediaExists";
import { resolveSceneDurations } from "./utils/narrationTiming";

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
  narration: ReturnType<typeof loadNarrationDurations>,
): AudioAvailability => {
  const lullabyPath = `assets/master/lullaby-${episode.lullabyVariation}.mp3`;
  const narrationFiles = narration
    ? {
        verse: narration.verse.file,
        storyPart1: narration.storyPart1.map((c) => c.file),
        midStoryCue: narration.midStoryCue.file,
        storyPart2: narration.storyPart2.map((c) => c.file),
      }
    : null;

  return {
    intro: publicMediaExists("assets/master/intro.mp3"),
    prayer: publicMediaExists("assets/master/prayer.mp3"),
    lullaby: publicMediaExists(lullabyPath),
    midStory: publicMediaExists(episode.midStoryCue.audioPath),
    narration: resolveNarrationAvailability(slug, episode, narrationFiles),
  };
};

const calculateMetadata: CalculateMetadataFunction<NightDevotionalProps> = ({
  props,
}) => {
  const narration = loadNarrationDurations(props.slug);
  const timing = resolveSceneDurations(props.episode, narration);
  const durationInFrames = getNightDevotionalDurationInFrames(props.episode, {
    fps: FPS,
    introSec: timing.introSec,
    prayerSec: PRAYER_DURATION_SEC,
    lullabySec: LULLABY_DURATION_SEC,
    crossfadeFrames: CROSSFADE_FRAMES,
    storyPart1Sec: timing.storyPart1,
    midStoryCueSec: timing.midStoryCue,
    storyPart2Sec: timing.storyPart2,
  });

  return {
    durationInFrames,
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    props: {
      ...props,
      narration,
      audio: resolveAudioAvailability(props.slug, props.episode, narration),
    },
  };
};

const emptyAudio = (episode: EpisodeConfig): AudioAvailability => ({
  intro: false,
  prayer: false,
  lullaby: false,
  midStory: false,
  narration: {
    verse: false,
    storyPart1: episode.storyPart1.map(() => false),
    midStoryCue: false,
    storyPart2: episode.storyPart2.map(() => false),
  },
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {EPISODE_MODULES.map((mod) => {
        const narration = loadNarrationDurations(mod.slug);
        const timing = resolveSceneDurations(mod.episode, narration);
        const durationInFrames = getNightDevotionalDurationInFrames(
          mod.episode,
          {
            fps: FPS,
            introSec: timing.introSec,
            prayerSec: PRAYER_DURATION_SEC,
            lullabySec: LULLABY_DURATION_SEC,
            crossfadeFrames: CROSSFADE_FRAMES,
            storyPart1Sec: timing.storyPart1,
            midStoryCueSec: timing.midStoryCue,
            storyPart2Sec: timing.storyPart2,
          },
        );

        return (
          <Composition
            key={mod.slug}
            id={episodeCompositionId(mod.slug)}
            component={NightDevotional}
            durationInFrames={durationInFrames}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
            defaultProps={{
              slug: mod.slug,
              episode: mod.episode,
              audio: emptyAudio(mod.episode),
              narration: null,
            }}
            calculateMetadata={calculateMetadata}
          />
        );
      })}
    </>
  );
};
