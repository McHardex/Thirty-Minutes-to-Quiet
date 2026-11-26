import React from "react";
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";

type SafeAudioProps = {
  /** Path relative to public/, e.g. assets/master/intro.mp3 */
  srcPath: string;
  available: boolean;
  volume?: number | ((frame: number) => number);
  loop?: boolean;
  name?: string;
  durationInFrames?: number;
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
    />
  );
};
