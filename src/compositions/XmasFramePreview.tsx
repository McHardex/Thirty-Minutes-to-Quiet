import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Img,
  staticFile,
} from "remotion";
import {
  ChristmasEdition,
  ChristmasNightPlate,
} from "../components/ChristmasEdition";
import { SyncedNarrationText } from "../components/SyncedNarrationText";
import {
  THUMBNAIL_FONT_ITALIC,
  THUMBNAIL_FONT_REGULAR,
  THUMBNAIL_GOLD,
  THUMBNAIL_KIDS_SUBLINE,
  THUMBNAIL_NAVY,
  THUMBNAIL_QUIET_MARK_ICON,
  THUMBNAIL_RITUAL_LABEL,
} from "../constants/thumbnail";

const SHORE =
  "Then God spoke to the fish. The fish brought Jonah to the shore. Jonah stepped onto dry land.";

const StoryLine: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: "16.7%",
      width: "66.4%",
      top: "78.6%",
      display: "flex",
      justifyContent: "center",
    }}
  >
    <SyncedNarrationText
      text={SHORE}
      narrationDurationFrames={13 * 30}
      fromFrame={12}
      fontSize={44}
      lineHeight={1.35}
      style={{ textAlign: "center" }}
    />
  </div>
);

export const XmasFrame169: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B1A2B" }}>
    <Img
      src={staticFile("episodes/ep03/images/07-safe-on-shore.jpg")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <ChristmasEdition variant="landscape" />
    <StoryLine />
  </AbsoluteFill>
);

export const XmasFrame916: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0B1A2B" }}>
    <Img
      src={staticFile("episodes/ep03/images/shorts/07-safe-on-shore.jpg")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <ChristmasEdition variant="short" />
    <StoryLine />
  </AbsoluteFill>
);

const FONT = "TMQNewsreader";

/**
 * Daniel-bold Christmas edition thumb.
 * QuietMark icon only (no wordmark badge). Fixed subline.
 * Right plate = candlelit night atmosphere — not banned photo cuts.
 */
export const XmasThumbnail: React.FC = () => {
  const [handle] = useState(() => delayRender("thumbnail fonts"));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const regular = new FontFace(
        FONT,
        `url(${staticFile(THUMBNAIL_FONT_REGULAR)})`,
        { weight: "400", style: "normal" },
      );
      const italic = new FontFace(
        FONT,
        `url(${staticFile(THUMBNAIL_FONT_ITALIC)})`,
        { weight: "400", style: "italic" },
      );
      const faces = await Promise.all([regular.load(), italic.load()]);
      for (const face of faces) {
        document.fonts.add(face);
      }
      await document.fonts.ready;
      if (!cancelled) {
        setReady(true);
        continueRender(handle);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return (
    <AbsoluteFill
      style={{ backgroundColor: THUMBNAIL_NAVY, opacity: ready ? 1 : 0 }}
    >
      <div
        style={{
          position: "absolute",
          left: "38%",
          top: 0,
          right: 0,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        <ChristmasNightPlate />
      </div>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(11,26,43,0.97) 0%, rgba(11,26,43,0.92) 22%, rgba(11,26,43,0.72) 38%, rgba(11,26,43,0.28) 55%, rgba(11,26,43,0) 72%)",
        }}
      />
      <div style={{ position: "absolute", left: 148, top: 168 }}>
        <p
          style={{
            margin: 0,
            color: THUMBNAIL_GOLD,
            fontFamily: FONT,
            fontSize: 22,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
          }}
        >
          {THUMBNAIL_RITUAL_LABEL}
        </p>
        <p
          style={{
            margin: "48px 0 0",
            color: "#F3EDE2",
            fontFamily: FONT,
            fontSize: 72,
            lineHeight: 1.05,
            fontWeight: 400,
            maxWidth: 520,
          }}
        >
          Christmas
        </p>
        <p
          style={{
            margin: "6px 0 0",
            color: THUMBNAIL_GOLD,
            fontFamily: FONT,
            fontSize: 64,
            fontStyle: "italic",
            lineHeight: 1.05,
          }}
        >
          Quiet
        </p>
        <p
          style={{
            margin: "36px 0 0",
            color: THUMBNAIL_GOLD,
            fontFamily: FONT,
            fontSize: 18,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
          }}
        >
          {THUMBNAIL_KIDS_SUBLINE}
        </p>
      </div>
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
