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
  THUMBNAIL_KIDS_SUBLINE,
  THUMBNAIL_NAVY,
  THUMBNAIL_QUIET_MARK_ICON,
  THUMBNAIL_RITUAL_LABEL,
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

/**
 * Daniel-bold YouTube thumbnail (1920×1080).
 * Fixed: left navy wash, ritual label, kids age subline, QuietMark icon only.
 * Swap: artPath + storyHook.
 */
const CHRISTMAS_SLUG = "ep-05-baby-jesus-and-the-three-gifts";

export const EpisodeThumbnail: React.FC<EpisodeThumbnailProps> = ({
  slug,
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
  if (slug === CHRISTMAS_SLUG) {
    return (
      <AbsoluteFill
        style={{
          width: THUMBNAIL_WIDTH,
          height: THUMBNAIL_HEIGHT,
          backgroundColor: "#7EC8E3",
          overflow: "hidden",
          opacity: fontsReady ? 1 : 0,
        }}
      >
        <Img
          src={staticFile(artPath)}
          style={{
            position: "absolute",
            width: "188%",
            height: "142%",
            left: "-78%",
            top: "-2%",
            objectFit: "cover",
            objectPosition: "right center",
            filter: "brightness(1.32) saturate(1.16)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(126,200,227,0.62) 0%, rgba(126,200,227,0.18) 18%, rgba(126,200,227,0) 40%, rgba(232,176,64,0) 62%, rgba(232,176,64,0.38) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 44,
            left: 56,
            backgroundColor: "#F7F3E8",
            color: "#111111",
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: "0.02em",
            lineHeight: 1,
            padding: "14px 22px",
            borderRadius: 999,
          }}
        >
          3 Wise Men • 3 Gifts
        </div>
        <div
          style={{
            position: "absolute",
            left: 56,
            bottom: 72,
            maxWidth: 1500,
            backgroundColor: "#F7F3E8",
            padding: "22px 36px 26px",
            borderRadius: 12,
          }}
        >
          <p
            style={{
              margin: 0,
              color: "#111111",
              fontFamily: FONT_FAMILY,
              fontWeight: 700,
              fontSize: 92,
              letterSpacing: "0.01em",
              lineHeight: 0.95,
              textTransform: "uppercase",
            }}
          >
            Baby Jesus is born
          </p>
        </div>
      </AbsoluteFill>
    );
  }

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
      {/* Right-weighted story art (~62% focal) */}
      <Img
        src={staticFile(artPath)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "62% center",
        }}
      />

      {/* Navy → image wash (left ~38% readable) */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(11,26,43,0.97) 0%, rgba(11,26,43,0.92) 22%, rgba(11,26,43,0.72) 38%, rgba(11,26,43,0.28) 55%, rgba(11,26,43,0) 72%), linear-gradient(0deg, rgba(11,26,43,0.45) 0%, rgba(11,26,43,0.12) 28%, rgba(11,26,43,0) 48%)",
        }}
      />

      {/* Type stack — left column */}
      <div
        style={{
          position: "absolute",
          left: 148,
          top: 168,
          right: 720,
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
            fontSize: 22,
            fontWeight: 400,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            lineHeight: 1.2,
          }}
        >
          {THUMBNAIL_RITUAL_LABEL}
        </p>

        <div style={{ marginTop: 36, display: "flex", flexDirection: "column" }}>
          <p
            style={{
              margin: 0,
              color: THUMBNAIL_CREAM,
              fontFamily: FONT_FAMILY,
              fontSize: 112,
              fontWeight: 400,
              lineHeight: 1.05,
              letterSpacing: "-0.01em",
            }}
          >
            {line1}
          </p>
          {line2 ? (
            <p
              style={{
                margin: "4px 0 0",
                color: THUMBNAIL_GOLD,
                fontFamily: FONT_FAMILY,
                fontStyle: "italic",
                fontSize: 112,
                fontWeight: 400,
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
              }}
            >
              {line2}
            </p>
          ) : null}
        </div>

        <p
          style={{
            margin: "28px 0 0",
            color: THUMBNAIL_GOLD,
            fontFamily: FONT_FAMILY,
            fontSize: 18,
            fontWeight: 400,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            lineHeight: 1.3,
            opacity: 0.92,
          }}
        >
          {THUMBNAIL_KIDS_SUBLINE}
        </p>
      </div>

      {/* QuietMark — icon only, bottom-left, no circle / no word */}
      <Img
        src={staticFile(THUMBNAIL_QUIET_MARK_ICON)}
        style={{
          position: "absolute",
          left: 148,
          bottom: 72,
          width: 88,
          height: 88,
          objectFit: "contain",
        }}
      />
    </AbsoluteFill>
  );
};
