import React from "react";
import type { Caption } from "@remotion/captions";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { DimBackground } from "./components/DimBackground";
import { LullabyLyrics } from "./components/LullabyLyrics";
import { MusicBedTrack } from "./components/MusicBedTrack";
import { NarrationCue } from "./components/NarrationCue";
import { PrayerCard } from "./components/PrayerCard";
import { QuietMark } from "./components/QuietMark";
import { StoryCard } from "./components/StoryCard";
import { SyncedNarrationText } from "./components/SyncedNarrationText";
import {
  CREAM_TEXT,
  CROSSFADE_FRAMES,
  LULLABY_FINAL_DIM_SEC,
  OPENING_FADE_SEC,
  OPENING_VO_DELAY_SEC,
  PRAYER_DURATION_SEC,
  TOTAL_DURATION_SEC,
  ASIDE_VO_VOLUME,
  VO_LEAD_IN_SEC,
} from "./constants/timeline";
import { YOUTUBE_BRAND } from "./timeline/youtubeMeta";
import { getLullabyLyrics } from "./data/lullabyLyrics";
import {
  listStorySegments,
  resolveLullabyDurationInFrames,
  resolveSleepLullabyTitle,
  type EpisodeConfig,
  type InterludeBedId,
  type StoryBeat,
} from "./types/episode";
import type {
  NarrationAvailability,
  NarrationDurations,
} from "./types/narration";
import { narrationAudioPublicPath } from "./types/narration";
import type { WordCaptionBundle } from "./types/wordCaptions";
import { storyPartCaptionKey } from "./types/wordCaptions";
import { resolveSceneDurations } from "./utils/narrationTiming";

export type AudioAvailability = {
  intro: boolean;
  prayer: boolean;
  lullaby: boolean;
  midStory: boolean;
  interludeBeds: Record<InterludeBedId, boolean>;
  narration: NarrationAvailability;
  /** Per-file presence for an episode night-song sequence. */
  files?: Readonly<Record<string, boolean>>;
};

export type QuietHalfHourProps = {
  slug: string;
  episode: EpisodeConfig;
  audio: AudioAvailability;
  narration: NarrationDurations | null;
  /** Speech-aligned karaoke captions from word-captions.json (intro/story only). */
  wordCaptions?: WordCaptionBundle | null;
};

const FadeTiming = linearTiming({ durationInFrames: CROSSFADE_FRAMES });

const emptyNarrationAvailability = (
  episode: EpisodeConfig,
): NarrationAvailability => ({
  verse: false,
  storyPart1: episode.storyPart1.map(() => false),
  midStoryCue: false,
  storyPart2: episode.storyPart2.map(() => false),
});

const IntroScene: React.FC<{
  slug: string;
  episode: EpisodeConfig;
  verseAvailable: boolean;
  verseFile: string | null;
  verseSpokenText: string | null;
  verseDurationFrames: number | null;
  verseCaptions?: Caption[];
  durationInFrames: number;
}> = ({
  slug,
  episode,
  verseAvailable,
  verseFile,
  verseSpokenText,
  verseDurationFrames,
  verseCaptions,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = Math.round(OPENING_FADE_SEC * fps);
  // Episode 5 captions place the verse at the shared 2.5s lead. The other
  // episodes keep the shorter opening delay. Speech and the highlight share
  // this frame so “Luke 2:7” lights with the spoken word and the srt cue.
  const verseLeadSec =
    slug === "ep-05-baby-jesus-and-the-three-gifts"
      ? VO_LEAD_IN_SEC
      : OPENING_VO_DELAY_SEC;
  const verseFrom = Math.round(verseLeadSec * fps);
  const textOpacity = interpolate(
    frame,
    [
      0,
      fadeIn,
      Math.max(fadeIn + 1, durationInFrames - CROSSFADE_FRAMES),
      Math.max(fadeIn + 2, durationInFrames - 1),
    ],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill>
      <DimBackground
        mode="twilight"
        atmospherePath={episode.atmosphere.twilight}
        kenBurnsDirection="zoom-in"
        sequenceDurationInFrames={durationInFrames}
      />
      {verseAvailable && verseFile && verseDurationFrames ? (
        <NarrationCue
          name="VerseNarration"
          srcPath={narrationAudioPublicPath(slug, verseFile)}
          from={verseFrom}
          durationInFrames={verseDurationFrames}
        />
      ) : null}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "96px 160px",
          textAlign: "center",
          opacity: textOpacity,
        }}
      >
        <div style={{ maxWidth: 1400 }}>
          <p
            style={{
              margin: 0,
              color: CREAM_TEXT,
              opacity: 0.55,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 26,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              textShadow: "0 2px 20px rgba(0, 0, 0, 0.5)",
            }}
          >
            Quiet Half-Hour · Episode{" "}
            {String(episode.episodeNumber).padStart(2, "0")}
          </p>
          <h1
            style={{
              margin: "28px 0 36px",
              color: CREAM_TEXT,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 88,
              fontWeight: 400,
              lineHeight: 1.1,
              textShadow: "0 4px 32px rgba(0, 0, 0, 0.55)",
            }}
          >
            {episode.title}
          </h1>
          {/*
            Verse VO includes reference + body (see durations.json). Karaoke
            spans the spoken clip; title stays static as the brand signal.
          */}
          <SyncedNarrationText
            text={
              verseSpokenText ??
              `${episode.verse.reference}. ${episode.verse.text}`
            }
            narrationDurationFrames={
              verseAvailable ? verseDurationFrames : null
            }
            fromFrame={verseFrom}
            captions={verseCaptions}
            fontSize={40}
            lineHeight={1.45}
            style={{ maxWidth: 1200, margin: "0 auto" }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const StoryBeatScene: React.FC<{
  slug: string;
  beat: StoryBeat;
  label?: string;
  narrationAvailable: boolean;
  narrationFile: string | null;
  narrationDurationFrames: number | null;
  narrationFromFrame: number;
  narrationCaptions?: Caption[];
  /** Aside cues are quieter than the story voice. */
  narrationLevel?: number;
  durationInFrames: number;
  beatIndex?: number;
  /** Story part 2 (and late quiet beats) settle darker/slower before prayer. */
  settleTowardSleep?: boolean;
}> = ({
  slug,
  beat,
  label,
  narrationAvailable,
  narrationFile,
  narrationDurationFrames,
  narrationFromFrame,
  narrationCaptions,
  narrationLevel,
  durationInFrames,
  beatIndex = 0,
  settleTowardSleep = false,
}) => {
  const isInterlude = beat.kind === "interlude";
  const silentQuiet = isInterlude && !beat.text.trim();
  const late = settleTowardSleep;
  const kenBurnsDirection = isInterlude
    ? "drift"
    : late
      ? "zoom-out"
      : undefined;
  // Silent quiet beats: deeper dim + slower drift so they read as ambience, not story.
  const vignette = isInterlude
    ? late
      ? silentQuiet
        ? 0.9
        : 0.86
      : silentQuiet
        ? 0.84
        : 0.78
    : late
      ? 0.74
      : undefined;
  const dim = isInterlude
    ? late
      ? silentQuiet
        ? 0.72
        : 0.64
      : silentQuiet
        ? 0.62
        : 0.55
    : late
      ? 0.5
      : undefined;
  const motionAmount = late
    ? isInterlude
      ? silentQuiet
        ? 0.32
        : 0.45
      : 0.62
    : isInterlude && silentQuiet
      ? 0.55
      : 1;

  return (
    <AbsoluteFill>
      <DimBackground mode={isInterlude ? "candlelight" : "storybook"} />
      {narrationAvailable && narrationFile && narrationDurationFrames ? (
        <NarrationCue
          name="StoryNarration"
          srcPath={narrationAudioPublicPath(slug, narrationFile)}
          from={narrationFromFrame}
          durationInFrames={narrationDurationFrames}
          level={narrationLevel}
        />
      ) : null}
      <StoryCard
        text={beat.text}
        imagePath={beat.imagePath}
        label={label}
        durationInFrames={durationInFrames}
        beatIndex={beatIndex}
        kenBurnsDirection={kenBurnsDirection}
        vignette={vignette}
        dim={dim}
        motionAmount={motionAmount}
        narrationDurationFrames={
          narrationAvailable ? narrationDurationFrames : null
        }
        narrationFromFrame={narrationFromFrame}
        captions={narrationCaptions}
      />
    </AbsoluteFill>
  );
};

const MidStoryScene: React.FC<{
  slug: string;
  episode: EpisodeConfig;
  narrationAvailable: boolean;
  narrationFile: string | null;
  narrationDurationFrames: number | null;
  narrationFromFrame: number;
  narrationCaptions?: Caption[];
  narrationLevel?: number;
  durationInFrames: number;
}> = ({
  slug,
  episode,
  narrationAvailable,
  narrationFile,
  narrationDurationFrames,
  narrationFromFrame,
  narrationCaptions,
  narrationLevel,
  durationInFrames,
}) => {
  const cue = episode.midStoryCue;
  const silentQuiet = !cue.text.trim();

  return (
    <AbsoluteFill>
      <DimBackground mode="candlelight" />
      {narrationAvailable && narrationFile && narrationDurationFrames ? (
        <NarrationCue
          name="MidStoryNarration"
          srcPath={narrationAudioPublicPath(slug, narrationFile)}
          from={narrationFromFrame}
          durationInFrames={narrationDurationFrames}
          level={narrationLevel}
        />
      ) : null}
      <StoryCard
        text={cue.text}
        imagePath={cue.imagePath}
        durationInFrames={durationInFrames}
        beatIndex={4}
        kenBurnsDirection="drift"
        vignette={silentQuiet ? 0.9 : 0.84}
        dim={silentQuiet ? 0.7 : 0.6}
        motionAmount={silentQuiet ? 0.35 : 0.5}
        narrationDurationFrames={
          narrationAvailable ? narrationDurationFrames : null
        }
        narrationFromFrame={narrationFromFrame}
        captions={narrationCaptions}
      />
    </AbsoluteFill>
  );
};

const PrayerScene: React.FC<{
  episode: EpisodeConfig;
  durationInFrames: number;
}> = ({ episode, durationInFrames }) => {
  return (
    <AbsoluteFill>
      <DimBackground mode="candlelight" />
      <PrayerCard
        atmospherePath={episode.atmosphere.candlelight}
        durationInFrames={durationInFrames}
      />
    </AbsoluteFill>
  );
};

/**
 * True end card — last ~30s of the 30:00 night only.
 * QuietMark + channel name on near-black; no intro mark, no corner watermark.
 */
const SoftEndCard: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Absolute end of the composition (~29:30–30:00), not the soft-fade chapter start.
  const appearAt = Math.max(0, durationInFrames - Math.round(30 * fps));
  const fadeInEnd = Math.min(durationInFrames - 2, appearAt + Math.round(5 * fps));
  const holdEnd = Math.max(fadeInEnd + 1, durationInFrames - Math.round(5 * fps));
  const fadeOutEnd = Math.max(holdEnd + 1, durationInFrames - 1);

  const opacity = interpolate(
    frame,
    [appearAt, fadeInEnd, holdEnd, fadeOutEnd],
    [0, 0.9, 0.9, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (opacity <= 0.01) {
    return null;
  }

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <QuietMark
          size={104}
          opacity={1}
          label={YOUTUBE_BRAND.channelName}
          labelFontSize={26}
        />
        <p
          style={{
            margin: "14px 0 0",
            color: CREAM_TEXT,
            opacity: 0.55,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 20,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            textShadow: "0 2px 16px rgba(0, 0, 0, 0.5)",
          }}
        >
          {YOUTUBE_BRAND.ritualShort}
        </p>
      </div>
    </AbsoluteFill>
  );
};

const LullabyScene: React.FC<{
  episode: EpisodeConfig;
  durationInFrames: number;
}> = ({ episode, durationInFrames }) => {
  // The lyric page already names the hymn ("Be still, my soul").
  // Do not put the ACE track title above it.
  const title = episode.sleepLullaby ? "" : resolveSleepLullabyTitle(episode);
  const lines =
    episode.sleepLullaby?.lines ?? getLullabyLyrics(episode.lullabyVariation);

  return (
    <AbsoluteFill>
      <DimBackground
        mode="sleep"
        sequenceDurationInFrames={durationInFrames}
        atmospherePath={episode.atmosphere.sleep}
        kenBurnsDirection="drift"
      />
      <LullabyLyrics
        title={title}
        lines={lines}
        sequenceDurationInFrames={durationInFrames}
      />
      <SoftEndCard durationInFrames={durationInFrames} />
    </AbsoluteFill>
  );
};

/**
 * Fixed 30:00 night. Pictures crossfade inside TransitionSeries.
 * Music is one bed track beside the series: the same file keeps playing
 * across a picture cut, and a bed change overlaps for several seconds.
 * Spoken lines start after the dissolve has settled, with a short edge fade.
 */
export const QuietHalfHour: React.FC<QuietHalfHourProps> = ({
  slug,
  episode,
  audio,
  narration,
  wordCaptions = null,
}) => {
  const { fps } = useVideoConfig();
  const timing = resolveSceneDurations(episode, narration);
  const narrAvail = audio.narration ?? emptyNarrationAvailability(episode);
  const voiceFrom = Math.round(VO_LEAD_IN_SEC * fps);
  const sceneCaptions = wordCaptions?.scenes ?? null;

  const introFrames = Math.round(timing.introSec * fps);
  const prayerFrames = Math.round(PRAYER_DURATION_SEC * fps);
  const lullabyFrames = resolveLullabyDurationInFrames(episode, {
    fps,
    introSec: timing.introSec,
    prayerSec: PRAYER_DURATION_SEC,
    crossfadeFrames: CROSSFADE_FRAMES,
    totalDurationSec: TOTAL_DURATION_SEC,
    minLullabySec: LULLABY_FINAL_DIM_SEC,
    storyPart1Sec: timing.storyPart1,
    midStoryCueSec: timing.midStoryCue,
    storyPart2Sec: timing.storyPart2,
  });

  const scenes: React.ReactNode[] = [];

  const pushScene = (
    name: string,
    durationInFrames: number,
    child: React.ReactNode,
  ) => {
    if (scenes.length > 0) {
      scenes.push(
        <TransitionSeries.Transition
          key={`fade-${name}`}
          presentation={fade()}
          timing={FadeTiming}
        />,
      );
    }
    scenes.push(
      <TransitionSeries.Sequence
        key={name}
        name={name}
        durationInFrames={durationInFrames}
      >
        {child}
      </TransitionSeries.Sequence>,
    );
  };

  pushScene(
    "Intro",
    introFrames,
    <IntroScene
      slug={slug}
      episode={episode}
      verseAvailable={narrAvail.verse}
      verseFile={narration?.verse.file ?? null}
      verseSpokenText={narration?.verse.text ?? null}
      verseDurationFrames={narration?.verse.durationFrames ?? null}
      verseCaptions={sceneCaptions?.introVerse}
      durationInFrames={introFrames}
    />,
  );

  listStorySegments(episode).forEach((segment) => {
    if (segment.kind === "midStory") {
      const frames = Math.round(timing.midStoryCue * fps);
      pushScene(
        segment.name,
        frames,
        <MidStoryScene
          slug={slug}
          episode={episode}
          narrationAvailable={narrAvail.midStoryCue}
          narrationFile={narration?.midStoryCue.file ?? null}
          narrationDurationFrames={
            narration?.midStoryCue.durationFrames ?? null
          }
          narrationFromFrame={voiceFrom}
          narrationCaptions={sceneCaptions?.midStoryCue}
          narrationLevel={ASIDE_VO_VOLUME}
          durationInFrames={frames}
        />,
      );
      return;
    }

    const part =
      segment.kind === "story1" ? timing.storyPart1 : timing.storyPart2;
    const clips =
      segment.kind === "story1" ? narration?.storyPart1 : narration?.storyPart2;
    const available =
      segment.kind === "story1"
        ? narrAvail.storyPart1
        : narrAvail.storyPart2;
    const captionPart = segment.kind === "story1" ? 1 : 2;
    const frames = Math.round(
      (part[segment.beatIndex] ?? segment.beat.durationSec) * fps,
    );
    pushScene(
      segment.name,
      frames,
      <StoryBeatScene
        slug={slug}
        beat={segment.beat}
        label={segment.beat.kind === "interlude" ? undefined : "Story"}
        narrationAvailable={Boolean(available[segment.beatIndex])}
        narrationFile={clips?.[segment.beatIndex]?.file ?? null}
        narrationDurationFrames={
          clips?.[segment.beatIndex]?.durationFrames ?? null
        }
        narrationFromFrame={voiceFrom}
        narrationLevel={
          segment.beat.kind === "interlude" ? ASIDE_VO_VOLUME : undefined
        }
        narrationCaptions={
          sceneCaptions?.[
            storyPartCaptionKey(captionPart, segment.beatIndex)
          ]
        }
        durationInFrames={frames}
        beatIndex={segment.beatIndex}
        settleTowardSleep={segment.kind === "story2"}
      />,
    );
  });

  pushScene(
    "Prayer",
    prayerFrames,
    <PrayerScene episode={episode} durationInFrames={prayerFrames} />,
  );

  pushScene(
    "Lullaby",
    lullabyFrames,
    <LullabyScene episode={episode} durationInFrames={lullabyFrames} />,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <TransitionSeries>{scenes}</TransitionSeries>
      <MusicBedTrack episode={episode} narration={narration} audio={audio} />
    </AbsoluteFill>
  );
};
