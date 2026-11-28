import React, { useMemo } from "react";
import type { Caption } from "@remotion/captions";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CREAM_TEXT } from "../constants/timeline";
import { buildWordCaptions } from "../utils/wordTimings";

export type SyncedNarrationTextProps = {
  /** Spoken prose to highlight word-by-word. */
  text: string;
  /**
   * Spoken duration in frames (VO length). Highlight spans this window from
   * local frame 0; after that, all words settle as fully spoken.
   */
  narrationDurationFrames: number | null;
  /**
   * Scene frame when speech starts. Highlight stays on upcoming words until
   * then, so a lead-in breath does not light the first word early.
   */
  fromFrame?: number;
  /** Optional prebuilt captions (scene-local ms). Overrides text timing. */
  captions?: Caption[];
  fontSize?: number;
  lineHeight?: number;
  style?: React.CSSProperties;
};

const ACTIVE = "#FFF8EE";
const SPOKEN = CREAM_TEXT;
const UPCOMING_OPACITY = 0.36;
const SPOKEN_OPACITY = 0.86;
const ACTIVE_OPACITY = 1;
/** Soft rise into the spoken word (~200ms at 30fps). */
const FADE_IN_FRAMES = 6;
/** Soft settle into the spoken-rest state (~270ms). */
const FADE_OUT_FRAMES = 8;

/**
 * Karaoke-style narration highlight for bedtime reading: upcoming words stay
 * soft, the reading word eases bright, spoken words ease back to readable.
 * Timing from Whisper-aligned Caption[] when provided.
 * Layout-stable: opacity/color/glow only — no weight or underline changes.
 */
export const SyncedNarrationText: React.FC<SyncedNarrationTextProps> = ({
  text,
  narrationDurationFrames,
  fromFrame = 0,
  captions: captionsProp,
  fontSize = 44,
  lineHeight = 1.45,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const captions = useMemo(() => {
    if (captionsProp && captionsProp.length > 0) {
      return captionsProp;
    }
    if (!narrationDurationFrames || narrationDurationFrames <= 0) {
      return [];
    }
    const durationMs = (narrationDurationFrames / fps) * 1000;
    return buildWordCaptions(text, durationMs);
  }, [captionsProp, text, narrationDurationFrames, fps]);

  const timeMs = ((frame - fromFrame) / fps) * 1000;
  const settled =
    captions.length > 0 &&
    timeMs >= captions[captions.length - 1]!.endMs;

  if (captions.length === 0) {
    return (
      <p
        style={{
          margin: 0,
          color: CREAM_TEXT,
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize,
          lineHeight,
          fontWeight: 400,
          textShadow: "0 2px 24px rgba(0, 0, 0, 0.45)",
          ...style,
        }}
      >
        {text}
      </p>
    );
  }

  return (
    <p
      style={{
        margin: 0,
        color: CREAM_TEXT,
        fontFamily: "Georgia, 'Times New Roman', serif",
        fontSize,
        lineHeight,
        fontWeight: 400,
        textShadow: "0 2px 24px rgba(0, 0, 0, 0.45)",
        whiteSpace: "pre-wrap",
        ...style,
      }}
    >
      {captions.map((caption, index) => {
        const startFrame = fromFrame + (caption.startMs / 1000) * fps;
        const endFrame = fromFrame + (caption.endMs / 1000) * fps;
        const ease = Easing.inOut(Easing.sin);

        // Fade up from the word's start (no early light), hold, then ease to spoken.
        const peakFrame = Math.min(
          endFrame,
          startFrame + FADE_IN_FRAMES,
        );
        const holdEnd = Math.max(peakFrame + 1, endFrame);
        const opacity = settled
          ? SPOKEN_OPACITY
          : interpolate(
              frame,
              [startFrame, peakFrame, holdEnd, endFrame + FADE_OUT_FRAMES],
              [
                UPCOMING_OPACITY,
                ACTIVE_OPACITY,
                ACTIVE_OPACITY,
                SPOKEN_OPACITY,
              ],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: ease,
              },
            );

        const colorMix = settled
          ? 0
          : interpolate(
              frame,
              [startFrame, peakFrame, holdEnd, endFrame + FADE_OUT_FRAMES],
              [0, 1, 1, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: ease,
              },
            );

        const color = mixHex(SPOKEN, ACTIVE, colorMix);
        const glow = interpolate(colorMix, [0, 1], [0, 0.22], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <span
            key={`${caption.startMs}-${index}`}
            style={{
              color,
              opacity,
              textShadow:
                glow > 0.02
                  ? `0 0 ${12 + glow * 10}px rgba(245, 239, 230, ${glow}), 0 2px 24px rgba(0, 0, 0, 0.45)`
                  : "0 2px 24px rgba(0, 0, 0, 0.45)",
            }}
          >
            {caption.text}
          </span>
        );
      })}
    </p>
  );
};

const mixHex = (from: string, to: string, amount: number): string => {
  const t = Math.max(0, Math.min(1, amount));
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  if (!a || !b) {
    return t > 0.5 ? to : from;
  }
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
};

const hexToRgb = (
  hex: string,
): { r: number; g: number; b: number } | null => {
  const cleaned = hex.replace("#", "").trim();
  if (cleaned.length !== 6) {
    return null;
  }
  return {
    r: Number.parseInt(cleaned.slice(0, 2), 16),
    g: Number.parseInt(cleaned.slice(2, 4), 16),
    b: Number.parseInt(cleaned.slice(4, 6), 16),
  };
};
