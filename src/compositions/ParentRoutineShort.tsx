import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SafeAudio } from "../components/SafeAudio";
import { MASTER_AUDIO_PATHS } from "../types/episode";

export const PARENT_SHORT_FPS = 30;
export const PARENT_SHORT_SEC = 40;
export const PARENT_SHORT_FRAMES = PARENT_SHORT_SEC * PARENT_SHORT_FPS;
export const PARENT_SHORT_COMPOSITION_ID_PREFIX = "ParentShort";

export const parentShortCompositionId = (slug: string): string =>
  `${PARENT_SHORT_COMPOSITION_ID_PREFIX}-${slug}`;

export type ParentRoutineShortProps = {
  storyTitle: string;
  imagePath: string;
  musicAvailable: boolean;
};

/**
 * Parent-facing Short. Not the kids story clip.
 * 1080×1920, about 40 seconds, three lines a parent can read.
 */
export const ParentRoutineShort: React.FC<ParentRoutineShortProps> = ({
  storyTitle,
  imagePath,
  musicAvailable,
}) => {
  const frame = useCurrentFrame();
  const card = frame < 12 * PARENT_SHORT_FPS ? 0 : frame < 26 * PARENT_SHORT_FPS ? 1 : 2;
  const lines = [
    `Tonight's story is ${storyTitle}…`,
    "The 3-step Christian bedtime routine that actually works",
    "Full 30-minute routine on the channel",
  ];
  const cardStart =
    card === 0 ? 0 : card === 1 ? 12 * PARENT_SHORT_FPS : 26 * PARENT_SHORT_FPS;
  const opacity = interpolate(frame - cardStart, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#12324A" }}>
      <Img
        src={staticFile(imagePath)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.55)",
        }}
      />
      <SafeAudio
        name="ParentShort-bed"
        srcPath={MASTER_AUDIO_PATHS.intro}
        available={musicAvailable}
        loop
        volume={0.12}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: 72,
        }}
      >
        <div
          style={{
            backgroundColor: "#F7F3E8",
            borderRadius: 16,
            padding: "36px 40px",
            opacity,
          }}
        >
          <p
            style={{
              margin: 0,
              color: "#111111",
              fontFamily: "Georgia, serif",
              fontSize: card === 1 ? 54 : 60,
              fontWeight: 700,
              lineHeight: 1.25,
            }}
          >
            {lines[card]}
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
