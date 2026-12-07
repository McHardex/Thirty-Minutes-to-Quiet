import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const PINE = "xmas-room/pine.png";
const BALL = "xmas-room/gold-ball.png";
const BELL = "xmas-room/bell.png";
const GIFTS = "xmas-room/gifts-corner.png";
const BOKEH = "xmas-room/bokeh.png";

/** Warm light softens and returns. It never goes out and never blinks. */
const honey = (frame: number, fps: number): number => {
  const cycle = (frame / fps) / 8;
  return 0.42 + 0.38 * (0.5 + 0.5 * Math.sin(cycle * Math.PI * 2));
};

/** The branches lean, then come back. Each starts a little after the last. */
const ripple = (frame: number, fps: number, index: number): number => {
  const t = frame / fps - index * 0.35;
  const u = ((t % 6) + 6) % 6;
  return Math.sin((u / 6) * Math.PI) * 4.5;
};

const topSway = (frame: number, fps: number): number =>
  Math.sin((frame / fps / 16) * Math.PI * 2) * 1.5;

type BranchProps = {
  x: number;
  y: number;
  width: number;
  base: number;
  index: number;
  flip?: boolean;
};

const Branch: React.FC<BranchProps & { frame: number; fps: number }> = ({
  x,
  y,
  width,
  base,
  index,
  flip,
  frame,
  fps,
}) => (
  <Img
    src={staticFile(PINE)}
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      height: "auto",
      transform: `rotate(${base + ripple(frame, fps, index)}deg) scaleX(${flip ? -1 : 1})`,
      transformOrigin: "40% 70%",
    }}
  />
);

/**
 * Photographic edge. The story stays full-bleed underneath.
 * Pieces are cut from the refs and the two Pexels photos. Nothing here is drawn.
 */
export const ChristmasRoom: React.FC<{ variant: "landscape" | "short" }> = ({
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const short = variant === "short";
  const sway = topSway(frame, fps);
  const glow = honey(frame, fps);
  const bellSwing = Math.sin((frame / fps / 7.5) * Math.PI * 2) * 2.2;

  const branches: BranchProps[] = short
    ? [
        { x: -160, y: -180, width: 640, base: -16, index: 0 },
        { x: 280, y: -200, width: 620, base: 4, index: 1 },
        { x: 620, y: -160, width: 580, base: -6, index: 2, flip: true },
        { x: 40, y: 40, width: 380, base: 18, index: 3 },
      ]
    : [
        { x: -80, y: -320, width: 900, base: -18, index: 0 },
        { x: 620, y: -280, width: 880, base: 6, index: 1 },
        { x: 1180, y: -300, width: 820, base: -8, index: 2, flip: true },
        { x: 250, y: -40, width: 480, base: 24, index: 3 },
      ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: short ? 280 : 200,
          background: short
            ? "linear-gradient(180deg, rgba(8,14,12,0.38) 0%, rgba(8,14,12,0) 100%)"
            : "linear-gradient(180deg, rgba(8,14,12,0.32) 0%, rgba(8,14,12,0) 100%)",
        }}
      />

      <Img
        src={staticFile(BOKEH)}
        style={{
          position: "absolute",
          left: short ? -40 : 20,
          top: short ? 10 : -20,
          width: short ? 480 : 520,
          height: "auto",
          mixBlendMode: "screen",
          opacity: glow,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotate(${sway}deg)`,
          transformOrigin: "50% 0%",
        }}
      >
        <Img
          src={staticFile(BALL)}
          style={{
            position: "absolute",
            left: short ? 250 : 400,
            top: short ? 70 : 30,
            width: short ? 120 : 150,
            height: "auto",
          }}
        />
        {branches.map((branch) => (
          <Branch key={branch.index} {...branch} frame={frame} fps={fps} />
        ))}
        <Img
          src={staticFile(BELL)}
          style={{
            position: "absolute",
            left: short ? 24 : 46,
            top: short ? 12 : 10,
            width: short ? 260 : 220,
            height: "auto",
            transform: `rotate(${bellSwing}deg)`,
            transformOrigin: "32% 4%",
            filter: "drop-shadow(0 10px 14px rgba(20,10,8,0.35))",
          }}
        />
      </div>

      <Img
        src={staticFile(GIFTS)}
        style={{
          position: "absolute",
          right: short ? -70 : -90,
          bottom: short ? -70 : -80,
          width: short ? 460 : 500,
          height: "auto",
          filter: "drop-shadow(0 8px 10px rgba(40,24,12,0.28))",
        }}
      />
    </AbsoluteFill>
  );
};

/** Night tree for the thumbnail. Real needles and the real gold ornament. */
export const NightTree: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#061018", overflow: "hidden" }}>
    <Img
      src={staticFile(BOKEH)}
      style={{
        position: "absolute",
        left: "8%",
        top: "6%",
        width: "90%",
        height: "auto",
        mixBlendMode: "screen",
        opacity: 0.72,
      }}
    />
    <Img
      src={staticFile(PINE)}
      style={{
        position: "absolute",
        width: 1680,
        left: -260,
        top: -340,
        transform: "rotate(-14deg)",
      }}
    />
    <Img
      src={staticFile(PINE)}
      style={{
        position: "absolute",
        width: 1500,
        right: -620,
        top: -40,
        transform: "rotate(12deg) scaleX(-1)",
      }}
    />
    <Img
      src={staticFile(BALL)}
      style={{
        position: "absolute",
        width: 200,
        left: "42%",
        top: "34%",
      }}
    />
    <Img
      src={staticFile(PINE)}
      style={{
        position: "absolute",
        width: 1200,
        left: -40,
        bottom: -480,
        transform: "rotate(10deg)",
      }}
    />
  </AbsoluteFill>
);
