import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { EpisodeThumbnail } from "../components/EpisodeThumbnail";
import { ChristmasFrame, PlainBell } from "../components/ChristmasFrame";
import { SyncedNarrationText } from "../components/SyncedNarrationText";

const SHORE_LINE =
  "Then God spoke to the fish. The fish brought Jonah to the shore. Jonah stepped onto dry land.";

const SPEAK_SEC = 13;

/**
 * Real Jonah shore plate, full-bleed, with the locked frame over the edges only.
 * Karaoke sits above the frame so the line stays readable.
 */
export const XmasFrame169: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1A2B" }}>
      <Img
        src={staticFile("episodes/ep03/images/07-safe-on-shore.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <ChristmasFrame variant="landscape" />
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          padding: "0 140px 120px",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            width: "100%",
            textAlign: "center",
            padding: "36px 48px 28px",
            background:
              "linear-gradient(180deg, transparent 0%, rgba(8, 10, 16, 0.55) 28%, rgba(8, 10, 16, 0.72) 100%)",
          }}
        >
          <SyncedNarrationText
            text={SHORE_LINE}
            narrationDurationFrames={SPEAK_SEC * 30}
            fromFrame={12}
            fontSize={44}
            lineHeight={1.45}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Same shore story as a Short. Bell stays in the top-left sky. */
export const XmasFrame916: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1A2B" }}>
      <Img
        src={staticFile("episodes/ep03/images/shorts/07-safe-on-shore.jpg")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <ChristmasFrame variant="short" />
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingLeft: 48,
          paddingRight: 48,
          paddingBottom: 150,
        }}
      >
        <SyncedNarrationText
          text={SHORE_LINE}
          narrationDurationFrames={SPEAK_SEC * 30}
          fromFrame={12}
          fontSize={44}
          lineHeight={1.45}
          style={{ maxWidth: 920, textAlign: "center" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Daniel-bold still. Same plain bell, large, on the right third only.
 * Type column, QuietMark, and the duration corner stay empty.
 */
export const XmasThumbnail: React.FC = () => {
  return (
    <AbsoluteFill>
      <EpisodeThumbnail
        slug="ep-03-jonah-and-the-big-fish"
        artPath="episodes/ep-03-jonah-and-the-big-fish/thumbnail-art.png"
        storyHook="Jonah and the Big Fish"
      />
      <div
        style={{
          position: "absolute",
          top: 28,
          right: 96,
          pointerEvents: "none",
        }}
      >
        <PlainBell height={400} />
      </div>
    </AbsoluteFill>
  );
};
