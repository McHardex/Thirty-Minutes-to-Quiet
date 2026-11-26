import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { LULLABY_FINAL_DIM_SEC } from "../constants/timeline";
import { SafeAudio } from "./SafeAudio";

type LullabyAudioProps = {
  srcPath: string;
  available: boolean;
  /** Full lullaby sequence length in frames (typically 54000 @ 30fps). */
  durationInFrames: number;
  fps: number;
};

/**
 * Plays master lullaby across the sleep block; volume 1→0 over the final 2 minutes
 * (synced with black fade). Still loops ~4min full masters until crossfade beds land.
 */
export const LullabyAudio: React.FC<LullabyAudioProps> = ({
  srcPath,
  available,
  durationInFrames,
  fps,
}) => {
  const frame = useCurrentFrame();
  const fadeFrames = LULLABY_FINAL_DIM_SEC * fps; // 3600 @ 30fps
  const fadeStart = Math.max(0, durationInFrames - fadeFrames);

  const volume = interpolate(frame, [fadeStart, durationInFrames - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SafeAudio
      name="Lullaby"
      srcPath={srcPath}
      available={available}
      loop
      volume={volume}
    />
  );
};
