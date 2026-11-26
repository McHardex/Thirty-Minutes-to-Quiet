import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type KenBurnsDirection =
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "pan-up"
  | "drift";

export type KenBurnsImageProps = {
  /** Path relative to `public/`. */
  srcPath: string;
  direction?: KenBurnsDirection;
  /**
   * How long the pan/zoom should span. Defaults to the enclosing sequence
   * duration via useVideoConfig when omitted is not available — pass the
   * scene `durationInFrames` for stable motion across TransitionSeries.
   */
  durationInFrames?: number;
  /** Soft edge vignette on top of the image (0–1). */
  vignette?: number;
  /** Extra dim overlay for text legibility (0–1). */
  dim?: number;
};

/**
 * Full-bleed bedtime Ken Burns: slow zoom / pan driven by useCurrentFrame.
 * Calm motion only — no flashy cuts.
 */
export const KenBurnsImage: React.FC<KenBurnsImageProps> = ({
  srcPath,
  direction = "zoom-in",
  durationInFrames,
  vignette = 0.55,
  dim = 0.35,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compositionDuration } = useVideoConfig();
  const span = Math.max(1, durationInFrames ?? compositionDuration);
  const t = interpolate(frame, [0, span], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let scale = 1.08;
  let translateX = 0;
  let translateY = 0;

  switch (direction) {
    case "zoom-in":
      scale = interpolate(t, [0, 1], [1.04, 1.12]);
      translateY = interpolate(t, [0, 1], [0, -1.2]);
      break;
    case "zoom-out":
      scale = interpolate(t, [0, 1], [1.14, 1.05]);
      break;
    case "pan-left":
      scale = 1.14;
      translateX = interpolate(t, [0, 1], [2.5, -2.5]);
      break;
    case "pan-right":
      scale = 1.14;
      translateX = interpolate(t, [0, 1], [-2.5, 2.5]);
      break;
    case "pan-up":
      scale = 1.12;
      translateY = interpolate(t, [0, 1], [2, -2]);
      break;
    case "drift":
      scale = interpolate(t, [0, 1], [1.06, 1.1]);
      translateX = interpolate(t, [0, 1], [-1.2, 1.2]);
      translateY = interpolate(t, [0, 1], [0.8, -0.8]);
      break;
    default:
      break;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0A0C12" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translate(${translateX}%, ${translateY}%)`,
          transformOrigin: "center center",
        }}
      >
        <Img
          src={staticFile(srcPath)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>

      {dim > 0 ? (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(8, 10, 16, ${dim})`,
          }}
        />
      ) : null}

      {vignette > 0 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 72% 68% at 50% 42%, transparent 35%, rgba(0, 0, 0, ${vignette}) 100%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Stable per-beat direction so Studio previews feel intentional, not random. */
export const kenBurnsForBeatIndex = (index: number): KenBurnsDirection => {
  const cycle: KenBurnsDirection[] = [
    "zoom-in",
    "pan-right",
    "drift",
    "pan-up",
    "zoom-out",
    "pan-left",
    "zoom-in",
    "drift",
    "pan-up",
  ];
  return cycle[index % cycle.length]!;
};
