import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CREAM_TEXT } from "../constants/timeline";

export type StoryCardProps = {
  text: string;
  imagePath: string;
  /** Optional eyebrow label (e.g. "Story"). */
  label?: string;
  showImage?: boolean;
};

/**
 * Large serif story beat card. Entrance opacity uses frame-based interpolate
 * (crossfades between cards are handled by TransitionSeries fade).
 */
export const StoryCard: React.FC<StoryCardProps> = ({
  text,
  imagePath,
  label,
  showImage = true,
}) => {
  const frame = useCurrentFrame();
  const settle = interpolate(frame, [0, 20], [0.96, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "96px 140px",
        scale: settle,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 48,
          maxWidth: 1480,
          width: "100%",
        }}
      >
        {showImage ? (
          <div
            style={{
              width: "100%",
              maxWidth: 1200,
              height: 420,
              overflow: "hidden",
              borderRadius: 4,
              opacity: 0.92,
            }}
          >
            <Img
              src={staticFile(imagePath)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        ) : null}

        <div style={{ textAlign: "center", maxWidth: 1200 }}>
          {label ? (
            <p
              style={{
                margin: "0 0 20px",
                color: CREAM_TEXT,
                opacity: 0.55,
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 24,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
              }}
            >
              {label}
            </p>
          ) : null}
          <p
            style={{
              margin: 0,
              color: CREAM_TEXT,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 48,
              lineHeight: 1.45,
              fontWeight: 400,
            }}
          >
            {text}
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};
