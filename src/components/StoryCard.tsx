import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CREAM_TEXT } from "../constants/timeline";
import {
  KenBurnsImage,
  kenBurnsForBeatIndex,
  type KenBurnsDirection,
} from "./KenBurnsImage";
import { SyncedNarrationText } from "./SyncedNarrationText";

export type StoryCardProps = {
  text: string;
  imagePath: string;
  /** Optional eyebrow label (e.g. "Story"). */
  label?: string;
  showImage?: boolean;
  /** Scene length so Ken Burns spans the beat, not the whole composition. */
  durationInFrames?: number;
  /** Override motion; defaults to a calm cycle from beatIndex. */
  kenBurnsDirection?: KenBurnsDirection;
  /** Index into the episode beat list for default motion variety. */
  beatIndex?: number;
  vignette?: number;
  dim?: number;
  /**
   * VO length in frames for karaoke highlighting. When null/omitted, text
   * renders static (no word sync).
   */
  narrationDurationFrames?: number | null;
};

/**
 * Full-bleed story beat: Ken Burns imagery with soft text overlay.
 * Crossfades between cards are handled by TransitionSeries fade.
 */
export const StoryCard: React.FC<StoryCardProps> = ({
  text,
  imagePath,
  label,
  showImage = true,
  durationInFrames,
  kenBurnsDirection,
  beatIndex = 0,
  vignette,
  dim,
  narrationDurationFrames = null,
}) => {
  const frame = useCurrentFrame();
  const textOpacity = interpolate(frame, [0, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textRise = interpolate(frame, [0, 28], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const direction = kenBurnsDirection ?? kenBurnsForBeatIndex(beatIndex);

  return (
    <AbsoluteFill>
      {showImage ? (
        <KenBurnsImage
          srcPath={imagePath}
          direction={direction}
          durationInFrames={durationInFrames}
          vignette={vignette ?? 0.62}
          dim={dim ?? 0.38}
        />
      ) : null}

      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          padding: "0 140px 120px",
          opacity: textOpacity,
          transform: `translateY(${textRise}px)`,
        }}
      >
        <div
          style={{
            textAlign: "center",
            maxWidth: 1280,
            width: "100%",
            padding: "36px 48px 28px",
            background:
              "linear-gradient(180deg, transparent 0%, rgba(8, 10, 16, 0.55) 28%, rgba(8, 10, 16, 0.72) 100%)",
            borderRadius: 2,
          }}
        >
          {label ? (
            <p
              style={{
                margin: "0 0 18px",
                color: CREAM_TEXT,
                opacity: 0.55,
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 22,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
              }}
            >
              {label}
            </p>
          ) : null}
          <SyncedNarrationText
            text={text}
            narrationDurationFrames={narrationDurationFrames}
            fontSize={44}
            lineHeight={1.45}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
