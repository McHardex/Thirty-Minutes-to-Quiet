import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Img,
  staticFile,
} from "remotion";
import {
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

const FONT_FAMILY = "TMQNewsreader";

export type TrailerThumbnailProps = {
  titleLine1: string;
  titleLine2: string;
};

/** Brand-led trailer thumbnail: big title, strong QuietMark, abstract prayer glow. */
export const TrailerThumbnail: React.FC<TrailerThumbnailProps> = ({
  titleLine1,
  titleLine2,
}) => {
  const [handle] = useState(() =>
    delayRender("TrailerThumbnail Newsreader fonts"),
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
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 73% 38%, rgba(245,215,155,0.5) 0%, rgba(232,180,96,0.2) 14%, rgba(11,26,43,0) 38%), radial-gradient(circle at 80% 66%, rgba(120,155,205,0.26) 0%, rgba(11,26,43,0) 34%), linear-gradient(120deg, #0B1A2B 0%, #101B2A 34%, #131B23 62%, #0A1118 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          right: -80,
          top: -30,
          width: 860,
          height: 860,
          borderRadius: "50%",
          background:
            "conic-gradient(from 25deg, rgba(232,201,138,0.18) 0deg, transparent 70deg, rgba(232,201,138,0.08) 150deg, transparent 220deg, rgba(166,189,220,0.14) 305deg, transparent 360deg)",
          filter: "blur(2px)",
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 118,
          top: 124,
          width: 500,
          height: 500,
          borderRadius: "50%",
          border: "2px solid rgba(232,201,138,0.2)",
          boxShadow:
            "0 0 90px rgba(232,201,138,0.08), inset 0 0 60px rgba(232,201,138,0.05)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -20,
          top: 248,
          width: 820,
          height: 190,
          borderRadius: 999,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(232,201,138,0.1) 35%, rgba(232,201,138,0.18) 50%, rgba(255,255,255,0) 100%)",
          filter: "blur(28px)",
          transform: "rotate(-12deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 30,
          top: 560,
          width: 640,
          height: 150,
          borderRadius: 999,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(122,163,214,0.1) 35%, rgba(122,163,214,0.18) 50%, rgba(255,255,255,0) 100%)",
          filter: "blur(26px)",
          transform: "rotate(9deg)",
        }}
      />

      {Array.from({ length: 32 }, (_, i) => {
        const left = 54 + ((i * 131) % 900);
        const top = 40 + ((i * 79) % 980);
        const size = 2 + (i % 4);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left,
              top,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: THUMBNAIL_CREAM,
              opacity: 0.3 + (i % 5) * 0.08,
              boxShadow: `0 0 ${size * 5}px rgba(243,237,226,0.45)`,
            }}
          />
        );
      })}

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(11,26,43,0.98) 0%, rgba(11,26,43,0.95) 26%, rgba(11,26,43,0.84) 45%, rgba(11,26,43,0.4) 60%, rgba(11,26,43,0) 74%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 132,
          top: 110,
          right: 800,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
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

        <div style={{ marginTop: 34 }}>
          <p
            style={{
              margin: 0,
              color: THUMBNAIL_CREAM,
              fontFamily: FONT_FAMILY,
              fontSize: 108,
              fontWeight: 400,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
            }}
          >
            {titleLine1}
          </p>
          <p
            style={{
              margin: "8px 0 0",
              color: THUMBNAIL_GOLD,
              fontFamily: FONT_FAMILY,
              fontStyle: "italic",
              fontSize: 116,
              fontWeight: 400,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
            }}
          >
            {titleLine2}
          </p>
        </div>

        <p
          style={{
            margin: "22px 0 0",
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

        <p
          style={{
            margin: "26px 0 0",
            color: THUMBNAIL_CREAM,
            fontFamily: FONT_FAMILY,
            fontSize: 32,
            fontWeight: 400,
            lineHeight: 1.32,
            maxWidth: 520,
            opacity: 0.9,
          }}
        >
          Channel trailer
          <span style={{ color: THUMBNAIL_GOLD }}> · </span>
          story, prayer, night song
        </p>
      </div>

      <div
        style={{
          position: "absolute",
          right: 152,
          top: 186,
          width: 360,
          height: 360,
          borderRadius: "50%",
          background: "rgba(9,20,34,0.22)",
          boxShadow:
            "0 0 80px rgba(232,201,138,0.12), inset 0 0 40px rgba(255,255,255,0.03)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile(THUMBNAIL_QUIET_MARK_ICON)}
          style={{
            width: 220,
            height: 220,
            objectFit: "contain",
            filter: "drop-shadow(0 10px 24px rgba(0,0,0,0.35))",
          }}
        />
      </div>

      <Img
        src={staticFile(THUMBNAIL_QUIET_MARK_ICON)}
        style={{
          position: "absolute",
          left: 132,
          bottom: 72,
          width: 86,
          height: 86,
          objectFit: "contain",
        }}
      />
    </AbsoluteFill>
  );
};
