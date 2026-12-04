import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CREAM_TEXT,
  CROSSFADE_FRAMES,
  LULLABY_LYRICS_VISIBLE_SEC,
} from "../constants/timeline";

/** Warm amber — matches candlelight accents; never purple. */
const RULE_COLOR = "rgba(217, 155, 82, 0.38)";
const TITLE_OPACITY = 0.48;
/** Peak readability without waking the room. */
const BODY_PEAK = 0.78;

export type LullabyLyricsProps = {
  /** Hymn display name (e.g. from LULLABY_NAMES). */
  title: string;
  /** Ordered sing-along lines for tonight's hymn — shown together on one screen. */
  lines: readonly string[];
  /**
   * Duration of the enclosing lullaby sequence in frames.
   * Drives fade-in/out (same contract as sleep DimBackground).
   */
  sequenceDurationInFrames: number;
};

/**
 * Shared sleep-mode hymn lyrics overlay for every Quiet Half-Hour episode.
 * Plug in `title` + `lines` from `LULLABY_NAMES` / `getLullabyLyrics(variation)`.
 * Full hymn on one composed page — no couplet paging, no karaoke highlight.
 */
export const LullabyLyrics: React.FC<LullabyLyricsProps> = ({
  title,
  lines,
  sequenceDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const body = useMemo(
    () => lines.map((line) => line.trim()).filter((line) => line.length > 0),
    [lines],
  );

  if (body.length === 0) {
    return null;
  }

  const seqDuration = Math.max(1, sequenceDurationInFrames);
  const lyricsEnd = Math.min(LULLABY_LYRICS_VISIBLE_SEC * fps, seqDuration);
  const fadeLyricsEnd = Math.min(lyricsEnd + 2 * fps, seqDuration);

  const lyricIn = Math.min(
    CROSSFADE_FRAMES,
    Math.max(0, lyricsEnd - fps - 2),
  );
  const lyricFull = Math.min(
    lyricIn + fps,
    Math.max(lyricIn + 1, lyricsEnd - 1),
  );

  const masterOpacity = interpolate(
    frame,
    [lyricIn, lyricFull, lyricsEnd, Math.max(lyricsEnd + 1, fadeLyricsEnd)],
    [0, BODY_PEAK, BODY_PEAK, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  if (masterOpacity <= 0.01) {
    return null;
  }

  // Scale type so every hymn (6–8 lines, some long) fits one calm page.
  const longLine = body.some((line) => line.length > 42);
  const manyLines = body.length >= 8;
  const fontSize = longLine ? 30 : manyLines ? 34 : 36;
  const lineGap = longLine ? 10 : 12;

  // Barely-there settle — a breath, not a bounce.
  const settleY = interpolate(
    Math.sin(frame * 0.008),
    [-1, 1],
    [-2, 2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        // Lower-half page: keeps Jesus + child readable in the upper bed plane.
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "0 160px 112px",
        opacity: masterOpacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          maxWidth: longLine ? 1180 : 1040,
          width: "100%",
          translate: `0 ${settleY}px`,
        }}
      >
        {title.trim() ? (
          <>
            <p
              style={{
                margin: 0,
                color: CREAM_TEXT,
                opacity: TITLE_OPACITY,
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 20,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                textAlign: "center",
                textShadow: "0 2px 18px rgba(0, 0, 0, 0.45)",
              }}
            >
              {title}
            </p>
            <div
              style={{
                marginTop: 20,
                marginBottom: 28,
                width: 56,
                height: 1,
                backgroundColor: RULE_COLOR,
              }}
            />
          </>
        ) : null}

        <div
          style={{
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: lineGap,
          }}
        >
          {body.map((line, i) => (
            <p
              key={`lyric-${i}`}
              style={{
                margin: 0,
                color: CREAM_TEXT,
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize,
                lineHeight: 1.45,
                fontWeight: 400,
                letterSpacing: "0.02em",
                textShadow: "0 2px 28px rgba(0, 0, 0, 0.55)",
              }}
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
