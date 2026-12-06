import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const PINE = "xmas-room/pine.png";
const BALL = "xmas-room/gold-ball.png";

const wood = "linear-gradient(180deg, #3A2618 0%, #1A100C 100%)";

/** Soften and return. Never off, never a blink. */
const honey = (frame: number, fps: number): number => {
  const cycle = (frame / fps) / 8;
  return 0.4 + 0.45 * (0.5 + 0.5 * Math.sin(cycle * Math.PI * 2));
};

/** Whole top swag, one slow turn across 16 seconds. */
const topSway = (frame: number, fps: number): number =>
  Math.sin((frame / fps / 16) * Math.PI * 2) * 1.5;

/** Sprigs lean inward, then return. Each starts 0.35s after the last. */
const ripple = (frame: number, fps: number, index: number): number => {
  const t = frame / fps - index * 0.35;
  const u = ((t % 6) + 6) % 6;
  return Math.sin((u / 6) * Math.PI) * 6;
};

type SprigProps = {
  x: number;
  y: number;
  width: number;
  base: number;
  origin: string;
  inward: number;
  index: number;
  flip?: boolean;
  ball?: boolean;
  bell?: boolean;
};

const Bell: React.FC<{ height: number }> = ({ height }) => {
  const width = height * 0.72;
  return (
    <div style={{ width, height }}>
      <svg width={width} height={height} viewBox="0 0 72 110">
        <path
          d="M36 6c8 6 10 8 10 14H26c0-6 2-8 10-14z"
          fill="#2F6B45"
        />
        <path
          d="M30 18h12v8c8 2 14 8 16 16 4 14 2 28-6 40-4 6-10 10-16 12-6-2-12-6-16-12-8-12-10-26-6-40 2-8 8-14 16-16v-8z"
          fill="#BD3038"
        />
        <path
          d="M22 78c6 10 22 14 28 8"
          fill="none"
          stroke="#7A1822"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M24 86c8 8 20 8 28 0"
          fill="#5C1218"
        />
        <path
          d="M32 36c1 14 2 24 2 34"
          fill="none"
          stroke="#F3EDE2"
          strokeWidth="2"
          opacity="0.35"
          strokeLinecap="round"
        />
        <circle cx="36" cy="10" r="3.2" fill="#C6A36A" />
      </svg>
    </div>
  );
};

const Sprig: React.FC<SprigProps & { frame: number; fps: number }> = ({
  x,
  y,
  width,
  base,
  origin,
  inward,
  index,
  flip,
  ball,
  bell,
  frame,
  fps,
}) => {
  const lean = inward * ripple(frame, fps, index);
  const height = width * (847 / 760);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        transform: `rotate(${base + lean}deg) scaleX(${flip ? -1 : 1})`,
        transformOrigin: origin,
      }}
    >
      <Img
        src={staticFile(PINE)}
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#3E6B4A",
          mixBlendMode: "color",
          opacity: 0.42,
        }}
      />
      {ball ? (
        <Img
          src={staticFile(BALL)}
          style={{
            position: "absolute",
            left: width * 0.42,
            top: height * 0.55,
            width: width * 0.22,
            height: width * 0.22,
            transform: `rotate(${-base - lean}deg)`,
          }}
        />
      ) : null}
      {bell ? (
        <div
          style={{
            position: "absolute",
            left: width * 0.34,
            top: height * 0.46,
          }}
        >
          <Bell height={Math.max(120, width * 0.42)} />
        </div>
      ) : null}
    </div>
  );
};

const Honey: React.FC<{
  x: number;
  y: number;
  size: number;
  amount: number;
}> = ({ x, y, size, amount }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: "50%",
      background:
        "radial-gradient(circle, rgba(255,206,130,0.95) 0%, rgba(226,154,64,0.45) 36%, rgba(226,154,64,0) 70%)",
      opacity: amount,
    }}
  />
);

const SideRibbon: React.FC<{ right?: boolean; height: number }> = ({
  right,
  height,
}) => (
  <div
    style={{
      position: "absolute",
      top: 88,
      [right ? "right" : "left"]: 22,
      width: 22,
      height,
      background: "#9A3030",
      borderLeft: "5px solid #F3EDE2",
      borderRight: "5px solid #F3EDE2",
      boxShadow: "0 8px 12px rgba(20,12,8,0.2)",
    }}
  />
);

const Gifts: React.FC = () => (
  <svg width={280} height={108} viewBox="0 0 280 108">
    <rect x="6" y="40" width="92" height="62" rx="4" fill="#F4EFE4" />
    <rect x="46" y="40" width="10" height="62" fill="#9A3030" />
    <path d="M51 40c-14-18-28-12-22-2 8 4 16 4 22 2z" fill="#9A3030" />
    <path d="M51 40c14-18 28-12 22-2-8 4-16 4-22 2z" fill="#C24A4A" />
    <rect x="118" y="48" width="86" height="54" rx="3" fill="#6E1A22" />
    <path
      d="M124 56c20 14 40 10 62-2M128 90c22-8 40-4 58 8"
      fill="none"
      stroke="#C6A36A"
      strokeWidth="2.2"
    />
    <path
      d="M214 22l7 13 14 2-10 9 3 14-14-8-14 8 3-14-10-9 14-2z"
      fill="#C6A36A"
    />
    <path d="M228 62c12-14 26-6 20 8" fill="none" stroke="#F3EDE2" strokeWidth="4" />
    <path d="M236 58c8 8 6 16-2 20" fill="none" stroke="#9A3030" strokeWidth="4" />
    <circle cx="206" cy="96" r="6" fill="#7A1C24" />
    <circle cx="220" cy="90" r="5" fill="#9A3030" />
    <circle cx="232" cy="98" r="4.5" fill="#5C1424" />
    <path d="M244 78c10-12 20-6 16 4-8 2-12 0-16-4z" fill="#3E6B4A" />
  </svg>
);

const MatteBall: React.FC<{ color: string; size: number }> = ({
  color,
  size,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(circle at 35% 32%, #F3EDE2 0%, ${color} 42%, #2A140E 100%)`,
      boxShadow: "0 3px 6px rgba(0,0,0,0.25)",
    }}
  />
);

export const ChristmasRoom: React.FC<{ variant: "landscape" | "short" }> = ({
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const glow = honey(frame, fps);
  const sway = topSway(frame, fps);
  const short = variant === "short";
  const topDepth = short ? 120 : 96;
  const sideStop = height * 0.76;
  const floorTop = height * 0.935;

  const topSprigs: SprigProps[] = short
    ? [
        { x: -80, y: -40, width: 340, base: -16, origin: "30% 80%", inward: 1, index: 0 },
        { x: 140, y: -70, width: 320, base: -4, origin: "40% 90%", inward: 1, index: 1 },
        { x: 380, y: -60, width: 340, base: 8, origin: "50% 100%", inward: -1, index: 2 },
        { x: 640, y: -50, width: 320, base: 18, origin: "70% 80%", inward: -1, index: 3, flip: true },
      ]
    : [
        { x: -60, y: -30, width: 460, base: -14, origin: "25% 75%", inward: 1, index: 0 },
        { x: 280, y: -50, width: 420, base: -6, origin: "40% 90%", inward: 1, index: 1 },
        { x: 640, y: -40, width: 440, base: 4, origin: "50% 100%", inward: 1, index: 2 },
        { x: 1020, y: -46, width: 420, base: 8, origin: "55% 90%", inward: -1, index: 3 },
        { x: 1380, y: -24, width: 400, base: 16, origin: "70% 80%", inward: -1, index: 4, flip: true },
      ];

  const floorSprigs: SprigProps[] = short
    ? [
        { x: 220, y: 0, width: 240, base: 8, origin: "20% 80%", inward: 1, index: 5, ball: true },
        { x: 420, y: 0, width: 220, base: -6, origin: "50% 90%", inward: -1, index: 6 },
        { x: 600, y: 0, width: 230, base: 4, origin: "60% 80%", inward: -1, index: 7 },
      ]
    : [
        { x: 460, y: 0, width: 300, base: 10, origin: "20% 80%", inward: 1, index: 5, ball: true },
        { x: 760, y: 0, width: 280, base: -4, origin: "50% 100%", inward: -1, index: 6 },
        { x: 1080, y: 0, width: 300, base: 6, origin: "70% 80%", inward: -1, index: 7 },
      ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: topDepth * 0.55,
          background: wood,
          opacity: 0.92,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: topDepth * 0.45,
          bottom: height - sideStop,
          width: short ? 64 : 86,
          left: 0,
          background: wood,
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: topDepth * 0.45,
          bottom: height - sideStop,
          width: short ? 64 : 86,
          right: 0,
          background: wood,
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: floorTop,
          right: 0,
          bottom: 0,
          left: "22%",
          background: wood,
        }}
      />

      <SideRibbon height={sideStop - 120} />
      <SideRibbon right height={sideStop - 150} />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: topDepth + 28,
          overflow: "hidden",
          transform: `rotate(${sway}deg)`,
          transformOrigin: "50% 0%",
        }}
      >
        {topSprigs.map((sprig) => (
          <Sprig key={sprig.index} {...sprig} frame={frame} fps={fps} />
        ))}
        <div
          style={{
            position: "absolute",
            left: short ? 180 : 240,
            top: 18,
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#E8C98A",
            opacity: 0.4,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: short ? 520 : 900,
            top: 28,
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "#E8C98A",
            opacity: 0.4,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: short ? 80 : 160,
            top: 16,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#E8C98A",
            opacity: 0.4,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 24,
          top: topDepth - 6,
        }}
      >
        <div
          style={{
            width: 14,
            height: 22,
            marginLeft: 28,
            background: "#2F6B45",
          }}
        />
        <Bell height={short ? 176 : 128} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: topDepth,
          width: short ? 120 : 200,
          height: sideStop - topDepth,
          overflow: "hidden",
        }}
      >
        <Sprig
          x={-40}
          y={0}
          width={short ? 240 : 300}
          base={70}
          origin="10% 20%"
          inward={1}
          index={8}
          frame={frame}
          fps={fps}
        />
      </div>
      <div
        style={{
          position: "absolute",
          right: 0,
          top: topDepth,
          width: short ? 110 : 180,
          height: sideStop - topDepth,
          overflow: "hidden",
        }}
      >
        <Sprig
          x={short ? -20 : 0}
          y={0}
          width={short ? 200 : 250}
          base={-60}
          origin="90% 15%"
          inward={-1}
          index={9}
          flip
          frame={frame}
          fps={fps}
        />
      </div>

      <Honey x={short ? 8 : 18} y={short ? 150 : 70} size={short ? 160 : 180} amount={glow} />
      <Honey x={short ? 90 : 160} y={short ? 40 : 6} size={short ? 110 : 120} amount={glow * 0.8} />
      <Honey x={short ? 4 : 8} y={short ? 280 : 160} size={90} amount={glow * 0.65} />

      <div
        style={{
          position: "absolute",
          left: "22%",
          right: 0,
          top: floorTop,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        {floorSprigs.map((sprig) => (
          <Sprig key={sprig.index} {...sprig} frame={frame} fps={fps} />
        ))}
        <div style={{ position: "absolute", left: short ? 300 : 560, top: 36 }}>
          <MatteBall color="#8E3034" size={short ? 28 : 34} />
        </div>
        <div style={{ position: "absolute", left: short ? 700 : 1240, top: 28 }}>
          <MatteBall color="#E4D2B0" size={short ? 24 : 30} />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: short ? 28 : 48,
          bottom: 8,
        }}
      >
        <Gifts />
      </div>
    </AbsoluteFill>
  );
};

/** Night tree for the thumbnail plate. Cropped by the frame, one gold glow. */
export const NightTree: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#061018", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: "42%",
          top: "8%",
          width: 640,
          height: 640,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(232,190,110,0.9) 0%, rgba(190,120,50,0.35) 32%, rgba(0,0,0,0) 68%)",
        }}
      />
      <Img
        src={staticFile(PINE)}
        style={{
          position: "absolute",
          width: 1500,
          left: -80,
          top: -220,
          transform: "rotate(-8deg)",
        }}
      />
      <Img
        src={staticFile(PINE)}
        style={{
          position: "absolute",
          width: 1300,
          right: -360,
          top: 80,
          transform: "rotate(16deg) scaleX(-1)",
        }}
      />
      <Img
        src={staticFile(PINE)}
        style={{
          position: "absolute",
          width: 1200,
          left: 200,
          bottom: -420,
          transform: "rotate(6deg)",
        }}
      />
      <Img
        src={staticFile(BALL)}
        style={{
          position: "absolute",
          width: 150,
          left: "58%",
          top: "42%",
        }}
      />
    </AbsoluteFill>
  );
};
