import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Locked Christmas frame for every Quiet Half-Hour picture.
 * Plain bell + flat pine only. The story plate is not cropped or dimmed here.
 */

const NEEDLE_DARK = "#1E3A32";
const NEEDLE_MID = "#7A8F7C";
const GOLD_TIP = "#E8C98A";
const BELL_RED = "#BD3038";
const BELL_DEEP = "#7A1822";
const BELL_LIGHT = "#D45558";

const ARC_SEC = 16;
const ARC_DEG = 6.5;
const SPRIG_PERIOD_SEC = 12;
const SPRIG_DEG = 1;

/** One silent arc per 16s. Sine through the middle, short hold at rest. */
const bellAngle = (frame: number, fps: number): number => {
  const progress = (frame / fps) % ARC_SEC / ARC_SEC;
  const hold = 0.08;
  if (progress <= hold || progress >= 1 - hold) {
    return 0;
  }
  const u = (progress - hold) / (1 - hold * 2);
  return Math.sin(u * Math.PI) * ARC_DEG;
};

const sprigAngle = (frame: number, fps: number, phaseSec: number): number => {
  const turns = (frame / fps + phaseSec) / SPRIG_PERIOD_SEC;
  return Math.sin(turns * Math.PI * 2) * SPRIG_DEG;
};

/** Plain flared bell. Pivot is the top of the hanger. No bow, rose, or tinsel. */
export const PlainBell: React.FC<{ height: number; angleDeg?: number }> = ({
  height,
  angleDeg = 0,
}) => {
  const width = height * (80 / 100);
  const gradId = `plainBell-${Math.round(height)}`;
  return (
    <div
      style={{
        width,
        height,
        transform: `rotate(${angleDeg}deg)`,
        transformOrigin: "50% 0%",
      }}
    >
      <svg width={width} height={height} viewBox="0 0 80 100" aria-hidden>
        <defs>
          <linearGradient id={gradId} x1="0.35" y1="0" x2="0.65" y2="1">
            <stop offset="0" stopColor={BELL_LIGHT} />
            <stop offset="0.4" stopColor={BELL_RED} />
            <stop offset="1" stopColor={BELL_DEEP} />
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="96" rx="22" ry="2" fill="rgba(20,12,10,0.10)" />
        <path
          d="M33 22c-2 0-10 10-15 28-6 20-8 36-10 44-1 6 6 8 32 8s33-2 32-8c-2-8-4-24-10-44-5-18-13-28-15-28-4 3-10 3-14 0z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M18 86c8 8 36 8 44 0"
          fill="#4A1016"
        />
        <path
          d="M14 84c10 10 42 10 52 0"
          fill="none"
          stroke="#5C1218"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M26 40c2 16 4 28 4 40"
          fill="none"
          stroke="#F3EDE2"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.28"
        />
        <path d="M40 12v10" stroke="#C6A36A" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="40" cy="6.2" r="5" fill="none" stroke="#C6A36A" strokeWidth="2.2" />
      </svg>
    </div>
  );
};

type Stroke = {
  d: string;
  color: string;
  opacity: number;
};

/** Soft cedar sprays. Stem on the left, needles point inward. */
const cedarStrokes = (): Stroke[] => {
  const strokes: Stroke[] = [];
  const fans = 9;
  for (let i = 0; i < fans; i++) {
    const y = 18 + (i * 164) / (fans - 1);
    const cluster = [
      { angle: -42, len: 18, bow: 2, color: NEEDLE_DARK },
      { angle: -24, len: 30, bow: -3, color: NEEDLE_MID },
      { angle: -8, len: 36, bow: 2, color: NEEDLE_DARK },
      { angle: 10, len: 28, bow: -2, color: NEEDLE_MID },
      { angle: 28, len: 16, bow: 2, color: NEEDLE_DARK },
    ];
    for (const needle of cluster) {
      const rad = (needle.angle * Math.PI) / 180;
      const x2 = Math.min(56, 10 + Math.cos(rad) * needle.len);
      const y2 = y + Math.sin(rad) * needle.len;
      const mx = (10 + x2) / 2 - Math.sin(rad) * needle.bow;
      const my = (y + y2) / 2 + Math.cos(rad) * needle.bow;
      strokes.push({
        d: `M 10 ${y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        color: needle.color,
        opacity: 1,
      });
      if (i % 3 === 1 && needle.angle === -8) {
        const dx = x2 - 10;
        const dy = y2 - y;
        const dist = Math.hypot(dx, dy) || 1;
        const tx = x2 - (dx / dist) * 8;
        const ty = y2 - (dy / dist) * 8;
        strokes.push({
          d: `M ${tx.toFixed(1)} ${ty.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
          color: GOLD_TIP,
          opacity: 0.4,
        });
      }
    }
  }
  return strokes;
};

const CEDAR = cedarStrokes();

/** One sprig, mirrored per corner. Needles stay inside the viewBox. */
const PineSprig: React.FC<{
  width: number;
  height: number;
  mirror?: boolean;
}> = ({ width, height, mirror = false }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 200"
      aria-hidden
      style={{
        display: "block",
        filter: "drop-shadow(0 2px 1px rgba(20,16,12,0.10))",
        transform: mirror ? "scaleX(-1)" : undefined,
        transformOrigin: "center",
      }}
    >
      <path
        d="M8 8c1 36 2 96 4 184"
        fill="none"
        stroke={NEEDLE_DARK}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {CEDAR.map((stroke, index) => (
        <path
          key={index}
          d={stroke.d}
          fill="none"
          stroke={stroke.color}
          strokeWidth="1.45"
          strokeLinecap="round"
          opacity={stroke.opacity}
        />
      ))}
    </svg>
  );
};

export type ChristmasFrameVariant = "landscape" | "short";

/**
 * Landscape: bell inside the top 6%, flat sprigs inside the side 4%, nothing on the bottom.
 * Short: bell in the top-left sky, 36px pine on the left and bottom only.
 */
export const ChristmasFrame: React.FC<{ variant: ChristmasFrameVariant }> = ({
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const angle = bellAngle(frame, fps);
  const leftSway = sprigAngle(frame, fps, 0);
  const rightSway = sprigAngle(frame, fps, 3);
  const bottomSway = sprigAngle(frame, fps, 6);

  if (variant === "short") {
    const band = 36;
    const bellHeight = 118;
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: 16, left: 48 }}>
          <PlainBell height={bellHeight} angleDeg={angle} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 168,
            width: band,
            height: 280,
            transform: `rotate(${leftSway}deg)`,
            transformOrigin: "0% 0%",
          }}
        >
          <PineSprig width={band} height={280} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: 260,
            height: band,
            transform: `rotate(${bottomSway}deg)`,
            transformOrigin: "0% 100%",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: band,
              width: band,
              height: 260,
              transform: "rotate(-90deg)",
              transformOrigin: "0 0",
            }}
          >
            <PineSprig width={band} height={260} />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const topBand = height * 0.06;
  const sideBand = width * 0.04;
  const bellHeight = Math.floor(topBand - 4);
  const sprigWidth = Math.floor(sideBand - 8);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <PlainBell height={bellHeight} angleDeg={angle} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: height * 0.12,
          width: sprigWidth,
          height: height * 0.22,
          transform: `rotate(${leftSway}deg)`,
          transformOrigin: "0% 0%",
        }}
      >
        <PineSprig width={sprigWidth} height={height * 0.22} />
      </div>
      <div
        style={{
          position: "absolute",
          right: 0,
          top: height * 0.16,
          width: sprigWidth,
          height: height * 0.2,
          transform: `rotate(${rightSway}deg)`,
          transformOrigin: "100% 0%",
        }}
      >
        <PineSprig width={sprigWidth} height={height * 0.2} mirror />
      </div>
    </AbsoluteFill>
  );
};
