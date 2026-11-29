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
  THUMBNAIL_KIDS_SUBLINE,
  THUMBNAIL_NAVY,
  THUMBNAIL_QUIET_MARK_ICON,
  THUMBNAIL_RITUAL_LABEL,
} from "../constants/thumbnail";

const FONT_FAMILY = "TMQNewsreader";
const WIDTH = 1080;
const HEIGHT = 1920;

export type TrailerCoverVerticalProps = {
  titleLine1: string;
  titleLine2: string;
};

/** Vertical cover/poster for the trailer: 9:16, brand-led, abstract prayer glow. */
export const TrailerCoverVertical: React.FC<TrailerCoverVerticalProps> = ({
  titleLine1,
  titleLine2,
}) => {
  const [handle] = useState(() =>
    delayRender("TrailerCoverVertical Newsreader fonts"),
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
        width: WIDTH,
        height: HEIGHT,
        backgroundColor: THUMBNAIL_NAVY,
        overflow: "hidden",
        opacity: fontsReady ? 1 : 0,
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 54% 26%, rgba(245,215,155,0.55) 0%, rgba(232,180,96,0.22) 14%, rgba(11,26,43,0) 38%), radial-gradient(circle at 68% 58%, rgba(120,155,205,0.22) 0%, rgba(11,26,43,0) 32%), linear-gradient(180deg, #0B1A2B 0%, #101B2A 36%, #131B23 66%, #0A1118 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 160,
          width: 800,
          height: 800,
          borderRadius: "50%",
          background:
            "conic-gradient(from 25deg, rgba(232,201,138,0.18) 0deg, transparent 70deg, rgba(232,201,138,0.08) 150deg, transparent 220deg, rgba(166,189,220,0.14) 305deg, transparent 360deg)",
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 245,
          top: 270,
          width: 590,
          height: 590,
          borderRadius: "50%",
          border: "2px solid rgba(232,201,138,0.2)",
          boxShadow:
            "0 0 90px rgba(232,201,138,0.08), inset 0 0 60px rgba(232,201,138,0.05)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 36,
          top: 462,
          width: 980,
          height: 180,
          borderRadius: 999,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(232,201,138,0.08) 32%, rgba(232,201,138,0.18) 50%, rgba(255,255,255,0) 100%)",
          filter: "blur(30px)",
          transform: "rotate(-10deg)",
        }}
      />

      {Array.from({ length: 34 }, (_, i) => {
        const left = 40 + ((i * 97) % 1000);
        const top = 36 + ((i * 143) % 1820);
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
              opacity: 0.28 + (i % 5) * 0.08,
              boxShadow: `0 0 ${size * 5}px rgba(243,237,226,0.4)`,
            }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 345,
          top: 368,
          width: 392,
          height: 392,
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
            width: 236,
            height: 236,
            objectFit: "contain",
            filter: "drop-shadow(0 10px 24px rgba(0,0,0,0.35))",
          }}
        />
      </div>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(11,26,43,0.08) 0%, rgba(11,26,43,0) 24%, rgba(11,26,43,0) 56%, rgba(11,26,43,0.62) 80%, rgba(11,26,43,0.9) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 86,
          right: 86,
          bottom: 188,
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
            fontSize: 24,
            fontWeight: 400,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            lineHeight: 1.2,
          }}
        >
          {THUMBNAIL_RITUAL_LABEL}
        </p>

        <p
          style={{
            margin: "26px 0 0",
            color: THUMBNAIL_CREAM,
            fontFamily: FONT_FAMILY,
            fontSize: 96,
            fontWeight: 400,
            lineHeight: 0.98,
            letterSpacing: "-0.03em",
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
            fontSize: 104,
            fontWeight: 400,
            lineHeight: 0.98,
            letterSpacing: "-0.03em",
          }}
        >
          {titleLine2}
        </p>

        <p
          style={{
            margin: "26px 0 0",
            color: THUMBNAIL_GOLD,
            fontFamily: FONT_FAMILY,
            fontSize: 20,
            fontWeight: 400,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            lineHeight: 1.3,
            opacity: 0.94,
          }}
        >
          {THUMBNAIL_KIDS_SUBLINE}
        </p>

        <p
          style={{
            margin: "20px 0 0",
            color: THUMBNAIL_CREAM,
            fontFamily: FONT_FAMILY,
            fontSize: 32,
            fontWeight: 400,
            lineHeight: 1.26,
            maxWidth: 700,
            opacity: 0.92,
          }}
        >
          Channel trailer
          <span style={{ color: THUMBNAIL_GOLD }}> · </span>
          story, prayer, night song
        </p>
      </div>
    </AbsoluteFill>
  );
};
