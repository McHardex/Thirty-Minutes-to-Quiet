import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SafeAudio } from "../components/SafeAudio";
import { NarrationCue } from "../components/NarrationCue";
import {
  MUSIC_DUCKED,
  MUSIC_PRAYER,
  MUSIC_STORY_BED,
  VO_LEAD_IN_SEC,
} from "../constants/timeline";
import { MASTER_AUDIO_PATHS } from "../types/episode";
import type { StoryFirstPlan } from "../timeline/storyFirstPlan";

export type StoryFirstCutProps = {
  slug: string;
  plan: StoryFirstPlan;
  introAvailable: boolean;
  prayerAvailable: boolean;
  songAvailable: boolean;
};

const Plate: React.FC<{ src: string }> = ({ src }) => (
  <Img
    src={staticFile(src)}
    style={{ width: "100%", height: "100%", objectFit: "cover" }}
  />
);

/**
 * Version A: story-first, 8–12 minutes. Not QuietHalfHour.
 * The last 30 seconds name the full 30-minute routine. No end screen.
 */
export const StoryFirstCut: React.FC<StoryFirstCutProps> = ({
  plan,
  introAvailable,
  prayerAvailable,
  songAvailable,
}) => {
  const frame = useCurrentFrame();
  let cursor = plan.quietFrames;
  const storyEnd = plan.quietFrames + plan.beats.reduce((s, b) => s + b.durationInFrames, 0);
  const prayerEnd = storyEnd + plan.prayerFrames;
  const songFade = interpolate(
    frame,
    [prayerEnd, prayerEnd + 20, plan.totalFrames - 45, plan.totalFrames],
    [0, 0.55, 0.55, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const showWatch = frame >= plan.watchNextFrame;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1A2B" }}>
      <Sequence durationInFrames={plan.quietFrames}>
        <Plate src={plan.beats[0]?.imagePath ?? ""} />
        <SafeAudio
          name="StoryFirst-bed"
          srcPath={MASTER_AUDIO_PATHS.intro}
          available={introAvailable}
          loop
          volume={MUSIC_STORY_BED}
        />
      </Sequence>
      {plan.beats.map((beat) => {
        const from = cursor;
        cursor += beat.durationInFrames;
        const voiceFrom = Math.max(
          0,
          Math.min(
            Math.round(VO_LEAD_IN_SEC * 30),
            beat.durationInFrames - Math.min(beat.audioFrames, beat.durationInFrames - 2),
          ),
        );
        const spokenFrames = Math.max(
          1,
          Math.min(beat.audioFrames, beat.durationInFrames - voiceFrom - 1),
        );
        return (
          <Sequence key={beat.id} from={from} durationInFrames={beat.durationInFrames}>
            <Plate src={beat.imagePath} />
            <SafeAudio
              name={`StoryFirst-bed-${beat.id}`}
              srcPath={MASTER_AUDIO_PATHS.intro}
              available={introAvailable}
              loop
              volume={beat.audioPath ? MUSIC_DUCKED : MUSIC_STORY_BED}
            />
            {beat.audioPath ? (
              <NarrationCue
                name={`StoryFirst-${beat.id}`}
                srcPath={beat.audioPath}
                from={voiceFrom}
                durationInFrames={spokenFrames}
              />
            ) : null}
          </Sequence>
        );
      })}
      <Sequence from={storyEnd} durationInFrames={plan.prayerFrames}>
        <Plate src={plan.beats[0]?.imagePath ?? ""} />
        <SafeAudio
          name="StoryFirst-prayer"
          srcPath={MASTER_AUDIO_PATHS.prayer}
          available={prayerAvailable}
          volume={MUSIC_PRAYER}
          durationInFrames={plan.prayerFrames}
        />
        <AbsoluteFill
          style={{
            justifyContent: "flex-end",
            padding: 80,
            background: "linear-gradient(transparent, rgba(5,8,12,0.55))",
          }}
        >
          <p
            style={{
              margin: 0,
              color: "#F7F3E8",
              fontSize: 54,
              fontFamily: "Georgia, serif",
            }}
          >
            The Lord's Prayer
          </p>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={prayerEnd} durationInFrames={plan.songFrames}>
        <Plate src={plan.beats[plan.beats.length - 1]?.imagePath ?? ""} />
        <SafeAudio
          name="StoryFirst-song"
          srcPath={plan.songPath}
          available={songAvailable}
          volume={songFade}
          durationInFrames={plan.songFrames}
        />
        <AbsoluteFill style={{ justifyContent: "flex-end", padding: 80 }}>
          <p
            style={{
              margin: 0,
              color: "#F7F3E8",
              fontSize: 42,
              fontFamily: "Georgia, serif",
            }}
          >
            {plan.songTitle}
          </p>
        </AbsoluteFill>
      </Sequence>
      {showWatch ? (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(5,8,12,0.55)",
            padding: 120,
          }}
        >
          <p
            style={{
              margin: 0,
              color: "#F7F3E8",
              fontSize: 48,
              lineHeight: 1.35,
              textAlign: "center",
              fontFamily: "Georgia, serif",
            }}
          >
            Watch next: {plan.watchNextTitle}
          </p>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
