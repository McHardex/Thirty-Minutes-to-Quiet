import { interpolate } from "remotion";
import {
  MUSIC_DUCKED,
  VO_DUCK_RAMP_FRAMES,
  VO_EDGE_FADE_FRAMES,
} from "../constants/timeline";

const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

/** Equal-power fade in. 0 at t<=0, 1 at t>=1. Sum of squares with the pair is 1. */
export const equalPowerIn = (t: number): number =>
  Math.sin(clamp01(t) * (Math.PI / 2));

/** Equal-power fade out. 1 at t<=0, 0 at t>=1. */
export const equalPowerOut = (t: number): number =>
  Math.cos(clamp01(t) * (Math.PI / 2));

const easeInOut = (t: number): number =>
  (1 - Math.cos(Math.PI * clamp01(t))) / 2;

/**
 * Short speech edge. Reaches silence a couple of frames before the file is
 * cut so the last sample is not a click, without eating a word.
 */
export const voEdgeGain = (
  localFrame: number,
  durationInFrames: number,
  fadeFrames: number = VO_EDGE_FADE_FRAMES,
): number => {
  if (durationInFrames <= 1) {
    return 1;
  }
  const fade = Math.max(
    1,
    Math.min(fadeFrames, Math.floor((durationInFrames - 1) / 2)),
  );
  const hold = Math.min(2, Math.max(0, durationInFrames - fade - 1));
  const outStart = durationInFrames - fade - hold;
  return (
    equalPowerIn(localFrame / fade) *
    equalPowerOut((localFrame - outStart) / fade)
  );
};

export type LevelKey = {
  frame: number;
  level: number;
};

/** Piecewise level. Ramps between keys use a cosine ease (no slope kink). */
export const levelAt = (frame: number, keys: readonly LevelKey[]): number => {
  if (keys.length === 0) {
    return 1;
  }
  const first = keys[0]!;
  if (frame <= first.frame) {
    return first.level;
  }
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!;
    const b = keys[i]!;
    if (frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const t = easeInOut((frame - a.frame) / span);
      return a.level + (b.level - a.level) * t;
    }
  }
  return keys[keys.length - 1]!.level;
};

export type DuckWindow = {
  startFrame: number;
  durationFrames: number;
};

/**
 * 0 outside speech, 1 while a line is up, cosine ramps on either side.
 * Overlapping windows take the stronger duck.
 */
export const duckAmount = (
  frame: number,
  windows: readonly DuckWindow[],
  rampFrames: number = VO_DUCK_RAMP_FRAMES,
): number => {
  const ramp = Math.max(1, rampFrames);
  let amount = 0;
  for (const window of windows) {
    const start = window.startFrame;
    const end = window.startFrame + window.durationFrames;
    if (frame < start - ramp || frame > end + ramp) {
      continue;
    }
    let local = 1;
    if (frame < start) {
      local = easeInOut((frame - (start - ramp)) / ramp);
    } else if (frame > end) {
      local = easeInOut(1 - (frame - end) / ramp);
    }
    amount = Math.max(amount, local);
  }
  return amount;
};

/**
 * Bed level with a soft duck toward MUSIC_DUCKED while VO is active.
 * `edgeGain` is the crossfade / loop envelope (already equal-power).
 */
export const bedGain = (
  frame: number,
  options: {
    keys: readonly LevelKey[];
    edge: number;
    windows: readonly DuckWindow[];
    duck: boolean;
    ducked?: number;
    rampFrames?: number;
    finalDim?: number;
  },
): number => {
  const level = levelAt(frame, options.keys);
  const ducked = options.ducked ?? MUSIC_DUCKED;
  const amount = options.duck
    ? duckAmount(frame, options.windows, options.rampFrames)
    : 0;
  const mixed = level + (ducked - level) * amount;
  const dim = options.finalDim ?? 1;
  return Math.max(0, options.edge * mixed * dim);
};

/** Final lullaby dim, 1 before `start`, 0 at `end`. */
export const finalDimGain = (
  frame: number,
  start: number | null,
  end: number | null,
): number => {
  if (start == null || end == null || end <= start) {
    return 1;
  }
  return interpolate(frame, [start, end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};
