import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Img,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";
import { QuietMark } from "../components/QuietMark";
import {
  INSTAGRAM_CAROUSEL_HEIGHT,
  INSTAGRAM_CAROUSEL_WIDTH,
} from "../constants/instagramCarousel";
import {
  THUMBNAIL_CREAM,
  THUMBNAIL_FONT_ITALIC,
  THUMBNAIL_FONT_REGULAR,
  THUMBNAIL_GOLD,
  THUMBNAIL_NAVY,
  THUMBNAIL_QUIET_MARK_ICON,
  THUMBNAIL_RITUAL_LABEL,
  splitStoryHook,
} from "../constants/thumbnail";

const FONT_FAMILY = "TMQNewsreader";

const SIDE_PAD = 72;
const TOP_SAFE = 96;
const BOTTOM_SAFE = 120;

export type InstagramCarouselSlide = 1 | 2 | 3 | 4;

export type InstagramCarouselProps = {
  slug: string;
  slide: InstagramCarouselSlide;
  /** public/-relative cover art (thumbnail plate). */
  coverArtPath: string;
  /** public/-relative clean story scene. */
  storyImagePath: string;
  storyCaption: string;
  episodeTitle: string;
  /** Parent-facing one-liner on slide 1. */
  parentHook: string;
  verseReference: string;
  verseText: string;
};

const useNewsreaderFonts = (): boolean => {
  const [handle] = useState(() =>
    delayRender("InstagramCarousel Newsreader fonts"),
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

  return fontsReady;
};

const BrandScrim: React.FC<{ strength?: number }> = ({ strength = 1 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(11,16,38,${0.35 * strength}) 0%, rgba(11,16,38,0) 28%, rgba(11,16,38,0) 48%, rgba(11,16,38,${0.55 * strength}) 72%, rgba(11,16,38,${0.88 * strength}) 100%)`,
    }}
  />
);

const RitualLabel: React.FC = () => (
  <p
    style={{
      margin: 0,
      color: THUMBNAIL_GOLD,
      fontFamily: FONT_FAMILY,
      fontSize: 22,
      fontWeight: 400,
      letterSpacing: "0.26em",
      textTransform: "uppercase",
      lineHeight: 1.2,
    }}
  >
    {THUMBNAIL_RITUAL_LABEL}
  </p>
);

const CoverSlide: React.FC<{
  coverArtPath: string;
  episodeTitle: string;
  parentHook: string;
}> = ({ coverArtPath, episodeTitle, parentHook }) => {
  const { line1, line2 } = splitStoryHook(episodeTitle);
  const titleSize =
    line1.length + (line2?.length ?? 0) > 34 ? 62 : line2 ? 68 : 74;

  return (
    <AbsoluteFill
      style={{
        width: INSTAGRAM_CAROUSEL_WIDTH,
        height: INSTAGRAM_CAROUSEL_HEIGHT,
        backgroundColor: THUMBNAIL_NAVY,
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile(coverArtPath)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 42%",
        }}
      />
      <BrandScrim />
      <div
        style={{
          position: "absolute",
          left: SIDE_PAD,
          right: SIDE_PAD,
          bottom: BOTTOM_SAFE,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 18,
        }}
      >
        <RitualLabel />
        <div>
          <p
            style={{
              margin: 0,
              color: THUMBNAIL_CREAM,
              fontFamily: FONT_FAMILY,
              fontSize: titleSize,
              fontWeight: 400,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            {line1}
          </p>
          {line2 ? (
            <p
              style={{
                margin: "6px 0 0",
                color: THUMBNAIL_GOLD,
                fontFamily: FONT_FAMILY,
                fontStyle: "italic",
                fontSize: titleSize,
                fontWeight: 400,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
              }}
            >
              {line2}
            </p>
          ) : null}
        </div>
        <p
          style={{
            margin: 0,
            color: THUMBNAIL_CREAM,
            fontFamily: FONT_FAMILY,
            fontSize: 30,
            fontWeight: 400,
            lineHeight: 1.35,
            maxWidth: 820,
            opacity: 0.94,
          }}
        >
          {parentHook}
        </p>
      </div>
    </AbsoluteFill>
  );
};

const StorySlide: React.FC<{
  storyImagePath: string;
  storyCaption: string;
}> = ({ storyImagePath, storyCaption }) => (
  <AbsoluteFill
    style={{
      width: INSTAGRAM_CAROUSEL_WIDTH,
      height: INSTAGRAM_CAROUSEL_HEIGHT,
      backgroundColor: THUMBNAIL_NAVY,
      overflow: "hidden",
    }}
  >
    <Img
      src={staticFile(storyImagePath)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: "center center",
      }}
    />
    <BrandScrim strength={1.1} />
    <div
      style={{
        position: "absolute",
        left: SIDE_PAD,
        right: SIDE_PAD,
        bottom: BOTTOM_SAFE,
      }}
    >
      <p
        style={{
          margin: 0,
          color: THUMBNAIL_CREAM,
          fontFamily: FONT_FAMILY,
          fontSize: 40,
          fontWeight: 400,
          lineHeight: 1.32,
          letterSpacing: "-0.01em",
          textShadow: "0 2px 24px rgba(0,0,0,0.45)",
        }}
      >
        {storyCaption}
      </p>
    </div>
  </AbsoluteFill>
);

const VerseSlide: React.FC<{
  verseReference: string;
  verseText: string;
}> = ({ verseReference, verseText }) => {
  const refDisplay = verseReference.replace(/\s*\(NKJV\)\s*/i, "").trim();

  return (
    <AbsoluteFill
      style={{
        width: INSTAGRAM_CAROUSEL_WIDTH,
        height: INSTAGRAM_CAROUSEL_HEIGHT,
        backgroundColor: THUMBNAIL_NAVY,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 18%, rgba(232,201,138,0.14) 0%, rgba(11,16,38,0) 42%), linear-gradient(180deg, #0B1026 0%, #10182A 55%, #0A0F1C 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: SIDE_PAD,
          right: SIDE_PAD,
          top: TOP_SAFE,
          bottom: BOTTOM_SAFE + 48,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 36,
        }}
      >
        <RitualLabel />
        <p
          style={{
            margin: 0,
            color: THUMBNAIL_CREAM,
            fontFamily: FONT_FAMILY,
            fontSize: 44,
            fontWeight: 400,
            lineHeight: 1.38,
            letterSpacing: "-0.01em",
          }}
        >
          {verseText}
        </p>
        <VerseReferencePill reference={refDisplay} />
      </div>
    </AbsoluteFill>
  );
};

const VerseReferencePill: React.FC<{ reference: string }> = ({
  reference,
}) => (
  <div
    style={{
      alignSelf: "flex-start",
      padding: "14px 28px",
      borderRadius: 999,
      border: `2px solid ${THUMBNAIL_GOLD}`,
      backgroundColor: "rgba(232,201,138,0.12)",
    }}
  >
    <span
      style={{
        color: THUMBNAIL_GOLD,
        fontFamily: FONT_FAMILY,
        fontSize: 28,
        fontWeight: 400,
        letterSpacing: "0.04em",
      }}
    >
      {reference}
    </span>
  </div>
);

const CtaSlide: React.FC<{ episodeTitle: string }> = ({ episodeTitle }) => (
  <AbsoluteFill
    style={{
      width: INSTAGRAM_CAROUSEL_WIDTH,
      height: INSTAGRAM_CAROUSEL_HEIGHT,
      backgroundColor: THUMBNAIL_NAVY,
      overflow: "hidden",
    }}
  >
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 54% 22%, rgba(245,215,155,0.42) 0%, rgba(232,180,96,0.16) 16%, rgba(11,16,38,0) 40%), linear-gradient(180deg, #0B1026 0%, #121B2C 50%, #0A0F18 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 280,
        transform: "translateX(-50%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 280,
        height: 280,
        borderRadius: "50%",
        background: "rgba(9,20,34,0.28)",
        boxShadow:
          "0 0 72px rgba(232,201,138,0.14), inset 0 0 36px rgba(255,255,255,0.04)",
      }}
    >
      <Img
        src={staticFile(THUMBNAIL_QUIET_MARK_ICON)}
        style={{
          width: 168,
          height: 168,
          objectFit: "contain",
        }}
      />
    </div>
    <div
      style={{
        position: "absolute",
        left: SIDE_PAD,
        right: SIDE_PAD,
        bottom: BOTTOM_SAFE,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 20,
      }}
    >
      <RitualLabel />
      <p
        style={{
          margin: 0,
          color: THUMBNAIL_CREAM,
          fontFamily: FONT_FAMILY,
          fontSize: 52,
          fontWeight: 400,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
        }}
      >
        Tonight&apos;s full bedtime routine
      </p>
      <p
        style={{
          margin: 0,
          color: THUMBNAIL_GOLD,
          fontFamily: FONT_FAMILY,
          fontStyle: "italic",
          fontSize: 36,
          fontWeight: 400,
          lineHeight: 1.28,
        }}
      >
        Story · Prayer · Lullaby — 30 minutes on YouTube
      </p>
      <p
        style={{
          margin: "8px 0 0",
          color: THUMBNAIL_GOLD,
          fontFamily: FONT_FAMILY,
          fontSize: 32,
          fontWeight: 400,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        Link in bio
      </p>
      <p
        style={{
          margin: "4px 0 0",
          color: THUMBNAIL_CREAM,
          fontFamily: FONT_FAMILY,
          fontSize: 26,
          opacity: 0.72,
        }}
      >
        {episodeTitle}
      </p>
      <QuietMark size={56} opacity={0.85} label={null} />
    </div>
  </AbsoluteFill>
);

export const InstagramCarousel: React.FC<InstagramCarouselProps> = (props) => {
  const fontsReady = useNewsreaderFonts();

  const body = (() => {
    switch (props.slide) {
      case 1:
        return (
          <CoverSlide
            coverArtPath={props.coverArtPath}
            episodeTitle={props.episodeTitle}
            parentHook={props.parentHook}
          />
        );
      case 2:
        return (
          <StorySlide
            storyImagePath={props.storyImagePath}
            storyCaption={props.storyCaption}
          />
        );
      case 3:
        return (
          <VerseSlide
            verseReference={props.verseReference}
            verseText={props.verseText}
          />
        );
      case 4:
        return <CtaSlide episodeTitle={props.episodeTitle} />;
      default:
        return null;
    }
  })();

  return (
    <AbsoluteFill
      style={{
        width: INSTAGRAM_CAROUSEL_WIDTH,
        height: INSTAGRAM_CAROUSEL_HEIGHT,
        opacity: fontsReady ? 1 : 0,
      }}
    >
      {body}
    </AbsoluteFill>
  );
};