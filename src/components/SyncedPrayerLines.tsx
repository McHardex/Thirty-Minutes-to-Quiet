import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CREAM_TEXT, PRAYER_TRACK_DURATION_SEC } from "../constants/timeline";
import {
  buildLineCaptions,
  captionsActiveIndex,
} from "../utils/wordTimings";

export type SyncedPrayerLinesProps = {
  lines: readonly string[];
  /**
   * Vocal window in seconds (defaults to ACE prayer track length).
   * Line highlights are proportional — no word-level forced alignment for the
   * sung ACE Music prayer.mp3.
   */
  vocalDurationSec?: number;
  fontSize?: number;
};

/**
 * Soft line-by-line prayer highlight synced to the prayer vocal window.
 * Active line brightens; a thin progress underline advances within the line.
 */
export const SyncedPrayerLines: React.FC<SyncedPrayerLinesProps> = ({
  lines,
  vocalDurationSec = PRAYER_TRACK_DURATION_SEC,
  fontSize = 42,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const captions = useMemo(
    () => buildLineCaptions(lines, vocalDurationSec * 1000),
    [lines, vocalDurationSec],
  );

  const timeMs = (frame / fps) * 1000;
  const activeIndex = captionsActiveIndex(captions, timeMs);
  const pastEnd =
    captions.length > 0 && timeMs >= captions[captions.length - 1]!.endMs;

  return (
    <div
      style={{
        color: CREAM_TEXT,
        fontFamily: "Georgia, 'Times New Roman', serif",
        fontSize,
        lineHeight: 1.55,
        fontWeight: 400,
        textShadow: "0 2px 28px rgba(0, 0, 0, 0.5)",
      }}
    >
      {captions.map((caption, index) => {
        const isActive = !pastEnd && index === activeIndex;
        const isPast = pastEnd || index < activeIndex;
        const opacity = isActive ? 1 : isPast ? 0.82 : 0.32;
        const color = isActive ? "#FFF8EE" : CREAM_TEXT;

        const progress = isActive
          ? interpolate(
              timeMs,
              [caption.startMs, caption.endMs],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          : isPast
            ? 1
            : 0;

        return (
          <div
            key={`${caption.startMs}-${index}`}
            style={{
              margin: "0 0 10px",
              position: "relative",
              display: "inline-block",
              width: "100%",
            }}
          >
            <p
              style={{
                margin: 0,
                color,
                opacity,
                transform: isActive ? "translateY(-1px)" : undefined,
              }}
            >
              {caption.text}
            </p>
            <div
              style={{
                marginTop: 6,
                height: 2,
                width: "100%",
                maxWidth: 520,
                marginLeft: "auto",
                marginRight: "auto",
                background: "rgba(245, 239, 230, 0.12)",
                borderRadius: 1,
                overflow: "hidden",
                opacity: isActive || isPast ? 0.9 : 0.25,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${Math.round(progress * 100)}%`,
                  background: isActive
                    ? "rgba(245, 239, 230, 0.75)"
                    : "rgba(245, 239, 230, 0.4)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
