import React from "react";
import { Audio } from "@remotion/media";
import { staticFile, type LoopVolumeCurveBehavior, type VolumeProp } from "remotion";

type SafeAudioProps = {
  /** Path relative to public/, e.g. assets/master/intro.mp3 */
  srcPath: string;
  available: boolean;
  volume?: VolumeProp;
  loop?: boolean;
  name?: string;
  durationInFrames?: number;
  /** Delay start relative to parent sequence (frames). */
  from?: number;
  /** Skip this many frames from the start of the media. */
  trimBefore?: number;
  loopVolumeCurveBehavior?: LoopVolumeCurveBehavior;
};

/**
 * Plays audio via staticFile only when `available` is true
 * (resolved in calculateMetadata with fs.existsSync).
 */
export const SafeAudio: React.FC<SafeAudioProps> = ({
  srcPath,
  available,
  volume,
  loop,
  name,
  durationInFrames,
  from,
  trimBefore,
  loopVolumeCurveBehavior,
}) => {
  if (!available) {
    return null;
  }

  return (
    <Audio
      name={name}
      src={staticFile(srcPath)}
      volume={volume}
      loop={loop}
      durationInFrames={durationInFrames}
      from={from}
      trimBefore={trimBefore}
      loopVolumeCurveBehavior={loopVolumeCurveBehavior}
    />
  );
};
