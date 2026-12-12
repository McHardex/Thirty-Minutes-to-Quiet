import React from "react";
import type { Caption } from "@remotion/captions";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { KenBurnsImage, kenBurnsForBeatIndex } from "../components/KenBurnsImage";
import { NarrationCue } from "../components/NarrationCue";
import { QuietMark } from "../components/QuietMark";
import { SafeAudio } from "../components/SafeAudio";
import { SyncedNarrationText } from "../components/SyncedNarrationText";
import {
  CREAM_TEXT,
  FPS,
  MUSIC_DUCKED,
  VO_LEAD_IN_SEC,
} from "../constants/timeline";
import {
  SHORTS_CROSSFADE_FRAMES,
  SHORTS_CTA_FADE_SEC,
  SHORTS_CTA_SEC_DEFAULT,
  isShortsVerticalPlate,
  shortsStoryFramesAfterCrossfades,
  type ShortsBeat,
  type ShortsWindow,
} from "../timeline/shortsMeta";
import { YOUTUBE_BRAND } from "../timeline/youtubeMeta";
import { MASTER_AUDIO_PATHS } from "../types/episode";
import { narrationAudioPublicPath } from "../types/narration";

/** First seconds: big hook on full-bleed story art — scroll-stop, then VO. */
export const SHORTS_HOOK_SEC = 2.8;
/**
 * Quiet after the title clears, before the first word.
 * The hook used to end as the voice began, so the reading had no start.
 */
export const SHORTS_READ_GAP_SEC = 1.6;

const FadeTiming = linearTiming({
  durationInFrames: SHORTS_CROSSFADE_FRAMES,
  easing: Easing.inOut(Easing.cubic),
});

export type StoryShortProps = {
  slug: string;
  hook: string;
  /** Kept for Studio/meta; beats drive the picture. */
  window: ShortsWindow;
  ctaSec: number;
  /** Native vertical beats (filled by calculateMetadata). */
  beats: ShortsBeat[];
  /** Soft bed under VO (master lullaby path relative to public/). */
  bedPath: string;
  bedAvailable: boolean;
};

const HookOverlay: React.FC<{ hook: string }> = ({ hook }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = Math.round(0.4 * fps);
  const holdEnd = Math.round(SHORTS_HOOK_SEC * fps) - Math.round(0.75 * fps);
  const fadeOut = Math.round(SHORTS_HOOK_SEC * fps);

  const opacity = interpolate(
    frame,
    [0, fadeIn, Math.max(fadeIn + 1, holdEnd), fadeOut],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const veil = interpolate(
    frame,
    [0, fadeIn, holdEnd, fadeOut],
    [0.5, 0.42, 0.28, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (opacity <= 0.01 && veil <= 0.01) {
    return null;
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: `rgba(8, 12, 18, ${veil})` }} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingLeft: 48,
          paddingRight: 48,
          opacity,
        }}
      >
        <div style={{ maxWidth: 920, textAlign: "center" }}>
          <p
            style={{
              margin: 0,
              color: CREAM_TEXT,
              opacity: 0.7,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 28,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              textShadow: "0 2px 18px rgba(0, 0, 0, 0.65)",
            }}
          >
            Quiet Half-Hour
          </p>
          <h1
            style={{
              margin: "26px 0 0",
              color: CREAM_TEXT,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 104,
              fontWeight: 400,
              lineHeight: 1.04,
              textShadow: "0 6px 36px rgba(0, 0, 0, 0.75)",
            }}
          >
            {hook}
          </h1>
          <p
            style={{
              margin: "30px 0 0",
              color: CREAM_TEXT,
              opacity: 0.78,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 32,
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

const VerticalBeat: React.FC<{
  slug: string;
  beat: ShortsBeat;
  durationInFrames: number;
  showHook: boolean;
  /** First beat — no enter-from-dark (hook owns the open). */
  isFirst: boolean;
  hook: string;
}> = ({ slug, beat, durationInFrames, showHook, isFirst, hook }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const voiceFrom = Math.round(
    (isFirst ? SHORTS_HOOK_SEC + SHORTS_READ_GAP_SEC : VO_LEAD_IN_SEC) * fps,
  );
  const hasNarration =
    Boolean(beat.narrationFile) &&
    typeof beat.narrationDurationFrames === "number" &&
    beat.narrationDurationFrames > 1;
  const captions = (beat.captions ?? []) as Caption[];
  // Opening beat: hold karaoke until the hook clears. Later beats: soft in.
  const enter = showHook
    ? interpolate(
        frame,
        [Math.max(0, voiceFrom - Math.round(0.45 * fps)), voiceFrom],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : interpolate(
        frame,
        [Math.round(0.6 * fps), Math.round(1.6 * fps)],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
  // Clear text for the whole picture dissolve — no dual karaoke layers.
  const exitStart = Math.max(
    voiceFrom + 1,
    durationInFrames - SHORTS_CROSSFADE_FRAMES,
  );
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textOpacity = enter * exit;

  // Dissolve through dark so dissimilar plates do not ghost faces.
  const exitDark = interpolate(
    frame,
    [
      Math.max(0, durationInFrames - SHORTS_CROSSFADE_FRAMES),
      durationInFrames,
    ],
    [0, 0.92],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const enterDark = isFirst
    ? 0
    : interpolate(frame, [0, SHORTS_CROSSFADE_FRAMES], [0.92, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const bridgeDark = Math.max(exitDark, enterDark);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080C" }}>
      <KenBurnsImage
        srcPath={beat.imagePath}
        direction={
          beat.isInterlude ? "drift" : kenBurnsForBeatIndex(beat.beatIndex)
        }
        durationInFrames={durationInFrames}
        // True 9:16 Shorts plates → full-bleed cover (same feel as long-form).
        // Landscape-only fallback → blur-fill so edge subjects are not cropped out.
        fit={isShortsVerticalPlate(beat.imagePath) ? "cover" : "blur-fill"}
        vignette={beat.isInterlude ? 0.62 : 0.5}
        dim={beat.isInterlude ? 0.36 : 0.28}
        motionAmount={beat.isInterlude ? 0.3 : 0.45}
        motionEase="decelerate"
      />
      {bridgeDark > 0.01 ? (
        <AbsoluteFill
          style={{ backgroundColor: `rgba(5, 8, 12, ${bridgeDark})` }}
        />
      ) : null}
      {hasNarration ? (
        <NarrationCue
          name={`Short-${beat.id}`}
          srcPath={narrationAudioPublicPath(slug, beat.narrationFile!)}
          from={voiceFrom}
          durationInFrames={beat.narrationDurationFrames!}
        />
      ) : null}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingLeft: 48,
          paddingRight: 48,
          paddingBottom: 150,
          opacity: textOpacity,
        }}
      >
        <SyncedNarrationText
          text={beat.text}
          narrationDurationFrames={
            hasNarration ? beat.narrationDurationFrames : null
          }
          fromFrame={voiceFrom}
          captions={captions.length > 0 ? captions : undefined}
          fontSize={44}
          lineHeight={1.45}
          style={{ maxWidth: 960, textAlign: "center" }}
        />
      </AbsoluteFill>
      {showHook ? <HookOverlay hook={hook} /> : null}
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
            opacity: 0.92,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 44,
            lineHeight: 1.22,
            textAlign: "center",
            textShadow: "0 2px 20px rgba(0, 0, 0, 0.5)",
          }}
        >
          Watch the full Quiet Half-Hour tonight
        </p>
        <p
          style={{
            margin: 0,
            color: CREAM_TEXT,
            opacity: 0.55,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 24,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          30 minutes · story, prayer, night song
        </p>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Native Remotion 9:16 story Short (not a crop of the long-form MP4).
 * Job: stop the scroll → feel the resolve → send parents to the full
 * Quiet Half-Hour. Prefers `images/shorts/` 9:16 plates when present.
 */
export const StoryShort: React.FC<StoryShortProps> = ({
  slug,
  hook,
  ctaSec = SHORTS_CTA_SEC_DEFAULT,
  beats,
  bedPath,
  bedAvailable,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const storyFrames = shortsStoryFramesAfterCrossfades(
    beats.map((b) => b.durationSec),
    fps,
  );
  const ctaFrames = Math.max(1, Math.round(ctaSec * fps));
  const fadeFrames = Math.min(
    storyFrames - 1,
    Math.max(1, Math.round(SHORTS_CTA_FADE_SEC * fps)),
  );
  const ctaFrom = Math.max(0, storyFrames - fadeFrames);

  const storyOpacity = interpolate(
    frame,
    [Math.max(0, storyFrames - fadeFrames), storyFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const bedVolume = interpolate(
    frame,
    [
      0,
      Math.round(1.5 * fps),
      Math.max(0, storyFrames - fadeFrames),
      storyFrames,
    ],
    [0.2, MUSIC_DUCKED, MUSIC_DUCKED, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (beats.length === 0) {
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
        No Shorts beats for this episode.
      </AbsoluteFill>
    );
  }

  const seriesChildren: React.ReactNode[] = [];
  beats.forEach((beat, index) => {
    const durationInFrames = Math.max(1, Math.round(beat.durationSec * fps));
    if (index > 0) {
      seriesChildren.push(
        <TransitionSeries.Transition
          key={`fade-${beat.id}`}
          presentation={fade()}
          timing={FadeTiming}
        />,
      );
    }
    seriesChildren.push(
      <TransitionSeries.Sequence
        key={beat.id}
        name={beat.id}
        durationInFrames={durationInFrames}
      >
        <VerticalBeat
          slug={slug}
          beat={beat}
          durationInFrames={durationInFrames}
          showHook={index === 0}
          isFirst={index === 0}
          hook={hook}
        />
      </TransitionSeries.Sequence>,
    );
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080C" }}>
      <AbsoluteFill style={{ opacity: storyOpacity }}>
        <TransitionSeries>{seriesChildren}</TransitionSeries>
        <SafeAudio
          name="ShortsBed"
          srcPath={bedPath || MASTER_AUDIO_PATHS.intro}
          available={bedAvailable}
          volume={bedVolume}
        />
      </AbsoluteFill>
      <Sequence from={ctaFrom} durationInFrames={ctaFrames} name="QuietMarkCta">
        <QuietMarkCta fadeInFrames={fadeFrames} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Stub beat for Remotion defaultProps (Studio extractable). */
export const emptyShortsBeat = (): ShortsBeat => ({
  id: "stub",
  beatIndex: 0,
  imagePath: "episodes/ep-01-peace-be-still/images/07-peace-be-still.jpg",
  text: "",
  durationSec: 1,
  narrationFile: null,
  narrationDurationFrames: null,
  isInterlude: false,
  captions: [],
});

export const shortsStorySec = (beats: ShortsBeat[]): number =>
  Math.max(
    1,
    beats.reduce((sum, b) => sum + b.durationSec, 0),
  );

export { FPS };
