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
  SHORTS_CTA_SEC_DEFAULT,
  SHORTS_HEIGHT,
  SHORTS_WIDTH,
  type ShortsWindow,
} from "../timeline/shortsMeta";
import { YOUTUBE_BRAND } from "../timeline/youtubeMeta";

/** Long-form source is always 1920×1080 QuietHalfHour. */
const SOURCE_WIDTH = 1920;
const SOURCE_HEIGHT = 1080;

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
  // Absolute filesystem paths are not served by the Remotion bundle server.
  if (sourceVideoPath.startsWith("/")) {
    return sourceVideoPath;
  }
  return staticFile(sourceVideoPath);
};

const HookOverlay: React.FC<{ hook: string; storyFrames: number }> = ({
  hook,
  storyFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = Math.round(0.35 * fps);
  const holdEnd = Math.min(storyFrames - 1, Math.round(2 * fps));
  const fadeOut = Math.min(storyFrames - 1, holdEnd + Math.round(0.45 * fps));

  const opacity = interpolate(
    frame,
    [0, fadeIn, holdEnd, fadeOut],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (opacity <= 0.01) {
    return null;
  }

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 220,
        paddingLeft: 48,
        paddingRight: 48,
        opacity,
      }}
    >
      <h1
        style={{
          margin: 0,
          color: CREAM_TEXT,
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 92,
          fontWeight: 400,
          lineHeight: 1.08,
          textAlign: "center",
          textShadow: "0 4px 28px rgba(0, 0, 0, 0.65)",
          maxWidth: 980,
        }}
      >
        {hook}
      </h1>
      <p
        style={{
          margin: "28px 0 0",
          color: CREAM_TEXT,
          opacity: 0.7,
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 28,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          textShadow: "0 2px 16px rgba(0, 0, 0, 0.55)",
        }}
      >
        Christian bedtime for kids
      </p>
    </AbsoluteFill>
  );
};

/**
 * Vertical center-crop of the 16:9 long-form frame into 9:16.
 * Scale to fill height, crop sides — same story plate / VO as QuietHalfHour.
 */
const VerticalStoryCrop: React.FC<{
  sourceVideoPath: string;
  startFromFrame: number;
  durationInFrames: number;
}> = ({ sourceVideoPath, startFromFrame, durationInFrames }) => {
  const scale = SHORTS_HEIGHT / SOURCE_HEIGHT;
  const scaledWidth = SOURCE_WIDTH * scale;
  const left = (SHORTS_WIDTH - scaledWidth) / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left,
          top: 0,
          width: scaledWidth,
          height: SHORTS_HEIGHT,
        }}
      >
        <OffthreadVideo
          src={resolveVideoSrc(sourceVideoPath)}
          startFrom={startFromFrame}
          endAt={startFromFrame + durationInFrames}
          style={{
            width: SOURCE_WIDTH,
            height: SOURCE_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          volume={1}
        />
      </div>
    </AbsoluteFill>
  );
};

const QuietMarkCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = Math.round(0.6 * fps);
  const opacity = interpolate(frame, [0, fadeIn], [0, 1], {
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
 * V1 story Short: 9:16 crop of the long-form resolve window + QuietMark CTA.
 * Interim path uses OffthreadVideo of a trimmed clip from main/quiet-half-hour.mp4.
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
  const startFromFrame = sourceTrimmed
    ? 0
    : Math.round(window.startSec * fps);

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

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Sequence durationInFrames={storyFrames} name="StoryResolve">
        <VerticalStoryCrop
          sourceVideoPath={sourceVideoPath}
          startFromFrame={startFromFrame}
          durationInFrames={storyFrames}
        />
        <HookOverlay hook={hook} storyFrames={storyFrames} />
      </Sequence>
      <Sequence from={storyFrames} durationInFrames={ctaFrames} name="QuietMarkCta">
        <QuietMarkCta />
      </Sequence>
    </AbsoluteFill>
  );
};
