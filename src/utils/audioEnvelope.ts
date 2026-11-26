import { interpolate } from "remotion";
import {
  CROSSFADE_FRAMES,
  MUSIC_DUCKED,
  MUSIC_FULL,
  VO_DUCK_RAMP_FRAMES,
} from "../constants/timeline";

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/**
 * Fade gain at scene edges so TransitionSeries overlaps become calm crossfades
 * instead of additive volume bumps or hard cuts.
 */
export const sceneEdgeGain = (
  frame: number,
  durationInFrames: number,
  fadeFrames: number = CROSSFADE_FRAMES,
): number => {
  if (durationInFrames <= 1) {
    return 1;
  }
  const fade = Math.max(
    1,
    Math.min(fadeFrames, Math.floor((durationInFrames - 1) / 2)),
  );
  return interpolate(
    frame,
    [0, fade, Math.max(fade, durationInFrames - 1 - fade), durationInFrames - 1],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
};

/**
 * Soft duck under spoken VO: ramp into ducked level, hold while VO plays,
 * then gently rise in the breathing gap before the scene-edge fade-out.
 */
export const voDuckGain = (
  frame: number,
  options: {
    /** Last frame where VO is considered active (exclusive of breathing gap). */
    voActiveThroughFrame: number;
    ducked?: number;
    full?: number;
    rampFrames?: number;
  },
): number => {
  const ducked = options.ducked ?? MUSIC_DUCKED;
  const full = options.full ?? MUSIC_FULL;
  const ramp = Math.max(1, options.rampFrames ?? VO_DUCK_RAMP_FRAMES);
  const voEnd = Math.max(0, options.voActiveThroughFrame);

  if (frame <= voEnd) {
    // Soft approach into duck at the start of the scene / VO.
    const t = clamp01(frame / ramp);
    return full + (ducked - full) * t;
  }

  // Soft unduck after VO ends (breathing gap).
  const unduckT = clamp01((frame - voEnd) / ramp);
  return ducked + (full - ducked) * unduckT;
};

/** Multiply independent linear gains (edge × duck × peak). */
export const combineGains = (...gains: number[]): number =>
  gains.reduce((acc, g) => acc * g, 1);

/**
 * Music volume for a scene that may include Kokoro narration.
 * Always applies section edge fades; ducks softly while VO is active.
 */
export const bedVolumeForScene = (
  frame: number,
  durationInFrames: number,
  options: {
    narrationActive: boolean;
    /** VO length in frames; when null/0 and narrationActive, duck whole scene. */
    voDurationFrames?: number | null;
    peakWhenFull: number;
    peakWhenDucked?: number;
    edgeFadeFrames?: number;
    duckRampFrames?: number;
  },
): number => {
  const edge = sceneEdgeGain(
    frame,
    durationInFrames,
    options.edgeFadeFrames ?? CROSSFADE_FRAMES,
  );

  if (!options.narrationActive) {
    return combineGains(edge, options.peakWhenFull);
  }

  const voThrough =
    options.voDurationFrames != null && options.voDurationFrames > 0
      ? Math.min(durationInFrames - 1, options.voDurationFrames)
      : durationInFrames - 1;

  const duckedPeak = options.peakWhenDucked ?? MUSIC_DUCKED;
  const duck = voDuckGain(frame, {
    voActiveThroughFrame: voThrough,
    ducked: duckedPeak,
    full: options.peakWhenFull,
    rampFrames: options.duckRampFrames,
  });

  // duck already encodes absolute level (full↔ducked); only multiply edge.
  return combineGains(edge, duck);
};

/**
 * Complementary crossfade pair for overlapping loop segments.
 * During [0, fadeFrames) of the overlap: outgoing fades 1→0, incoming 0→1.
 */
export const loopSegmentGain = (
  localFrame: number,
  segmentDurationFrames: number,
  fadeFrames: number,
  options: { fadeIn: boolean; fadeOut: boolean },
): number => {
  if (segmentDurationFrames <= 1) {
    return 1;
  }
  const fade = Math.max(
    1,
    Math.min(fadeFrames, Math.floor((segmentDurationFrames - 1) / 2)),
  );

  let gain = 1;
  if (options.fadeIn) {
    gain *= interpolate(localFrame, [0, fade], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (options.fadeOut) {
    gain *= interpolate(
      localFrame,
      [segmentDurationFrames - 1 - fade, segmentDurationFrames - 1],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  }
  return gain;
};
