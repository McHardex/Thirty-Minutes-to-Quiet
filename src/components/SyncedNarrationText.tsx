import React, { useMemo } from "react";
import type { Caption } from "@remotion/captions";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CREAM_TEXT } from "../constants/timeline";
import {
  buildWordCaptions,
  captionsActiveIndex,
  captionsSpokenThroughIndex,
} from "../utils/wordTimings";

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
const UPCOMING_OPACITY = 0.34;
const SPOKEN_OPACITY = 0.88;
const ACTIVE_OPACITY = 1;

/**
 * Karaoke-style narration highlight: upcoming words are soft, the active word
 * brightens, spoken words stay readable. Timing from VO duration + char weights
 * (or supplied Caption[]).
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
  const activeIndex = captionsActiveIndex(captions, timeMs);
  const spokenThrough = captionsSpokenThroughIndex(captions, timeMs);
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
        const isActive = !settled && index === activeIndex;
        // During pause gaps activeIndex is -1; keep finished words spoken.
        const spokenOrPast =
          settled || (index <= spokenThrough && index !== activeIndex);

        let opacity = UPCOMING_OPACITY;
        let color = CREAM_TEXT;
        if (isActive) {
          opacity = ACTIVE_OPACITY;
          color = ACTIVE;
        } else if (spokenOrPast) {
          opacity = SPOKEN_OPACITY;
          color = SPOKEN;
        }

        return (
          <span
            key={`${caption.startMs}-${index}`}
            style={{
              display: "inline-block",
              color,
              opacity,
              scale:
                isActive && caption.endMs - caption.startMs > 100
                  ? interpolate(
                      frame,
                      [
                        fromFrame + (caption.startMs / 1000) * fps,
                        fromFrame + ((caption.startMs + 80) / 1000) * fps,
                        fromFrame + (caption.endMs / 1000) * fps,
                      ],
                      [1, 1.04, 1],
                      {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      },
                    )
                  : 1,
              transformOrigin: "center bottom",
              textShadow: isActive
                ? "0 0 18px rgba(245, 239, 230, 0.35), 0 2px 24px rgba(0, 0, 0, 0.45)"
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
