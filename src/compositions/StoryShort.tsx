import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { QuietMark } from "../components/QuietMark";
import { CREAM_TEXT } from "../constants/timeline";
import {
  SHORTS_CTA_FADE_SEC,
  SHORTS_CTA_SEC_DEFAULT,
  SHORTS_HEIGHT,
  SHORTS_WIDTH,
  type ShortsWindow,
} from "../timeline/shortsMeta";
import { YOUTUBE_BRAND } from "../timeline/youtubeMeta";

/** Long-form source is always 1920×1080 QuietHalfHour. */
const SOURCE_WIDTH = 1920;
const SOURCE_HEIGHT = 1080;

/** First seconds: big hook on calm picture — scroll-stop window. */
export const SHORTS_HOOK_SEC = 5;

export type StoryShortProps = {
  slug: string;
  hook: string;
  window: ShortsWindow;
  /** QuietMark CTA length after the story cut. */
  ctaSec: number;
  /**
   * Public-relative path under public/ (e.g. episodes/<slug>/_short-source.mp4).
   * render-short ffmpeg-extracts the resolve window into this file.
   */
  sourceVideoPath: string;
  /**
   * When true, sourceVideoPath is already trimmed to the story window —
   * OffthreadVideo starts at frame 0 (default for shorts:render).
   */
  sourceTrimmed: boolean;
};

/** Resolve Remotion media src: public/ relative → staticFile. */
const resolveVideoSrc = (sourceVideoPath: string): string => {
  if (!sourceVideoPath) {
    return "";
  }
  if (
    sourceVideoPath.startsWith("http://") ||
    sourceVideoPath.startsWith("https://") ||
    sourceVideoPath.startsWith("file://") ||
    sourceVideoPath.startsWith("data:")
  ) {
    return sourceVideoPath;
  }
  if (sourceVideoPath.startsWith("/")) {
    return sourceVideoPath;
  }
  return staticFile(sourceVideoPath);
};

/**
 * Fit the full 16:9 frame inside 9:16 (nothing cropped).
 * Blurred fill behind so the phone frame still feels full-bleed.
 */
const VerticalStoryFit: React.FC<{
  sourceVideoPath: string;
  startFromFrame: number;
  durationInFrames: number;
  volume: number;
}> = ({ sourceVideoPath, startFromFrame, durationInFrames, volume }) => {
  const src = resolveVideoSrc(sourceVideoPath);
  // Fit WIDTH into 1080 → full picture visible; letterbox top/bottom.
  const fitScale = SHORTS_WIDTH / SOURCE_WIDTH;
  const fittedHeight = SOURCE_HEIGHT * fitScale;
  const fittedTop = (SHORTS_HEIGHT - fittedHeight) / 2;
  // Blur fill: scale to cover 9:16, then blur + dim.
  const coverScale = Math.max(
    SHORTS_WIDTH / SOURCE_WIDTH,
    SHORTS_HEIGHT / SOURCE_HEIGHT,
  );
  const coverW = SOURCE_WIDTH * coverScale;
  const coverH = SOURCE_HEIGHT * coverScale;
  const coverLeft = (SHORTS_WIDTH - coverW) / 2;
  const coverTop = (SHORTS_HEIGHT - coverH) / 2;

  const videoProps = {
    src,
    startFrom: startFromFrame,
    endAt: startFromFrame + durationInFrames,
  } as const;

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080C", overflow: "hidden" }}>
      {/* Atmosphere fill — same picture, cropped + blurred */}
      <div
        style={{
          position: "absolute",
          left: coverLeft,
          top: coverTop,
          width: coverW,
          height: coverH,
          filter: "blur(28px)",
          transform: "scale(1.08)",
          opacity: 0.55,
        }}
      >
        <OffthreadVideo
          {...videoProps}
          muted
          style={{
            width: SOURCE_WIDTH,
            height: SOURCE_HEIGHT,
            transform: `scale(${coverScale})`,
            transformOrigin: "top left",
          }}
        />
      </div>
      {/* Sharp full 16:9 — every caption + plate stays in frame */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: fittedTop,
          width: SHORTS_WIDTH,
          height: fittedHeight,
          boxShadow: "0 0 48px rgba(0,0,0,0.45)",
        }}
      >
        <OffthreadVideo
          {...videoProps}
          volume={volume}
          style={{
            width: SOURCE_WIDTH,
            height: SOURCE_HEIGHT,
            transform: `scale(${fitScale})`,
            transformOrigin: "top left",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scroll-stop open: first ~5s — big hook on a dimmed calm frame.
 * Must read before anyone scrolls past.
 */
const HookOverlay: React.FC<{ hook: string }> = ({ hook }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = Math.round(0.4 * fps);
  const holdEnd = Math.round(SHORTS_HOOK_SEC * fps) - Math.round(0.7 * fps);
  const fadeOut = Math.round(SHORTS_HOOK_SEC * fps);

  const opacity = interpolate(
    frame,
    [0, fadeIn, Math.max(fadeIn + 1, holdEnd), fadeOut],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const veil = interpolate(frame, [0, fadeIn, holdEnd, fadeOut], [0.55, 0.45, 0.35, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (opacity <= 0.01 && veil <= 0.01) {
    return null;
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundColor: `rgba(8, 12, 18, ${veil})`,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingLeft: 40,
          paddingRight: 40,
          opacity,
        }}
      >
        <div style={{ maxWidth: 960, textAlign: "center" }}>
          <p
            style={{
              margin: 0,
              color: CREAM_TEXT,
              opacity: 0.65,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 26,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              textShadow: "0 2px 16px rgba(0, 0, 0, 0.6)",
            }}
          >
            Quiet Half-Hour
          </p>
          <h1
            style={{
              margin: "22px 0 0",
              color: CREAM_TEXT,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 96,
              fontWeight: 400,
              lineHeight: 1.05,
              textShadow: "0 4px 32px rgba(0, 0, 0, 0.7)",
            }}
          >
            {hook}
          </h1>
          <p
            style={{
              margin: "28px 0 0",
              color: CREAM_TEXT,
              opacity: 0.75,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 30,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              textShadow: "0 2px 16px rgba(0, 0, 0, 0.55)",
            }}
          >
            Christian bedtime for kids
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const QuietMarkCta: React.FC<{ fadeInFrames: number }> = ({ fadeInFrames }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, Math.max(1, fadeInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B1218",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 56px",
        opacity,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
          maxWidth: 920,
        }}
      >
        <QuietMark
          size={148}
          opacity={1}
          label={YOUTUBE_BRAND.channelName}
          labelFontSize={24}
        />
        <p
          style={{
            margin: 0,
            color: CREAM_TEXT,
            opacity: 0.88,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 42,
            lineHeight: 1.25,
            textAlign: "center",
            textShadow: "0 2px 20px rgba(0, 0, 0, 0.5)",
          }}
        >
          Full 30-min Quiet Half-Hour on the channel
        </p>
        <p
          style={{
            margin: 0,
            color: CREAM_TEXT,
            opacity: 0.5,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 22,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
          }}
        >
          {YOUTUBE_BRAND.ritualShort}
        </p>
      </div>
    </AbsoluteFill>
  );
};

/**
 * V1 story Short: full 16:9 fit in 9:16 (no side crop) + captivating hook +
 * soft dissolve into QuietMark CTA.
 */
export const StoryShort: React.FC<StoryShortProps> = ({
  hook,
  window,
  ctaSec = SHORTS_CTA_SEC_DEFAULT,
  sourceVideoPath,
  sourceTrimmed = true,
}) => {
  const { fps } = useVideoConfig();
  const storyFrames = Math.max(
    1,
    Math.round((window.endSec - window.startSec) * fps),
  );
  const ctaFrames = Math.max(1, Math.round(ctaSec * fps));
  const fadeFrames = Math.min(
    storyFrames - 1,
    Math.max(1, Math.round(SHORTS_CTA_FADE_SEC * fps)),
  );
  const startFromFrame = sourceTrimmed
    ? 0
    : Math.round(window.startSec * fps);

  const frame = useCurrentFrame();
  // Soft exit: story dims through the last fadeFrames; CTA overlaps that window.
  const storyOpacity = interpolate(
    frame,
    [Math.max(0, storyFrames - fadeFrames), storyFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // Gentle audio rise under the hook, soft duck into CTA.
  const volume = interpolate(
    frame,
    [
      0,
      Math.round(1.2 * fps),
      Math.max(0, storyFrames - fadeFrames),
      storyFrames,
    ],
    [0.35, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (!sourceVideoPath) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#111",
          color: CREAM_TEXT,
          justifyContent: "center",
          alignItems: "center",
          padding: 48,
          fontFamily: "Georgia, serif",
          fontSize: 36,
          textAlign: "center",
        }}
      >
        Missing short source. Run npm run shorts:render after the long-form MP4 exists.
      </AbsoluteFill>
    );
  }

  // CTA starts during the story fade so the join is a dissolve, not a hard cut.
  const ctaFrom = Math.max(0, storyFrames - fadeFrames);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080C" }}>
      <Sequence durationInFrames={storyFrames} name="StoryResolve">
        <AbsoluteFill style={{ opacity: storyOpacity }}>
          <VerticalStoryFit
            sourceVideoPath={sourceVideoPath}
            startFromFrame={startFromFrame}
            durationInFrames={storyFrames}
            volume={volume}
          />
          <HookOverlay hook={hook} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={ctaFrom} durationInFrames={ctaFrames} name="QuietMarkCta">
        <QuietMarkCta fadeInFrames={fadeFrames} />
      </Sequence>
    </AbsoluteFill>
  );
};
