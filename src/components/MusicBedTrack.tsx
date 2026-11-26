import React, { useMemo } from "react";
import { useVideoConfig } from "remotion";
import {
  buildMusicPlan,
  segmentGainAt,
  type MusicFileAvailability,
} from "../audio/musicPlan";
import { getNightDevotionalSections } from "../timeline/sections";
import type { EpisodeConfig } from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import { SafeAudio } from "./SafeAudio";

type MusicBedTrackProps = {
  episode: EpisodeConfig;
  narration: NarrationDurations | null;
  audio: MusicFileAvailability;
};

/**
 * Music sits on the composition clock, not inside TransitionSeries.
 * Overlapping picture fades were restarting each bed and playing two copies.
 */
export const MusicBedTrack: React.FC<MusicBedTrackProps> = ({
  episode,
  narration,
  audio,
}) => {
  const { fps } = useVideoConfig();
  const sections = useMemo(
    () => getNightDevotionalSections(episode, narration, fps),
    [episode, narration, fps],
  );
  const plan = useMemo(
    () =>
      buildMusicPlan({
        episode,
        sections,
        narration,
        fps,
        audio,
      }),
    [audio, episode, fps, narration, sections],
  );

  return (
    <>
      {plan.segments.map((segment) => (
        <SafeAudio
          key={segment.key}
          name={segment.name}
          srcPath={segment.src}
          available={segment.available}
          from={segment.from}
          durationInFrames={segment.durationInFrames}
          trimBefore={segment.trimBefore > 0 ? segment.trimBefore : undefined}
          loopVolumeCurveBehavior="extend"
          volume={(localFrame) =>
            segmentGainAt(segment, segment.from + localFrame, plan.voWindows)
          }
        />
      ))}
    </>
  );
};
