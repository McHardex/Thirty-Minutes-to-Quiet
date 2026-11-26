import React from "react";
import { VO_VOLUME } from "../constants/timeline";
import { voEdgeGain } from "../utils/audioEnvelope";
import { SafeAudio } from "./SafeAudio";

type NarrationCueProps = {
  name: string;
  /** Path relative to public/. */
  srcPath: string;
  /** Frames after the scene mounts. Keeps speech off the picture cut. */
  from: number;
  /** Spoken length in frames. The short edge fade lives inside this window. */
  durationInFrames: number;
};

/**
 * Kokoro line with a short fade at each edge so the wav does not click,
 * and a delayed `from` so the line does not start on a scene cut.
 */
export const NarrationCue: React.FC<NarrationCueProps> = ({
  name,
  srcPath,
  from,
  durationInFrames,
}) => {
  if (durationInFrames <= 1) {
    return null;
  }

  return (
    <SafeAudio
      name={name}
      srcPath={srcPath}
      available
      from={from}
      durationInFrames={durationInFrames}
      loopVolumeCurveBehavior="extend"
      volume={(localFrame) =>
        voEdgeGain(localFrame, durationInFrames) * VO_VOLUME
      }
    />
  );
};
