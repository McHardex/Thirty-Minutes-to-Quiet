import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CREAM_TEXT } from "../constants/timeline";

/** The Lord's Prayer — Matthew 6:9–13 (NKJV). */
export const LORDS_PRAYER_NKJV = [
  "Our Father in heaven,",
  "Hallowed be Your name.",
  "Your kingdom come.",
  "Your will be done",
  "On earth as it is in heaven.",
  "Give us this day our daily bread.",
  "And forgive us our debts,",
  "As we forgive our debtors.",
  "And do not lead us into temptation,",
  "But deliver us from the evil one.",
  "For Yours is the kingdom and the power and the glory forever. Amen.",
] as const;

export type PrayerCardProps = {
  lines?: readonly string[];
  reference?: string;
};

/**
 * Prayer card with large legible serif type and generous margins.
 * Soft settle animation via interpolate (no CSS transitions).
 */
export const PrayerCard: React.FC<PrayerCardProps> = ({
  lines = LORDS_PRAYER_NKJV,
  reference = "Matthew 6:9–13 (NKJV)",
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 24], [0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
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
        <div
          style={{
            color: CREAM_TEXT,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 42,
            lineHeight: 1.55,
            fontWeight: 400,
          }}
        >
          {lines.map((line, i) => (
            <p key={i} style={{ margin: "0 0 10px" }}>
              {line}
            </p>
          ))}
        </div>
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
  );
};
