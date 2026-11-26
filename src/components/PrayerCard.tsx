import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CREAM_TEXT, CROSSFADE_FRAMES } from "../constants/timeline";
import {
  LORDS_PRAYER_NKJV,
  LORDS_PRAYER_REFERENCE_EN,
} from "../data/lordsPrayer";
import { KenBurnsImage } from "./KenBurnsImage";
import { SyncedPrayerLines } from "./SyncedPrayerLines";

export { LORDS_PRAYER_NKJV } from "../data/lordsPrayer";

export type PrayerCardProps = {
  lines?: readonly string[];
  reference?: string;
  /** Optional candlelight atmosphere still under the prayer text. */
  atmospherePath?: string;
  durationInFrames?: number;
  /** When false, render static lines (no soft progress highlight). */
  syncHighlight?: boolean;
};

/**
 * Prayer overlay with large serif type. Soft settle + optional Ken Burns bed.
 * Line highlights track the ACE prayer vocal window (proportional timing).
 */
export const PrayerCard: React.FC<PrayerCardProps> = ({
  lines = LORDS_PRAYER_NKJV,
  reference = LORDS_PRAYER_REFERENCE_EN,
  atmospherePath,
  durationInFrames,
  syncHighlight = true,
}) => {
  const frame = useCurrentFrame();
  const duration = Math.max(CROSSFADE_FRAMES + 8, durationInFrames ?? 300);
  const inStart = Math.round(CROSSFADE_FRAMES * 0.5);
  const inEnd = inStart + 36;
  const outStart = Math.max(inEnd + 1, duration - CROSSFADE_FRAMES);
  const outEnd = Math.max(outStart + 1, duration - Math.round(CROSSFADE_FRAMES * 0.35));
  const opacity = interpolate(frame, [inStart, inEnd, outStart, outEnd], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      {atmospherePath ? (
        <KenBurnsImage
          srcPath={atmospherePath}
          direction="zoom-in"
          durationInFrames={durationInFrames}
          vignette={0.7}
          dim={0.48}
        />
      ) : null}

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "120px 200px",
          opacity,
        }}
      >
        <div style={{ maxWidth: 1100, textAlign: "center" }}>
          <p
            style={{
              margin: "0 0 36px",
              color: CREAM_TEXT,
              opacity: 0.55,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 24,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
            }}
          >
            Prayer
          </p>
          {syncHighlight ? (
            <SyncedPrayerLines lines={lines} fontSize={42} />
          ) : (
            <div
              style={{
                color: CREAM_TEXT,
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 42,
                lineHeight: 1.55,
                fontWeight: 400,
                textShadow: "0 2px 28px rgba(0, 0, 0, 0.5)",
              }}
            >
              {lines.map((line, i) => (
                <p key={i} style={{ margin: "0 0 10px" }}>
                  {line}
                </p>
              ))}
            </div>
          )}
          <p
            style={{
              margin: "40px 0 0",
              color: CREAM_TEXT,
              opacity: 0.5,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 22,
            }}
          >
            {reference}
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
