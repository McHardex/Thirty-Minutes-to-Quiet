import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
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
  /** Ordered sing-along lines for tonight's hymn. */
  lines: readonly string[];
  /**
   * Duration of the enclosing lullaby sequence in frames.
   * Drives fade-in/out and page pacing (same contract as sleep DimBackground).
   */
  sequenceDurationInFrames: number;
  /**
   * How many lines appear together. Default 2 (couplet).
   * Keep fixed across episodes — do not tweak per hymn.
   */
  linesPerPage?: number;
};

type LyricPage = {
  lines: string[];
  key: string;
};

const chunkLines = (lines: readonly string[], perPage: number): LyricPage[] => {
  const pages: LyricPage[] = [];
  const size = Math.max(1, perPage);
  for (let i = 0; i < lines.length; i += size) {
    const slice = lines.slice(i, i + size);
    pages.push({ lines: [...slice], key: `p-${i}` });
  }
  return pages;
};

/**
 * Shared sleep-mode hymn lyrics overlay for every Quiet Half-Hour episode.
 * Plug in `title` + `lines`; layout, typography, and pacing stay fixed.
 * Soft couplet paging — calm bedtime, not karaoke flash.
 */
export const LullabyLyrics: React.FC<LullabyLyricsProps> = ({
  title,
  lines,
  sequenceDurationInFrames,
  linesPerPage = 2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pages = useMemo(
    () => chunkLines(lines, linesPerPage),
    [lines, linesPerPage],
  );

  if (pages.length === 0) {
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

  // Page window starts once lyrics are fully in; holds through lyricsEnd.
  const pageStart = lyricFull;
  const pageSpan = Math.max(1, lyricsEnd - pageStart);
  const pageCount = pages.length;
  const framesPerPage = pageSpan / pageCount;
  // Soft crossfade between couplets (~1.4s).
  const pageFade = Math.min(Math.round(1.4 * fps), Math.floor(framesPerPage / 3));

  const rawIndex = (frame - pageStart) / framesPerPage;
  const pageIndex = Math.min(
    pageCount - 1,
    Math.max(0, Math.floor(rawIndex)),
  );
  const pageLocal = (frame - pageStart) - pageIndex * framesPerPage;

  const pageOpacity = (() => {
    // Master fade brings the first couplet in; do not dip to 0 at pageStart.
    if (frame < pageStart || pageCount === 1) {
      return 1;
    }
    const fadeOutAt = Math.max(pageFade + 1, framesPerPage - pageFade);
    if (pageIndex === 0) {
      return interpolate(pageLocal, [0, fadeOutAt, framesPerPage], [1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (pageIndex >= pageCount - 1) {
      // Last page: fade in only (master handles the exit).
      return interpolate(pageLocal, [0, pageFade], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.sin),
      });
    }
    return interpolate(
      pageLocal,
      [0, pageFade, fadeOutAt, framesPerPage],
      [0, 1, 1, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.sin),
      },
    );
  })();

  // Barely-there settle — a breath, not a bounce.
  const settleY = interpolate(
    Math.sin(frame * 0.008),
    [-1, 1],
    [-2, 2],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const page = pages[pageIndex]!;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 200px",
        opacity: masterOpacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          maxWidth: 1040,
          width: "100%",
          translate: `0 ${settleY}px`,
        }}
      >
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
            marginTop: 22,
            marginBottom: 36,
            width: 56,
            height: 1,
            backgroundColor: RULE_COLOR,
          }}
        />

        <div
          style={{
            opacity: pageOpacity,
            textAlign: "center",
            minHeight: 140,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 14,
          }}
        >
          {page.lines.map((line, i) => (
            <p
              key={`${page.key}-${i}`}
              style={{
                margin: 0,
                color: CREAM_TEXT,
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 46,
                lineHeight: 1.55,
                fontWeight: 400,
                letterSpacing: "0.03em",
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
