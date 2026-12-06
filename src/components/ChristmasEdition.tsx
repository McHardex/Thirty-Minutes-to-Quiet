import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * Christmas edition frame — candlelit velvet margins around a full-bleed story.
 * New Unsplash soft plates only (public/xmas-edition). No xmas-refs / prior cuts.
 * Safe: karaoke ~y 78–89% and prayer stay clear. Motions are Remotion-ready.
 */

const PINE_SOFT = "xmas-edition/pine-soft.png";
const PINE_LEFT = "xmas-edition/pine-left.png";
const PINE_RIGHT = "xmas-edition/pine-right.png";
const PINE_CENTER = "xmas-edition/pine-center.png";
const FILAMENT = "xmas-edition/filament-bokeh.png";
const CANDLE = "xmas-edition/candle-glow.png";

const VELVET = "rgba(6, 18, 28, 0.55)";
const VELVET_DEEP = "rgba(4, 12, 20, 0.72)";
const AMBER = "rgba(232, 168, 90, 0.55)";

const sway = (frame: number, fps: number, periodSec: number, deg: number) =>
  Math.sin((frame / fps / periodSec) * Math.PI * 2) * deg;

const breath = (frame: number, fps: number, periodSec: number, a: number, b: number) =>
  a + (b - a) * (0.5 + 0.5 * Math.sin((frame / fps / periodSec) * Math.PI * 2));

/** Soft glass bauble with brass cap — hangs from a thin filament. */
const GlassOrnament: React.FC<{
  size: number;
  angleDeg: number;
}> = ({ size, angleDeg }) => {
  const id = `orn-${Math.round(size)}`;
  return (
    <div
      style={{
        width: size,
        height: size * 1.35,
        transform: `rotate(${angleDeg}deg)`,
        transformOrigin: "50% 0%",
        filter: "drop-shadow(0 10px 16px rgba(8,16,24,0.35))",
      }}
    >
      <svg width={size} height={size * 1.35} viewBox="0 0 80 108" aria-hidden>
        <defs>
          <radialGradient id={`${id}-glass`} cx="38%" cy="32%" r="62%">
            <stop offset="0%" stopColor="#F7F1E4" stopOpacity="0.92" />
            <stop offset="35%" stopColor="#C9D6DE" stopOpacity="0.78" />
            <stop offset="70%" stopColor="#7A93A4" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#2A3F4E" stopOpacity="0.88" />
          </radialGradient>
          <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0D7A0" />
            <stop offset="45%" stopColor="#C9A35A" />
            <stop offset="100%" stopColor="#8A6A32" />
          </linearGradient>
          <radialGradient id={`${id}-spec`} cx="32%" cy="28%" r="28%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* filament */}
        <path
          d="M40 0 v18"
          stroke="#E8C98A"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.9"
        />
        {/* brass cap */}
        <rect x="32" y="16" width="16" height="9" rx="2" fill={`url(#${id}-brass)`} />
        <ellipse cx="40" cy="16" rx="8" ry="2.2" fill="#F3E2B5" opacity="0.85" />
        {/* glass body */}
        <circle cx="40" cy="62" r="32" fill={`url(#${id}-glass)`} />
        <circle cx="40" cy="62" r="32" fill={`url(#${id}-spec)`} />
        {/* warm inner ember */}
        <ellipse
          cx="46"
          cy="70"
          rx="10"
          ry="14"
          fill="#E8A85A"
          opacity="0.22"
        />
        {/* thin rim catchlight */}
        <path
          d="M18 52c6-14 22-22 36-18"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.28"
        />
      </svg>
    </div>
  );
};

/** Sparse peaceful snow — extreme outer margins only. */
const MarginSnow: React.FC<{
  short: boolean;
  frame: number;
  fps: number;
}> = ({ short, frame, fps }) => {
  const flakes = short
    ? [
        { x: 4, y: 8, s: 2.2, p: 0 },
        { x: 11, y: 18, s: 1.6, p: 1.2 },
        { x: 88, y: 10, s: 2.0, p: 0.6 },
        { x: 94, y: 22, s: 1.5, p: 2.1 },
        { x: 6, y: 92, s: 1.8, p: 0.9 },
        { x: 93, y: 88, s: 1.7, p: 1.7 },
      ]
    : [
        { x: 3, y: 6, s: 2.4, p: 0 },
        { x: 8, y: 16, s: 1.7, p: 1.1 },
        { x: 92, y: 8, s: 2.1, p: 0.4 },
        { x: 96, y: 18, s: 1.5, p: 1.8 },
        { x: 4, y: 90, s: 1.8, p: 0.7 },
        { x: 97, y: 86, s: 1.6, p: 2.3 },
        { x: 1.5, y: 40, s: 1.4, p: 1.4 },
        { x: 98, y: 48, s: 1.5, p: 0.3 },
      ];

  return (
    <>
      {flakes.map((f, i) => {
        const drift = Math.sin((frame / fps + f.p) * 0.55) * 0.35;
        const settle = ((frame / fps + f.p * 2) % 14) / 14;
        const y = f.y + settle * 4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${f.x + drift}%`,
              top: `${y}%`,
              width: f.s * 2,
              height: f.s * 2,
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 35% 30%, rgba(255,252,245,0.95), rgba(230,236,242,0.35))",
              opacity: 0.45,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </>
  );
};

/** Dense painted fir spray — Remotion-ready silhouette under photo plates. */
const FirSpray: React.FC<{
  width: number;
  flip?: boolean;
  opacity?: number;
}> = ({ width, flip, opacity = 0.9 }) => {
  const height = width * 0.62;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 400 250"
      style={{
        transform: flip ? "scaleX(-1)" : undefined,
        opacity,
        filter: "drop-shadow(0 6px 10px rgba(4,12,20,0.35))",
      }}
      aria-hidden
    >
      <defs>
        <linearGradient id="firStem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1A3328" />
          <stop offset="100%" stopColor="#0C1A14" />
        </linearGradient>
      </defs>
      {[
        "M20 10 C60 40, 90 90, 110 160",
        "M70 4 C110 50, 140 100, 155 175",
        "M130 0 C165 45, 190 95, 205 170",
        "M200 6 C240 55, 270 110, 285 180",
        "M280 2 C320 50, 350 105, 365 175",
      ].map((d, i) => (
        <path
          key={`s-${i}`}
          d={d}
          fill="none"
          stroke="url(#firStem)"
          strokeWidth={3.2 - i * 0.15}
          strokeLinecap="round"
        />
      ))}
      {Array.from({ length: 70 }).map((_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x0 = 40 + col * 55 + (row % 2) * 10;
        const y0 = 18 + row * 12;
        const len = 28 + (i % 4) * 6;
        const ang = -55 - (i % 7) * 4;
        const rad = (ang * Math.PI) / 180;
        const x1 = x0 + Math.cos(rad) * len;
        const y1 = y0 + Math.sin(rad) * len;
        const shade = i % 3 === 0 ? "#2E4A3A" : i % 3 === 1 ? "#1C3228" : "#243D30";
        return (
          <line
            key={`n-${i}`}
            x1={x0}
            y1={y0}
            x2={x1}
            y2={y1}
            stroke={shade}
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
};

/** Tiny gold filament bulbs along the extreme top edge. */
const FilamentString: React.FC<{
  short: boolean;
  glow: number;
}> = ({ short, glow }) => {
  const bulbs = short
    ? [8, 18, 28, 38, 48, 58, 68, 78, 88]
    : [6, 14, 22, 30, 38, 46, 54, 62, 70, 78, 86, 94];
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: short ? 18 : 14,
        height: 28,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "4%",
          right: "4%",
          top: 10,
          height: 1,
          background:
            "linear-gradient(90deg, transparent, rgba(232,201,138,0.45), transparent)",
        }}
      />
      {bulbs.map((x, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${x}%`,
            top: 4 + (i % 3 === 0 ? 2 : i % 2),
            width: short ? 7 : 8,
            height: short ? 7 : 8,
            marginLeft: -4,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 35% 30%, #FFF6E0, #E8A85A 55%, #B8732E 100%)",
            boxShadow: `0 0 ${10 + glow * 8}px ${3 + glow * 4}px rgba(232,168,90,${0.35 + glow * 0.25})`,
            opacity: 0.72 + glow * 0.2,
          }}
        />
      ))}
    </div>
  );
};

export type ChristmasEditionVariant = "landscape" | "short";

/**
 * Outer Christmas room margins. Story plate stays full-bleed underneath.
 */
export const ChristmasEdition: React.FC<{
  variant: ChristmasEditionVariant;
}> = ({ variant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const short = variant === "short";

  const pineSway = sway(frame, fps, 14, 1.4);
  const ornSway = sway(frame, fps, 9.5, 2.6);
  const candlePulse = breath(frame, fps, 7.5, 0.42, 0.78);
  const filamentPulse = breath(frame, fps, 6.5, 0.35, 0.7);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Soft velvet edge vignette — keeps the story readable in the center */}
      <AbsoluteFill
        style={{
          background: short
            ? `radial-gradient(ellipse 132% 108% at 50% 46%, transparent 58%, ${VELVET} 82%, ${VELVET_DEEP} 100%)`
            : `radial-gradient(ellipse 118% 110% at 50% 52%, transparent 62%, ${VELVET} 86%, ${VELVET_DEEP} 100%)`,
        }}
      />
      {/* Top velvet shelf — bedroom ceiling dusk */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: short ? 300 : 220,
          background: short
            ? "linear-gradient(180deg, rgba(4,12,20,0.88) 0%, rgba(4,12,20,0.48) 42%, rgba(4,12,20,0.12) 72%, transparent 100%)"
            : "linear-gradient(180deg, rgba(4,12,20,0.84) 0%, rgba(4,12,20,0.42) 45%, rgba(4,12,20,0.1) 74%, transparent 100%)",
        }}
      />
      {/* Side candlelit rim — left only, never over karaoke band */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: short ? "14%" : "12%",
          width: short ? 200 : 240,
          background: `linear-gradient(90deg, rgba(232,140,60,${0.22 + candlePulse * 0.14}) 0%, transparent 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: short ? "14%" : "12%",
          width: short ? 150 : 180,
          background: "linear-gradient(270deg, rgba(6,22,34,0.42) 0%, transparent 100%)",
        }}
      />

      {/* Soft filament bokeh plate — top margin only */}
      <Img
        src={staticFile(FILAMENT)}
        style={{
          position: "absolute",
          left: short ? -40 : 0,
          top: short ? -10 : -30,
          width: short ? "115%" : "100%",
          height: "auto",
          mixBlendMode: "screen",
          opacity: short
            ? 0.14 + filamentPulse * 0.1
            : 0.22 + filamentPulse * 0.16,
          transform: "scaleY(0.72)",
          transformOrigin: "50% 0%",
        }}
      />

      <FilamentString short={short} glow={filamentPulse} />

      {/* Candle glow plate — left margin */}
      <Img
        src={staticFile(CANDLE)}
        style={{
          position: "absolute",
          left: short ? -80 : -40,
          top: short ? "18%" : "12%",
          width: short ? 320 : 380,
          height: "auto",
          mixBlendMode: "screen",
          opacity: candlePulse,
          filter: "blur(0.5px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: short ? 24 : 48,
          top: short ? "52%" : "48%",
          width: short ? 90 : 110,
          height: short ? 90 : 110,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${AMBER} 0%, transparent 70%)`,
          opacity: 0.55 + candlePulse * 0.35,
          filter: "blur(8px)",
        }}
      />

      {/* Frost-kissed evergreen — top margin only */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotate(${pineSway}deg)`,
          transformOrigin: "50% 0%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: short ? -20 : 10,
            top: short ? 10 : 8,
          }}
        >
          <FirSpray width={short ? 520 : 640} opacity={0.92} />
        </div>
        <div
          style={{
            position: "absolute",
            right: short ? -20 : 10,
            top: short ? 12 : 10,
          }}
        >
          <FirSpray width={short ? 500 : 620} flip opacity={0.9} />
        </div>
        <Img
          src={staticFile(PINE_LEFT)}
          style={{
            position: "absolute",
            left: short ? -40 : 0,
            top: short ? -20 : -30,
            width: short ? 640 : 780,
            height: "auto",
            opacity: 0.95,
          }}
        />
        <Img
          src={staticFile(PINE_RIGHT)}
          style={{
            position: "absolute",
            right: short ? -40 : 0,
            top: short ? -24 : -34,
            width: short ? 620 : 760,
            height: "auto",
            opacity: 0.95,
          }}
        />
        <Img
          src={staticFile(PINE_CENTER)}
          style={{
            position: "absolute",
            left: short ? "12%" : "18%",
            top: short ? -10 : -20,
            width: short ? 760 : 980,
            height: "auto",
            opacity: 0.88,
          }}
        />
        <Img
          src={staticFile(PINE_SOFT)}
          style={{
            position: "absolute",
            left: short ? -20 : 40,
            top: short ? -30 : -40,
            width: short ? "108%" : "96%",
            height: "auto",
            opacity: 0.7,
          }}
        />
        {/* Single hanging glass ornament — left of center, in the needle band */}
        <div
          style={{
            position: "absolute",
            left: short ? "30%" : "36%",
            top: short ? 120 : 64,
          }}
        >
          <GlassOrnament size={short ? 88 : 102} angleDeg={ornSway} />
        </div>
      </div>

      <MarginSnow short={short} frame={frame} fps={fps} />

      {/* Bottom extreme corners only — never into karaoke ~78–89% */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: short ? "22%" : "18%",
          height: short ? "9%" : "8%",
          background:
            "linear-gradient(0deg, rgba(4,12,20,0.4) 0%, transparent 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 0,
          bottom: 0,
          width: short ? "22%" : "18%",
          height: short ? "9%" : "8%",
          background:
            "linear-gradient(0deg, rgba(4,12,20,0.4) 0%, transparent 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Thumbnail night plate — soft string-light atmosphere, no banned cuts. */
export const ChristmasNightPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = breath(frame, fps, 6, 0.5, 0.85);
  const orn = sway(frame, fps, 10, 2.2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#061018", overflow: "hidden" }}>
      <Img
        src={staticFile("xmas-edition/thumb-night-atmosphere.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.95,
        }}
      />
      <Img
        src={staticFile(FILAMENT)}
        style={{
          position: "absolute",
          left: "-5%",
          top: "8%",
          width: "110%",
          height: "auto",
          mixBlendMode: "screen",
          opacity: 0.4 + pulse * 0.25,
        }}
      />
      <Img
        src={staticFile(PINE_LEFT)}
        style={{
          position: "absolute",
          width: 980,
          left: -40,
          top: -40,
          filter: "brightness(0.72) saturate(0.85)",
          opacity: 0.98,
        }}
      />
      <Img
        src={staticFile(PINE_RIGHT)}
        style={{
          position: "absolute",
          width: 920,
          right: -60,
          top: -20,
          filter: "brightness(0.72) saturate(0.85)",
          opacity: 0.95,
        }}
      />
      <Img
        src={staticFile(PINE_CENTER)}
        style={{
          position: "absolute",
          width: 1100,
          left: "8%",
          top: -10,
          filter: "brightness(0.68) saturate(0.8)",
          opacity: 0.88,
        }}
      />
      <div style={{ position: "absolute", left: "42%", top: "30%" }}>
        <GlassOrnament size={160} angleDeg={orn} />
      </div>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 55% 45%, transparent 30%, rgba(4,12,20,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
