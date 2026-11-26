import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { DimBackground } from "./components/DimBackground";
import { LullabyAudio } from "./components/LullabyAudio";
import { PrayerCard } from "./components/PrayerCard";
import { SafeAudio } from "./components/SafeAudio";
import { StoryCard } from "./components/StoryCard";
import { SyncedNarrationText } from "./components/SyncedNarrationText";
import {
  CREAM_TEXT,
  CROSSFADE_FRAMES,
  LULLABY_FINAL_DIM_SEC,
  MASTER_AUDIO_DEMO_MODE,
  MUSIC_DUCKED,
  MUSIC_FULL,
  MUSIC_PRAYER,
  MUSIC_STORY_BED,
  PRAYER_DURATION_SEC,
  TOTAL_DURATION_SEC,
  VO_VOLUME,
} from "./constants/timeline";
import { getLullabyLyrics } from "./data/lullabyLyrics";
import {
  interludeBedPublicPath,
  listStorySegments,
  resolveLullabyDurationInFrames,
  type EpisodeConfig,
  type InterludeBedId,
  type StoryBeat,
} from "./types/episode";
import type {
  NarrationAvailability,
  NarrationDurations,
} from "./types/narration";
import { narrationAudioPublicPath } from "./types/narration";
import { bedVolumeForScene, sceneEdgeGain } from "./utils/audioEnvelope";
import { resolveSceneDurations } from "./utils/narrationTiming";

export type AudioAvailability = {
  intro: boolean;
  prayer: boolean;
  lullaby: boolean;
  midStory: boolean;
  interludeBeds: Record<InterludeBedId, boolean>;
  narration: NarrationAvailability;
};

export type NightDevotionalProps = {
  slug: string;
  episode: EpisodeConfig;
  audio: AudioAvailability;
  narration: NarrationDurations | null;
};

const MASTER = {
  intro: "assets/master/intro.mp3",
  prayer: "assets/master/prayer.mp3",
  lullaby: (variation: 1 | 2 | 3) => `assets/master/lullaby-${variation}.mp3`,
} as const;

/** Shared ep-01 atmosphere stills (Ken Burns beds for non-story scenes). */
const ATMOSPHERE = {
  twilight: "episodes/ep01/images/atmosphere-twilight.jpg",
  candlelight: "episodes/ep01/images/atmosphere-candlelight.jpg",
  sleep: "episodes/ep01/images/atmosphere-sleep.jpg",
} as const;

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
  musicAvailable: boolean;
  verseAvailable: boolean;
  verseFile: string | null;
  verseSpokenText: string | null;
  verseDurationFrames: number | null;
  durationInFrames: number;
}> = ({
  slug,
  episode,
  musicAvailable,
  verseAvailable,
  verseFile,
  verseSpokenText,
  verseDurationFrames,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const musicVolume = bedVolumeForScene(frame, durationInFrames, {
    narrationActive: verseAvailable,
    voDurationFrames: verseDurationFrames,
    peakWhenFull: MUSIC_FULL,
    peakWhenDucked: MUSIC_DUCKED,
  });

  return (
    <AbsoluteFill>
      <DimBackground
        mode="twilight"
        atmospherePath={ATMOSPHERE.twilight}
        kenBurnsDirection="zoom-in"
        sequenceDurationInFrames={durationInFrames}
      />
      <SafeAudio
        name="IntroMusic"
        srcPath={MASTER.intro}
        available={musicAvailable}
        volume={musicVolume}
        loop={MASTER_AUDIO_DEMO_MODE}
        durationInFrames={durationInFrames}
      />
      {verseAvailable && verseFile ? (
        <SafeAudio
          name="VerseNarration"
          srcPath={narrationAudioPublicPath(slug, verseFile)}
          available
          volume={VO_VOLUME}
          durationInFrames={durationInFrames}
        />
      ) : null}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "96px 160px",
          textAlign: "center",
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
            Kingdom Night Devotional · Episode{" "}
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
  durationInFrames: number;
  /** Soft bed under story VO. Interludes must not use the story intro bed. */
  bedSrc: string;
  bedAvailable: boolean;
  trimBefore?: number;
  beatIndex?: number;
}> = ({
  slug,
  beat,
  label,
  narrationAvailable,
  narrationFile,
  narrationDurationFrames,
  durationInFrames,
  bedSrc,
  bedAvailable,
  trimBefore,
  beatIndex = 0,
}) => {
  const frame = useCurrentFrame();
  const isInterlude = beat.kind === "interlude";
  const musicVolume = bedVolumeForScene(frame, durationInFrames, {
    narrationActive: narrationAvailable,
    voDurationFrames: narrationDurationFrames,
    peakWhenFull: MUSIC_STORY_BED,
    peakWhenDucked: MUSIC_DUCKED,
  });

  return (
    <AbsoluteFill>
      <DimBackground mode={isInterlude ? "candlelight" : "storybook"} />
      <SafeAudio
        name={isInterlude ? "InterludeBed" : "StoryBed"}
        srcPath={bedSrc}
        available={bedAvailable}
        volume={musicVolume}
        loop={MASTER_AUDIO_DEMO_MODE}
        durationInFrames={durationInFrames}
        trimBefore={trimBefore}
      />
      {narrationAvailable && narrationFile ? (
        <SafeAudio
          name="StoryNarration"
          srcPath={narrationAudioPublicPath(slug, narrationFile)}
          available
          volume={VO_VOLUME}
          durationInFrames={durationInFrames}
        />
      ) : null}
      <StoryCard
        text={beat.text}
        imagePath={beat.imagePath}
        label={label}
        durationInFrames={durationInFrames}
        beatIndex={beatIndex}
        kenBurnsDirection={isInterlude ? "drift" : undefined}
        vignette={isInterlude ? 0.78 : undefined}
        dim={isInterlude ? 0.55 : undefined}
        narrationDurationFrames={
          narrationAvailable ? narrationDurationFrames : null
        }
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
  bedAvailable: boolean;
  durationInFrames: number;
  trimBefore?: number;
}> = ({
  slug,
  episode,
  narrationAvailable,
  narrationFile,
  narrationDurationFrames,
  bedAvailable,
  durationInFrames,
  trimBefore,
}) => {
  const cue = episode.midStoryCue;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const musicVolume = bedVolumeForScene(frame, durationInFrames, {
    narrationActive: narrationAvailable,
    voDurationFrames: narrationDurationFrames,
    peakWhenFull: MUSIC_STORY_BED,
    peakWhenDucked: MUSIC_DUCKED,
  });

  return (
    <AbsoluteFill>
      <DimBackground mode="candlelight" />
      <SafeAudio
        name="InterludeBed"
        srcPath={interludeBedPublicPath(cue.bed)}
        available={bedAvailable}
        volume={musicVolume}
        loop={MASTER_AUDIO_DEMO_MODE}
        durationInFrames={durationInFrames}
        trimBefore={
          trimBefore ??
          (cue.trimBeforeSec ? Math.round(cue.trimBeforeSec * fps) : undefined)
        }
      />
      {narrationAvailable && narrationFile ? (
        <SafeAudio
          name="MidStoryNarration"
          srcPath={narrationAudioPublicPath(slug, narrationFile)}
          available
          volume={VO_VOLUME}
          durationInFrames={durationInFrames}
        />
      ) : null}
      <StoryCard
        text={cue.text}
        imagePath={cue.imagePath}
        label="Interlude"
        durationInFrames={durationInFrames}
        beatIndex={4}
        kenBurnsDirection="zoom-out"
        vignette={0.78}
        dim={0.55}
        narrationDurationFrames={
          narrationAvailable ? narrationDurationFrames : null
        }
      />
    </AbsoluteFill>
  );
};

const PrayerScene: React.FC<{
  audioAvailable: boolean;
  durationInFrames: number;
}> = ({ audioAvailable, durationInFrames }) => {
  const frame = useCurrentFrame();
  const musicVolume =
    sceneEdgeGain(frame, durationInFrames) * MUSIC_PRAYER;

  return (
    <AbsoluteFill>
      <DimBackground mode="candlelight" />
      <SafeAudio
        name="Prayer"
        srcPath={MASTER.prayer}
        available={audioAvailable}
        volume={musicVolume}
        loop={MASTER_AUDIO_DEMO_MODE}
        durationInFrames={durationInFrames}
      />
      <PrayerCard
        atmospherePath={ATMOSPHERE.candlelight}
        durationInFrames={durationInFrames}
      />
    </AbsoluteFill>
  );
};

const LullabyScene: React.FC<{
  episode: EpisodeConfig;
  audioAvailable: boolean;
  durationInFrames: number;
}> = ({ episode, audioAvailable, durationInFrames }) => {
  const { fps } = useVideoConfig();
  const lullabyPath = MASTER.lullaby(episode.lullabyVariation);
  const lyrics = getLullabyLyrics(episode.lullabyVariation);

  return (
    <AbsoluteFill>
      <DimBackground
        mode="sleep"
        lyrics={lyrics}
        sequenceDurationInFrames={durationInFrames}
        atmospherePath={ATMOSPHERE.sleep}
        kenBurnsDirection="drift"
      />
      <LullabyAudio
        srcPath={lullabyPath}
        available={audioAvailable}
        durationInFrames={durationInFrames}
        fps={fps}
        variation={episode.lullabyVariation}
      />
    </AbsoluteFill>
  );
};

/**
 * Full night-devotional timeline with optional Kokoro narration + ducked beds.
 * Section music uses edge fades (matched to TransitionSeries) so intro→story,
 * story→prayer, and prayer→lullaby crossfade calmly; lullaby loops crossfade.
 */
export const NightDevotional: React.FC<NightDevotionalProps> = ({
  slug,
  episode,
  audio,
  narration,
}) => {
  const { fps } = useVideoConfig();
  const timing = resolveSceneDurations(episode, narration);
  const narrAvail = audio.narration ?? emptyNarrationAvailability(episode);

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
      musicAvailable={audio.intro}
      verseAvailable={narrAvail.verse}
      verseFile={narration?.verse.file ?? null}
      verseSpokenText={narration?.verse.text ?? null}
      verseDurationFrames={narration?.verse.durationFrames ?? null}
      durationInFrames={introFrames}
    />,
  );

  const storyBed = (beat: StoryBeat): { src: string; available: boolean; trimBefore?: number } => {
    if (beat.kind === "interlude") {
      if (!beat.bed) {
        throw new Error("Interlude beat is missing a music bed.");
      }
      return {
        src: interludeBedPublicPath(beat.bed),
        available: audio.interludeBeds[beat.bed],
        trimBefore: beat.trimBeforeSec
          ? Math.round(beat.trimBeforeSec * fps)
          : undefined,
      };
    }
    return { src: MASTER.intro, available: audio.intro };
  };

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
          bedAvailable={audio.interludeBeds[episode.midStoryCue.bed]}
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
    const frames = Math.round(
      (part[segment.beatIndex] ?? segment.beat.durationSec) * fps,
    );
    const bed = storyBed(segment.beat);
    pushScene(
      segment.name,
      frames,
      <StoryBeatScene
        slug={slug}
        beat={segment.beat}
        label={segment.beat.kind === "interlude" ? "Interlude" : "Story"}
        narrationAvailable={Boolean(available[segment.beatIndex])}
        narrationFile={clips?.[segment.beatIndex]?.file ?? null}
        narrationDurationFrames={
          clips?.[segment.beatIndex]?.durationFrames ?? null
        }
        durationInFrames={frames}
        bedSrc={bed.src}
        bedAvailable={bed.available}
        trimBefore={bed.trimBefore}
        beatIndex={segment.beatIndex}
      />,
    );
  });

  pushScene(
    "Prayer",
    prayerFrames,
    <PrayerScene
      audioAvailable={audio.prayer}
      durationInFrames={prayerFrames}
    />,
  );

  pushScene(
    "Lullaby",
    lullabyFrames,
    <LullabyScene
      episode={episode}
      audioAvailable={audio.lullaby}
      durationInFrames={lullabyFrames}
    />,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <TransitionSeries>{scenes}</TransitionSeries>
    </AbsoluteFill>
  );
};
