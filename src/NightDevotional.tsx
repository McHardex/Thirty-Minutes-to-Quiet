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
  INTRO_DURATION_SEC,
  LULLABY_DURATION_SEC,
  PRAYER_DURATION_SEC,
} from "./constants/timeline";
import { getLullabyLyrics } from "./data/lullabyLyrics";
import type { EpisodeConfig, StoryBeat } from "./types/episode";

export type AudioAvailability = {
  intro: boolean;
  prayer: boolean;
  lullaby: boolean;
  midStory: boolean;
};

export type NightDevotionalProps = {
  episode: EpisodeConfig;
  audio: AudioAvailability;
};

const MASTER = {
  intro: "assets/master/intro.mp3",
  prayer: "assets/master/prayer.mp3",
  lullaby: (variation: 1 | 2 | 3) => `assets/master/lullaby-${variation}.mp3`,
} as const;

const FadeTiming = linearTiming({ durationInFrames: CROSSFADE_FRAMES });

const IntroScene: React.FC<{
  episode: EpisodeConfig;
  audioAvailable: boolean;
}> = ({ episode, audioAvailable }) => {
  return (
    <AbsoluteFill>
      <DimBackground mode="twilight" />
      <SafeAudio
        name="Intro"
        srcPath={MASTER.intro}
        available={audioAvailable}
        volume={0.85}
      />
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
  beat: StoryBeat;
  label?: string;
}> = ({ beat, label }) => {
  return (
    <AbsoluteFill>
      <DimBackground mode="storybook" />
      <StoryCard text={beat.text} imagePath={beat.imagePath} label={label} />
    </AbsoluteFill>
  );
};

const MidStoryScene: React.FC<{
  episode: EpisodeConfig;
  audioAvailable: boolean;
}> = ({ episode, audioAvailable }) => {
  const { fps } = useVideoConfig();
  const cue = episode.midStoryCue;

  return (
    <AbsoluteFill>
      <DimBackground mode="storybook" />
      <StoryCard
        text="A quiet moment in the story…"
        imagePath={cue.imagePath}
        label="Interlude"
      />
      <SafeAudio
        name="MidStoryCue"
        srcPath={cue.audioPath}
        available={audioAvailable}
        durationInFrames={Math.round(cue.durationSec * fps)}
        volume={0.8}
      />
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
 * Full night-devotional timeline with master audio + sing-along lullaby lyrics.
 */
export const NightDevotional: React.FC<NightDevotionalProps> = ({
  episode,
  audio,
}) => {
  const { fps } = useVideoConfig();

  const introFrames = Math.round(INTRO_DURATION_SEC * fps);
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
    <IntroScene episode={episode} audioAvailable={audio.intro} />,
  );

  episode.storyPart1.forEach((beat, index) => {
    pushScene(
      `Story1-${index + 1}`,
      Math.round(beat.durationSec * fps),
      <StoryBeatScene beat={beat} label="Story" />,
    );
  });

  pushScene(
    "MidStory",
    Math.round(episode.midStoryCue.durationSec * fps),
    <MidStoryScene episode={episode} audioAvailable={audio.midStory} />,
  );

  episode.storyPart2.forEach((beat, index) => {
    pushScene(
      `Story2-${index + 1}`,
      Math.round(beat.durationSec * fps),
      <StoryBeatScene beat={beat} label="Story" />,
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
