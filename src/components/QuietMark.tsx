import React from "react";
import { Img, staticFile } from "remotion";
import { CREAM_TEXT } from "../constants/timeline";

/** QuietMark raster under public/ (YouTube avatar plate). */
export const QUIET_MARK_PNG = "brand/quiet-mark.png";
/** Vector QuietMark under public/ (Figma Make export). */
export const QUIET_MARK_SVG = "brand/quiet-mark.svg";

type QuietMarkProps = {
  /** Pixel size of the mark square. Keep small for bedtime calm. */
  size?: number;
  opacity?: number;
  /** Optional ritual label under the mark. */
  label?: string | null;
  labelFontSize?: number;
  /** Circular crop (YouTube avatar feel) vs soft rounded square. */
  shape?: "circle" | "rounded";
};

/**
 * QuietMark lockup — arched window + crescent + open book.
 * Soft branding only; no bounce / scale punch / glow chase.
 */
export const QuietMark: React.FC<QuietMarkProps> = ({
  size = 72,
  opacity = 1,
  label = null,
  labelFontSize = 22,
  shape = "circle",
}) => {
  if (opacity <= 0.01) {
    return null;
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: label ? 14 : 0,
        opacity,
      }}
    >
      <Img
        src={staticFile(QUIET_MARK_PNG)}
        style={{
          width: size,
          height: size,
          borderRadius: shape === "circle" ? "50%" : Math.round(size * 0.18),
          objectFit: "cover",
          boxShadow: "0 2px 18px rgba(0, 0, 0, 0.4)",
        }}
      />
      {label ? (
        <p
          style={{
            margin: 0,
            color: CREAM_TEXT,
            opacity: 0.7,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: labelFontSize,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            textShadow: "0 2px 16px rgba(0, 0, 0, 0.5)",
          }}
        >
          {label}
        </p>
      ) : null}
    </div>
  );
};
