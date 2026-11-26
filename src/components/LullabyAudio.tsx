import React, { useMemo } from "react";
import { interpolate } from "remotion";
import {
  CROSSFADE_FRAMES,
  LULLABY_FINAL_DIM_SEC,
  LULLABY_LOOP_CROSSFADE_SEC,
  LULLABY_TRACK_DURATION_SEC,
  MUSIC_LULLABY,
} from "../constants/timeline";
import { combineGains, loopSegmentGain } from "../utils/audioEnvelope";
import { SafeAudio } from "./SafeAudio";

type LullabyAudioProps = {
  srcPath: string;
  available: boolean;
  /** Full lullaby sequence length in frames (typically 54000 @ 30fps). */
  durationInFrames: number;
  fps: number;
  /** Hymn variation 1–3; selects measured track length for loop math. */
  variation: 1 | 2 | 3;
};

type LoopSegment = {
  key: string;
  from: number;
  durationInFrames: number;
  fadeIn: boolean;
  fadeOut: boolean;
};

/**
 * Crossfade-loops a ~4min lullaby master across the lullaby remainder of the
 * fixed 30min template. Overlapping segments join with a calm ~5s crossfade.
 * Volume: soft section fade-in, steady bed, final 2min dim to silence (with black).
 */
export const LullabyAudio: React.FC<LullabyAudioProps> = ({
  srcPath,
  available,
  durationInFrames,
  fps,
  variation,
}) => {
  const trackFrames = Math.max(
    1,
    Math.round(LULLABY_TRACK_DURATION_SEC[variation] * fps),
  );
  const loopFadeFrames = Math.max(
    1,
    Math.round(LULLABY_LOOP_CROSSFADE_SEC * fps),
  );
  const stride = Math.max(1, trackFrames - loopFadeFrames);

  const finalDimFrames = LULLABY_FINAL_DIM_SEC * fps;
  const finalDimStart = Math.max(0, durationInFrames - finalDimFrames);

  const segments = useMemo((): LoopSegment[] => {
    const out: LoopSegment[] = [];
    let from = 0;
    let index = 0;
    while (from < durationInFrames) {
      const remaining = durationInFrames - from;
      const segDur = Math.min(trackFrames, remaining);
      const hasNext =
        from + stride < durationInFrames && segDur > loopFadeFrames;
      out.push({
        key: `lullaby-loop-${index}`,
        from,
        durationInFrames: segDur,
        fadeIn: index > 0,
        // Only crossfade-out when another segment overlaps; final dim handles the end.
        fadeOut: hasNext,
      });
      if (!hasNext) {
        break;
      }
      from += stride;
      index += 1;
      if (index > 64) {
        break;
      }
    }
    return out;
  }, [durationInFrames, loopFadeFrames, stride, trackFrames]);

  if (!available) {
    return null;
  }

  return (
    <>
      {segments.map((seg) => (
        <SafeAudio
          key={seg.key}
          name={seg.key}
          srcPath={srcPath}
          available
          from={seg.from}
          durationInFrames={seg.durationInFrames}
          loopVolumeCurveBehavior="extend"
          volume={(localFrame) => {
            // localFrame is 0 at this segment's start (`from`).
            const absoluteFrame = seg.from + localFrame;
            const segmentGain = loopSegmentGain(
              localFrame,
              seg.durationInFrames,
              loopFadeFrames,
              { fadeIn: seg.fadeIn, fadeOut: seg.fadeOut },
            );
            const enter = interpolate(
              absoluteFrame,
              [0, CROSSFADE_FRAMES],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const finalDim = interpolate(
              absoluteFrame,
              [finalDimStart, durationInFrames - 1],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return combineGains(enter, MUSIC_LULLABY, segmentGain, finalDim);
          }}
        />
      ))}
    </>
  );
};
