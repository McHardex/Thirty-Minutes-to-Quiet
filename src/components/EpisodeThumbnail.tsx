import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Img,
  staticFile,
} from "remotion";
import {
  splitStoryHook,
  THUMBNAIL_CREAM,
  THUMBNAIL_FONT_ITALIC,
  THUMBNAIL_FONT_REGULAR,
  THUMBNAIL_GOLD,
  THUMBNAIL_HEIGHT,
  THUMBNAIL_NAVY,
  THUMBNAIL_PANEL_RATIO,
  THUMBNAIL_QUIET_MARK_ICON,
  THUMBNAIL_RITUAL_LABEL,
  THUMBNAIL_TITLE_FONT_SIZE,
  THUMBNAIL_WIDTH,
} from "../constants/thumbnail";

export type EpisodeThumbnailProps = {
  /** Episode registry slug (e.g. ep-01-peace-be-still). */
  slug: string;
  /** public/-relative path to curated story art plate (ask-first before generating). */
  artPath: string;
  /** StoryHook only — not the full YouTube title. */
  storyHook: string;
};

const FONT_FAMILY = "TMQNewsreader";
const PANEL_WIDTH = Math.round(THUMBNAIL_WIDTH * THUMBNAIL_PANEL_RATIO);

/**
 * Slim-panel v2 YouTube thumbnail (1920×1080).
 * ~28% navy left panel + QUIET HALF-HOUR + ~140px title + QuietMark.
 * No “Christian bedtime for kids” subline. Kid-friendly cartoon art on the right.
 */
export const EpisodeThumbnail: React.FC<EpisodeThumbnailProps> = ({
  artPath,
  storyHook,
}) => {
  const [handle] = useState(() =>
    delayRender("EpisodeThumbnail Newsreader fonts"),
  );
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const regular = new FontFace(
          FONT_FAMILY,
          `url(${staticFile(THUMBNAIL_FONT_REGULAR)})`,
          { weight: "400", style: "normal" },
        );
        const italic = new FontFace(
          FONT_FAMILY,
          `url(${staticFile(THUMBNAIL_FONT_ITALIC)})`,
          { weight: "400", style: "italic" },
        );
        const faces = await Promise.all([regular.load(), italic.load()]);
        for (const face of faces) {
          document.fonts.add(face);
        }
        await document.fonts.ready;
        if (!cancelled) {
          setFontsReady(true);
          continueRender(handle);
        }
      } catch (err) {
        if (!cancelled) {
          continueRender(handle);
          throw err;
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  const { line1, line2 } = splitStoryHook(storyHook);
  const titleSize =
    line1.length + (line2?.length ?? 0) > 28
      ? Math.round(THUMBNAIL_TITLE_FONT_SIZE * 0.82)
      : THUMBNAIL_TITLE_FONT_SIZE;

  return (
    <AbsoluteFill
      style={{
        width: THUMBNAIL_WIDTH,
        height: THUMBNAIL_HEIGHT,
        backgroundColor: THUMBNAIL_NAVY,
        overflow: "hidden",
        opacity: fontsReady ? 1 : 0,
      }}
    >
      {/* Story art — right ~72% */}
      <Img
        src={staticFile(artPath)}
        style={{
          position: "absolute",
          left: PANEL_WIDTH,
          top: 0,
          width: THUMBNAIL_WIDTH - PANEL_WIDTH,
          height: "100%",
          objectFit: "cover",
          objectPosition: "center center",
        }}
      />

      {/* Slim navy panel */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: PANEL_WIDTH,
          height: "100%",
          backgroundColor: THUMBNAIL_NAVY,
        }}
      />

      {/* Soft edge blend into art */}
      <div
        style={{
          position: "absolute",
          left: PANEL_WIDTH - 24,
          top: 0,
          width: 48,
          height: "100%",
          background: `linear-gradient(90deg, ${THUMBNAIL_NAVY} 0%, rgba(11,16,38,0) 100%)`,
        }}
      />

      {/* Type stack on panel */}
      <div
        style={{
          position: "absolute",
          left: 36,
          top: 56,
          width: PANEL_WIDTH - 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 0,
        }}
      >
        <p
          style={{
            margin: 0,
            color: THUMBNAIL_GOLD,
            fontFamily: FONT_FAMILY,
            fontSize: 20,
            fontWeight: 400,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            lineHeight: 1.2,
          }}
        >
          {THUMBNAIL_RITUAL_LABEL}
        </p>

        <div
          style={{
            marginTop: 40,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <p
            style={{
              margin: 0,
              color: THUMBNAIL_CREAM,
              fontFamily: FONT_FAMILY,
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
            }}
          >
            {line1}
          </p>
          {line2 ? (
            <p
              style={{
                margin: 0,
                color: THUMBNAIL_GOLD,
                fontFamily: FONT_FAMILY,
                fontSize: titleSize,
                fontWeight: 700,
                fontStyle: "italic",
                lineHeight: 1.02,
                letterSpacing: "-0.02em",
              }}
            >
              {line2}
            </p>
          ) : null}
        </div>
      </div>

      {/* QuietMark — icon only, bottom of navy panel */}
      <Img
        src={staticFile(THUMBNAIL_QUIET_MARK_ICON)}
        style={{
          position: "absolute",
          left: 36,
          bottom: 48,
          width: 72,
          height: 72,
          objectFit: "contain",
        }}
      />
    </AbsoluteFill>
  );
};
