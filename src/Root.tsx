import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import {
  CROSSFADE_FRAMES,
  FPS,
  HEIGHT,
  INTRO_DURATION_SEC,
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
import { publicMediaExists } from "./utils/mediaExists";

const resolveAudioAvailability = (
  episode: EpisodeConfig,
): AudioAvailability => {
  const lullabyPath = `assets/master/lullaby-${episode.lullabyVariation}.mp3`;
  return {
    intro: publicMediaExists("assets/master/intro.mp3"),
    prayer: publicMediaExists("assets/master/prayer.mp3"),
    lullaby: publicMediaExists(lullabyPath),
    midStory: publicMediaExists(episode.midStoryCue.audioPath),
  };
};

const calculateMetadata: CalculateMetadataFunction<NightDevotionalProps> = ({
  props,
}) => {
  const durationInFrames = getNightDevotionalDurationInFrames(props.episode, {
    fps: FPS,
    introSec: INTRO_DURATION_SEC,
    prayerSec: PRAYER_DURATION_SEC,
    lullabySec: LULLABY_DURATION_SEC,
    crossfadeFrames: CROSSFADE_FRAMES,
  });

  return {
    durationInFrames,
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    props: {
      ...props,
      audio: resolveAudioAvailability(props.episode),
    },
  };
};

const emptyAudio: AudioAvailability = {
  intro: false,
  prayer: false,
  lullaby: false,
  midStory: false,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {EPISODE_MODULES.map((mod) => {
        const durationInFrames = getNightDevotionalDurationInFrames(
          mod.episode,
          {
            fps: FPS,
            introSec: INTRO_DURATION_SEC,
            prayerSec: PRAYER_DURATION_SEC,
            lullabySec: LULLABY_DURATION_SEC,
            crossfadeFrames: CROSSFADE_FRAMES,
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
              episode: mod.episode,
              audio: emptyAudio,
            }}
            calculateMetadata={calculateMetadata}
          />
        );
      })}
    </>
  );
};
