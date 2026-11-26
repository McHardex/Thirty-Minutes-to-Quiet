import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import episode01 from "../episodes/ep01/episode.json";
import {
  CROSSFADE_FRAMES,
  FPS,
  HEIGHT,
  INTRO_DURATION_SEC,
  LULLABY_DURATION_SEC,
  PRAYER_DURATION_SEC,
  WIDTH,
} from "./constants/timeline";
import {
  NightDevotional,
  type NightDevotionalProps,
} from "./NightDevotional";
import {
  getNightDevotionalDurationInFrames,
  type EpisodeConfig,
} from "./types/episode";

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
    props,
  };
};

export const RemotionRoot: React.FC = () => {
  const episode = episode01 as EpisodeConfig;
  const durationInFrames = getNightDevotionalDurationInFrames(episode, {
    fps: FPS,
    introSec: INTRO_DURATION_SEC,
    prayerSec: PRAYER_DURATION_SEC,
    lullabySec: LULLABY_DURATION_SEC,
    crossfadeFrames: CROSSFADE_FRAMES,
  });

  return (
    <>
      <Composition
        id="NightDevotional"
        component={NightDevotional}
        durationInFrames={durationInFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          episode,
          enableAudio: false,
        }}
        calculateMetadata={calculateMetadata}
      />
    </>
  );
};
