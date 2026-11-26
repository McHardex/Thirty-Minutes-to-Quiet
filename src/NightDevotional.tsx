import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { DimBackground } from "./components/DimBackground";
import { LullabyAudio } from "./components/LullabyAudio";
import { PrayerCard } from "./components/PrayerCard";
import { SafeAudio } from "./components/SafeAudio";
import { StoryCard } from "./components/StoryCard";
import {
  CREAM_TEXT,
  CROSSFADE_FRAMES,
  LULLABY_DURATION_SEC,
  MASTER_AUDIO_DEMO_MODE,
  PRAYER_DURATION_SEC,
} from "./constants/timeline";
import { getLullabyLyrics } from "./data/lullabyLyrics";
import type { EpisodeConfig, StoryBeat } from "./types/episode";
import type {
  NarrationAvailability,
  NarrationDurations,
} from "./types/narration";
import { narrationAudioPublicPath } from "./types/narration";
import { resolveSceneDurations } from "./utils/narrationTiming";

export type AudioAvailability = {
  intro: boolean;
  prayer: boolean;
  lullaby: boolean;
  midStory: boolean;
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

/** Soft duck under spoken VO so beds stay warm, not competing. */
const MUSIC_DUCKED = 0.22;
const MUSIC_FULL = 0.85;
const VO_VOLUME = 1;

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
  durationInFrames: number;
}> = ({
  slug,
  episode,
  musicAvailable,
  verseAvailable,
  verseFile,
  durationInFrames,
}) => {
  const musicVolume = verseAvailable ? MUSIC_DUCKED : MUSIC_FULL;

  return (
    <AbsoluteFill>
      <DimBackground mode="twilight" />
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
            }}
          >
            {episode.title}
          </h1>
          <p
            style={{
              margin: "0 0 18px",
              color: CREAM_TEXT,
              opacity: 0.7,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 28,
            }}
          >
            {episode.verse.reference}
          </p>
          <p
            style={{
              margin: 0,
              color: CREAM_TEXT,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 40,
              lineHeight: 1.45,
            }}
          >
            {episode.verse.text}
          </p>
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
  durationInFrames: number;
  /** Soft bed under story VO (intro master). */
  bedAvailable: boolean;
}> = ({
  slug,
  beat,
  label,
  narrationAvailable,
  narrationFile,
  durationInFrames,
  bedAvailable,
}) => {
  const musicVolume = narrationAvailable ? MUSIC_DUCKED : 0.45;

  return (
    <AbsoluteFill>
      <DimBackground mode="storybook" />
      <SafeAudio
        name="StoryBed"
        srcPath={MASTER.intro}
        available={bedAvailable}
        volume={musicVolume}
        loop={MASTER_AUDIO_DEMO_MODE}
        durationInFrames={durationInFrames}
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
      <StoryCard text={beat.text} imagePath={beat.imagePath} label={label} />
    </AbsoluteFill>
  );
};

const MidStoryScene: React.FC<{
  slug: string;
  episode: EpisodeConfig;
  narrationAvailable: boolean;
  narrationFile: string | null;
  bedAvailable: boolean;
  durationInFrames: number;
}> = ({
  slug,
  episode,
  narrationAvailable,
  narrationFile,
  bedAvailable,
  durationInFrames,
}) => {
  const cue = episode.midStoryCue;
  const musicVolume = narrationAvailable ? MUSIC_DUCKED : 0.4;

  return (
    <AbsoluteFill>
      <DimBackground mode="storybook" />
      <SafeAudio
        name="MidStoryBed"
        srcPath={MASTER.intro}
        available={bedAvailable}
        volume={musicVolume}
        loop={MASTER_AUDIO_DEMO_MODE}
        durationInFrames={durationInFrames}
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
      <StoryCard text={cue.text} imagePath={cue.imagePath} label="Interlude" />
    </AbsoluteFill>
  );
};

const PrayerScene: React.FC<{ audioAvailable: boolean }> = ({
  audioAvailable,
}) => {
  return (
    <AbsoluteFill>
      <DimBackground mode="candlelight" />
      <SafeAudio
        name="Prayer"
        srcPath={MASTER.prayer}
        available={audioAvailable}
        volume={0.8}
        loop={MASTER_AUDIO_DEMO_MODE}
      />
      <PrayerCard />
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
      />
      <LullabyAudio
        srcPath={lullabyPath}
        available={audioAvailable}
        durationInFrames={durationInFrames}
        fps={fps}
      />
    </AbsoluteFill>
  );
};

/**
 * Full night-devotional timeline with optional Kokoro narration + ducked beds.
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
  const lullabyFrames = Math.round(LULLABY_DURATION_SEC * fps);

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
      durationInFrames={introFrames}
    />,
  );

  episode.storyPart1.forEach((beat, index) => {
    const frames = Math.round((timing.storyPart1[index] ?? beat.durationSec) * fps);
    pushScene(
      `Story1-${index + 1}`,
      frames,
      <StoryBeatScene
        slug={slug}
        beat={beat}
        label="Story"
        narrationAvailable={Boolean(narrAvail.storyPart1[index])}
        narrationFile={narration?.storyPart1[index]?.file ?? null}
        durationInFrames={frames}
        bedAvailable={audio.intro}
      />,
    );
  });

  const midFrames = Math.round(timing.midStoryCue * fps);
  pushScene(
    "MidStory",
    midFrames,
    <MidStoryScene
      slug={slug}
      episode={episode}
      narrationAvailable={narrAvail.midStoryCue}
      narrationFile={narration?.midStoryCue.file ?? null}
      bedAvailable={audio.intro}
      durationInFrames={midFrames}
    />,
  );

  episode.storyPart2.forEach((beat, index) => {
    const frames = Math.round((timing.storyPart2[index] ?? beat.durationSec) * fps);
    pushScene(
      `Story2-${index + 1}`,
      frames,
      <StoryBeatScene
        slug={slug}
        beat={beat}
        label="Story"
        narrationAvailable={Boolean(narrAvail.storyPart2[index])}
        narrationFile={narration?.storyPart2[index]?.file ?? null}
        durationInFrames={frames}
        bedAvailable={audio.intro}
      />,
    );
  });

  pushScene(
    "Prayer",
    prayerFrames,
    <PrayerScene audioAvailable={audio.prayer} />,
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
