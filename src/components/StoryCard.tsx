import React from "react";
import type { Caption } from "@remotion/captions";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CREAM_TEXT, CROSSFADE_FRAMES } from "../constants/timeline";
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
  /** Scales Ken Burns travel (1 = full). Late quiet beats use a smaller value. */
  motionAmount?: number;
  /**
   * VO length in frames for karaoke highlighting. When null/omitted, text
   * renders static (no word sync).
   */
  narrationDurationFrames?: number | null;
  /** Scene frame when the spoken line starts (karaoke + avoids lighting words early). */
  narrationFromFrame?: number;
  /** Prebuilt speech-aligned captions (scene-local ms). */
  captions?: Caption[];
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
  motionAmount = 1,
  narrationDurationFrames = null,
  narrationFromFrame = 0,
  captions,
}) => {
  const frame = useCurrentFrame();
  const duration = Math.max(8, durationInFrames ?? 90);
  const inStart = Math.min(
    Math.round(CROSSFADE_FRAMES * 0.55),
    Math.max(0, duration - 8),
  );
  const inEnd = Math.min(duration - 3, inStart + 28);
  const outStart = Math.max(inEnd + 1, duration - CROSSFADE_FRAMES);
  const outEnd = Math.max(
    outStart + 1,
    duration - Math.round(CROSSFADE_FRAMES * 0.35),
  );
  const textOpacity = interpolate(
    frame,
    [inStart, inEnd, outStart, outEnd],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const textRise = interpolate(frame, [inStart, inEnd], [14, 0], {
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
          motionAmount={motionAmount}
          motionEase={motionAmount < 1 ? "decelerate" : "linear"}
        />
      ) : null}

      {text.trim() ? (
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
              fromFrame={narrationFromFrame}
              captions={captions}
              fontSize={44}
              lineHeight={1.45}
            />
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
