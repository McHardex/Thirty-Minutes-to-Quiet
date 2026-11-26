import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CREAM_TEXT,
  CROSSFADE_FRAMES,
  LULLABY_FINAL_DIM_SEC,
  LULLABY_LYRICS_VISIBLE_SEC,
} from "../constants/timeline";
import {
  KenBurnsImage,
  type KenBurnsDirection,
} from "./KenBurnsImage";

export type DimMode = "twilight" | "storybook" | "candlelight" | "sleep";

type Star = {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
};

const STARS: Star[] = [
  { x: 8, y: 12, size: 2, speed: 0.08, phase: 0 },
  { x: 18, y: 28, size: 1.5, speed: 0.05, phase: 1.2 },
  { x: 32, y: 9, size: 2.2, speed: 0.06, phase: 2.1 },
  { x: 45, y: 22, size: 1.4, speed: 0.04, phase: 0.7 },
  { x: 58, y: 14, size: 1.8, speed: 0.07, phase: 1.8 },
  { x: 70, y: 30, size: 1.3, speed: 0.05, phase: 0.3 },
  { x: 82, y: 18, size: 2, speed: 0.06, phase: 2.6 },
  { x: 12, y: 42, size: 1.6, speed: 0.045, phase: 1.1 },
  { x: 27, y: 55, size: 1.2, speed: 0.055, phase: 0.9 },
  { x: 48, y: 48, size: 1.7, speed: 0.035, phase: 1.5 },
  { x: 66, y: 58, size: 1.4, speed: 0.05, phase: 2.3 },
  { x: 88, y: 40, size: 1.9, speed: 0.065, phase: 0.4 },
  { x: 94, y: 8, size: 1.5, speed: 0.04, phase: 1.7 },
  { x: 5, y: 68, size: 1.3, speed: 0.03, phase: 2.0 },
  { x: 38, y: 72, size: 1.6, speed: 0.048, phase: 0.6 },
];

const MODE_BASE: Record<DimMode, string> = {
  twilight: "#0E131F",
  storybook: "#121622",
  candlelight: "#0B0D13",
  sleep: "#080A0F",
};

type DimBackgroundProps = {
  mode: DimMode;
  /** Optional lullaby lyric lines (sleep mode only). */
  lyrics?: string[];
  /**
   * Duration of the enclosing sequence in frames.
   * Required for sleep-mode lyric fade / final blackout (useCurrentFrame is
   * sequence-local, but useVideoConfig().durationInFrames is composition-wide).
   */
  sequenceDurationInFrames?: number;
  /** Optional full-bleed atmosphere still (Ken Burns). */
  atmospherePath?: string;
  kenBurnsDirection?: KenBurnsDirection;
};

const TwinklingStars: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {STARS.map((star, index) => {
        const driftX = Math.sin(frame * star.speed * 0.02 + star.phase) * 6;
        const driftY = Math.cos(frame * star.speed * 0.015 + star.phase) * 4;
        const twinkle = interpolate(
          Math.sin(frame * 0.03 + star.phase),
          [-1, 1],
          [0.15, 0.55],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );

        return (
          <div
            key={index}
            style={{
              position: "absolute",
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              borderRadius: "50%",
              backgroundColor: "#E8EEF7",
              opacity: twinkle,
              translate: `${driftX}px ${driftY}px`,
              boxShadow: `0 0 ${star.size * 2}px rgba(232, 238, 247, 0.35)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const AmberLanternGlow: React.FC<{ opacity: number }> = ({ opacity }) => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 45% 40% at 50% 78%, rgba(217, 155, 82, 0.22) 0%, rgba(217, 155, 82, 0.06) 35%, transparent 70%)",
        opacity,
      }}
    />
  );
};

const CandleGlow: React.FC = () => {
  const frame = useCurrentFrame();
  const flicker = interpolate(
    Math.sin(frame * 0.08) + Math.sin(frame * 0.13) * 0.5,
    [-1.5, 1.5],
    [0.75, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 35% 45% at 50% 55%, rgba(217, 155, 82, 0.28) 0%, rgba(217, 155, 82, 0.08) 40%, transparent 72%)",
        opacity: flicker,
      }}
    />
  );
};

const StorybookVignette: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 70% 65% at 50% 45%, transparent 40%, rgba(0, 0, 0, 0.55) 100%)",
      }}
    />
  );
};

const SleepLyrics: React.FC<{
  lyrics: string[];
  opacity: number;
}> = ({ lyrics, opacity }) => {
  if (lyrics.length === 0 || opacity <= 0) {
    return null;
  }

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 160px",
        opacity,
      }}
    >
      <div
        style={{
          color: CREAM_TEXT,
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 34,
          lineHeight: 1.75,
          textAlign: "center",
          maxWidth: 1100,
          fontWeight: 400,
          letterSpacing: "0.02em",
        }}
      >
        {lyrics.map((line, i) => (
          <p key={i} style={{ margin: "0 0 12px" }}>
            {line}
          </p>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Progressive low-blue-light backgrounds for each night-devotional phase.
 * Animations use useCurrentFrame + interpolate only (no CSS transitions).
 */
export const DimBackground: React.FC<DimBackgroundProps> = ({
  mode,
  lyrics = [],
  sequenceDurationInFrames,
  atmospherePath,
  kenBurnsDirection = "drift",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let blackout = 0;
  let lyricsOpacity = 0;
  /** Extra sleep-only veil that deepens across the long fill (before final blackout). */
  let sleepVeil = 0;
  let sleepMotionAmount = 1;
  let atmosphereDim =
    mode === "sleep" ? 0.42 : mode === "candlelight" ? 0.45 : 0.32;
  let atmosphereVignette =
    mode === "sleep" ? 0.72 : mode === "candlelight" ? 0.68 : 0.58;

  if (mode === "sleep") {
    const seqDuration =
      sequenceDurationInFrames ?? LULLABY_LYRICS_VISIBLE_SEC * fps;
    const lyricsEnd = Math.min(LULLABY_LYRICS_VISIBLE_SEC * fps, seqDuration);
    const fadeLyricsEnd = Math.min(lyricsEnd + 2 * fps, seqDuration);
    const lyricIn = Math.min(
      CROSSFADE_FRAMES,
      Math.max(0, lyricsEnd - fps - 2),
    );
    const lyricFull = Math.min(
      lyricIn + fps,
      Math.max(lyricIn + 1, lyricsEnd - 1),
    );
    // Soft low-contrast sing-along after the picture dissolve, then fade out.
    lyricsOpacity = interpolate(
      frame,
      [lyricIn, lyricFull, lyricsEnd, Math.max(lyricsEnd + 1, fadeLyricsEnd)],
      [0, 0.28, 0.28, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );

    const lastThird = Math.floor((seqDuration * 2) / 3);
    const dimStart = Math.max(0, seqDuration - LULLABY_FINAL_DIM_SEC * fps);
    // Progressive “dim the room”: steady through lyrics, deeper last third.
    atmosphereDim = interpolate(
      frame,
      [0, lyricsEnd, lastThird, Math.max(lastThird + 1, dimStart)],
      [0.42, 0.52, 0.68, 0.78],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    atmosphereVignette = interpolate(
      frame,
      [0, lyricsEnd, lastThird, Math.max(lastThird + 1, dimStart)],
      [0.72, 0.78, 0.88, 0.94],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    sleepVeil = interpolate(
      frame,
      [lyricsEnd, lastThird, Math.max(lastThird + 1, dimStart)],
      [0, 0.22, 0.42],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    // Nearly freeze the picture in the final third.
    sleepMotionAmount = interpolate(
      frame,
      [0, lyricsEnd, lastThird, Math.max(lastThird + 1, dimStart)],
      [1, 0.55, 0.22, 0.08],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

    blackout = interpolate(
      frame,
      [dimStart, Math.max(dimStart + 1, seqDuration - 1)],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      },
    );
  }

  const lanternPulse =
    mode === "twilight" && !atmospherePath
      ? interpolate(Math.sin(frame * 0.02), [-1, 1], [0.55, 0.85], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: MODE_BASE[mode] }}>
      {atmospherePath ? (
        <KenBurnsImage
          srcPath={atmospherePath}
          direction={kenBurnsDirection}
          durationInFrames={sequenceDurationInFrames}
          vignette={atmosphereVignette}
          dim={atmosphereDim}
          motionAmount={mode === "sleep" ? sleepMotionAmount : 1}
          motionEase={mode === "sleep" ? "decelerate" : "linear"}
        />
      ) : null}

      {mode === "twilight" ? (
        <>
          {!atmospherePath ? <TwinklingStars /> : null}
          {!atmospherePath ? <AmberLanternGlow opacity={lanternPulse} /> : (
            <AmberLanternGlow
              opacity={interpolate(Math.sin(frame * 0.02), [-1, 1], [0.25, 0.4], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            />
          )}
        </>
      ) : null}

      {mode === "storybook" && !atmospherePath ? <StorybookVignette /> : null}

      {mode === "candlelight" ? <CandleGlow /> : null}

      {mode === "sleep" ? (
        <>
          {sleepVeil > 0 ? (
            <AbsoluteFill
              style={{
                backgroundColor: "rgba(4, 6, 12, 1)",
                opacity: sleepVeil,
              }}
            />
          ) : null}
          <SleepLyrics lyrics={lyrics} opacity={lyricsOpacity} />
          <AbsoluteFill
            style={{
              backgroundColor: "#000000",
              opacity: blackout,
            }}
          />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
