import React from "react";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { DimBackground } from "./components/DimBackground";
import { PrayerCard } from "./components/PrayerCard";
import { StoryCard } from "./components/StoryCard";
import {
  CREAM_TEXT,
  CROSSFADE_FRAMES,
  INTRO_DURATION_SEC,
  LULLABY_DURATION_SEC,
  PRAYER_DURATION_SEC,
} from "./constants/timeline";
import type { EpisodeConfig, StoryBeat } from "./types/episode";

export type NightDevotionalProps = {
  episode: EpisodeConfig;
  /** When true, attempt to play master/episode audio via staticFile. */
  enableAudio?: boolean;
};

const DEFAULT_LULLABY_LYRICS = [
  "Peace, be still — the storm has passed.",
  "Rest in the One who calms the sea.",
  "Close your eyes; His love remains.",
];

const FadeTiming = linearTiming({ durationInFrames: CROSSFADE_FRAMES });

const IntroScene: React.FC<{ episode: EpisodeConfig }> = ({ episode }) => {
  return (
    <AbsoluteFill>
      <DimBackground mode="twilight" />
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
  enableAudio: boolean;
}> = ({ episode, enableAudio }) => {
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
      {enableAudio ? (
        <Audio
          src={staticFile(cue.audioPath)}
          durationInFrames={Math.round(cue.durationSec * fps)}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const PrayerScene: React.FC = () => {
  return (
    <AbsoluteFill>
      <DimBackground mode="candlelight" />
      <PrayerCard />
    </AbsoluteFill>
  );
};

const LullabyScene: React.FC<{
  episode: EpisodeConfig;
  enableAudio: boolean;
  durationInFrames: number;
}> = ({ episode, enableAudio, durationInFrames }) => {
  const lullabyPath = `assets/master/lullaby-${episode.lullabyVariation}.mp3`;

  return (
    <AbsoluteFill>
      <DimBackground
        mode="sleep"
        lyrics={DEFAULT_LULLABY_LYRICS}
        sequenceDurationInFrames={durationInFrames}
      />
      {enableAudio ? (
        <Audio src={staticFile(lullabyPath)} durationInFrames={durationInFrames} />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Full night-devotional timeline:
 * twilight intro → story part 1 → mid-story cue → story part 2 → prayer → lullaby.
 * Adjacent scenes crossfade over CROSSFADE_FRAMES via TransitionSeries.
 */
export const NightDevotional: React.FC<NightDevotionalProps> = ({
  episode,
  enableAudio = false,
}) => {
  const { fps } = useVideoConfig();

  const introFrames = Math.round(INTRO_DURATION_SEC * fps);
  const prayerFrames = Math.round(PRAYER_DURATION_SEC * fps);
  const lullabyFrames = Math.round(LULLABY_DURATION_SEC * fps);

  const scenes: React.ReactNode[] = [];

  const pushScene = (name: string, durationInFrames: number, child: React.ReactNode) => {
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

  pushScene("Intro", introFrames, <IntroScene episode={episode} />);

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
    <MidStoryScene episode={episode} enableAudio={enableAudio} />,
  );

  episode.storyPart2.forEach((beat, index) => {
    pushScene(
      `Story2-${index + 1}`,
      Math.round(beat.durationSec * fps),
      <StoryBeatScene beat={beat} label="Story" />,
    );
  });

  pushScene("Prayer", prayerFrames, <PrayerScene />);

  pushScene(
    "Lullaby",
    lullabyFrames,
    <LullabyScene
      episode={episode}
      enableAudio={enableAudio}
      durationInFrames={lullabyFrames}
    />,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <TransitionSeries>{scenes}</TransitionSeries>
    </AbsoluteFill>
  );
};
