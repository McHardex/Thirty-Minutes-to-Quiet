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

export type KenBurnsMotionEase = "linear" | "decelerate";

export type KenBurnsFit = "cover" | "blur-fill";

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
  /**
   * Scales pan/zoom travel away from a calm rest pose (1 = full, 0 = still).
   * Sleep mode tapers this so the last third barely moves.
   */
  motionAmount?: number;
  /**
   * `decelerate` front-loads motion and nearly freezes the last third —
   * parent dimming the room, not a steady sightseeing pan.
   */
  motionEase?: KenBurnsMotionEase;
  /**
   * `cover` — fill the frame (16:9 → 9:16 crops sides; long-form default).
   * `blur-fill` — show the full plate letterboxed on a blurred cover of itself
   * (Shorts: keeps edge subjects like David + Goliath in view).
   */
  fit?: KenBurnsFit;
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
  motionAmount = 1,
  motionEase = "linear",
  fit = "cover",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compositionDuration } = useVideoConfig();
  const span = Math.max(1, durationInFrames ?? compositionDuration);
  const linearT = interpolate(frame, [0, span], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Ease-out cubic: most travel early; last third crawls toward rest.
  const t =
    motionEase === "decelerate"
      ? 1 - Math.pow(1 - linearT, 3)
      : linearT;
  const amount = Math.max(0, Math.min(1, motionAmount));
  // Blur-fill already shows the whole plate — keep motion as a soft zoom only.
  const motionScale =
    fit === "blur-fill" ? Math.min(1, amount) * 0.45 : amount;

  let scale = 1.08;
  let translateX = 0;
  let translateY = 0;

  const mix = (from: number, to: number): number =>
    from + (to - from) * t * motionScale;

  switch (direction) {
    case "zoom-in":
      scale = mix(1.04, 1.12);
      translateY = mix(0, -1.2);
      break;
    case "zoom-out":
      scale = mix(1.14, 1.05);
      break;
    case "pan-left":
      scale = 1.08 + 0.06 * motionScale;
      translateX = mix(2.5, -2.5);
      break;
    case "pan-right":
      scale = 1.08 + 0.06 * motionScale;
      translateX = mix(-2.5, 2.5);
      break;
    case "pan-up":
      scale = 1.08 + 0.04 * motionScale;
      translateY = mix(2, -2);
      break;
    case "drift":
      scale = mix(1.06, 1.1);
      translateX = mix(-1.2, 1.2);
      translateY = mix(0.8, -0.8);
      break;
    default:
      break;
  }

  const src = staticFile(srcPath);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0A0C12" }}>
      {fit === "blur-fill" ? (
        <>
          <AbsoluteFill
            style={{
              transform: `scale(${1.25 + (scale - 1) * 0.5})`,
              transformOrigin: "center center",
              filter: "blur(28px)",
            }}
          >
            <Img
              src={src}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              backgroundColor: "rgba(5, 8, 12, 0.35)",
            }}
          />
          <AbsoluteFill
            style={{
              // Punch the landscape plate larger in 9:16 so characters read
              // big (soft side crop OK — better than a thin letterbox band).
              transform: `scale(${scale * 1.52}) translate(${translateX * 0.2}%, ${translateY * 0.2}%)`,
              transformOrigin: "center center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Img
              src={src}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          </AbsoluteFill>
        </>
      ) : (
        <AbsoluteFill
          style={{
            transform: `scale(${scale}) translate(${translateX}%, ${translateY}%)`,
            transformOrigin: "center center",
          }}
        >
          <Img
            src={src}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      )}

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
