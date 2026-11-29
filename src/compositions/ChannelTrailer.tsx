import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KenBurnsImage } from "../components/KenBurnsImage";
import { QuietMark } from "../components/QuietMark";
import { SafeAudio } from "../components/SafeAudio";
import { CREAM_TEXT, MUSIC_PRAYER } from "../constants/timeline";
import {
  CHANNEL_TRAILER_FRAMES,
  CHANNEL_TRAILER_SEC,
  TRAILER_BRAND_END_SEC,
  TRAILER_CROSSFADE_SEC,
  TRAILER_PLATES,
  TRAILER_PRAYER_END_SEC,
  TRAILER_PRAYER_TASTE,
  TRAILER_RITUAL_END_SEC,
} from "../timeline/channelTrailer";
import { isShortsVerticalPlate } from "../timeline/shortsMeta";
import { YOUTUBE_BRAND } from "../timeline/youtubeMeta";
import { MASTER_AUDIO_PATHS } from "../types/episode";

export type ChannelTrailerProps = {
  prayerAvailable: boolean;
  storyPlate: string;
  prayerPlate: string;
  lullabyPlate: string;
  brandPlate: string;
};

const Plate: React.FC<{
  srcPath: string;
  durationInFrames: number;
  dim?: number;
  vignette?: number;
}> = ({ srcPath, durationInFrames, dim = 0.34, vignette = 0.55 }) => (
  <KenBurnsImage
    srcPath={srcPath}
    direction="drift"
    durationInFrames={durationInFrames}
    fit={isShortsVerticalPlate(srcPath) ? "cover" : "blur-fill"}
    motionAmount={0.35}
    motionEase="decelerate"
    dim={dim}
    vignette={vignette}
  />
);

/**
 * Soft enter/exit using the Sequence's own length.
 * Remotion's useVideoConfig().durationInFrames is the composition length —
 * never use it for per-beat fades inside a Sequence.
 */
const useGate = (
  sequenceFrames: number,
  fadeSec: number = TRAILER_CROSSFADE_SEC,
): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = Math.max(1, Math.round(fadeSec * fps));
  const exitStart = Math.max(fade, sequenceFrames - fade);
  return (
    interpolate(frame, [0, fade], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    }) *
    interpolate(frame, [exitStart, sequenceFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    })
  );
};

const BrandOpen: React.FC<{ plate: string; durationInFrames: number }> = ({
  plate,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gate = useGate(durationInFrames, 0.9);
  const markIn = Math.round(0.35 * fps);
  const markOpacity =
    interpolate(frame, [0, markIn], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(
      frame,
      [
        durationInFrames - Math.round(1.15 * fps),
        durationInFrames - Math.round(0.4 * fps),
      ],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

  return (
    <AbsoluteFill style={{ opacity: gate }}>
      <Plate srcPath={plate} durationInFrames={durationInFrames} dim={0.42} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 56px",
          opacity: markOpacity,
        }}
      >
        <QuietMark
          size={168}
          opacity={1}
          label={YOUTUBE_BRAND.channelName}
          labelFontSize={26}
        />
        <p
          style={{
            margin: "36px 0 0",
            color: CREAM_TEXT,
            opacity: 0.72,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 30,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            textAlign: "center",
            textShadow: "0 2px 18px rgba(0, 0, 0, 0.55)",
          }}
        >
          Christian bedtime for kids
        </p>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PrayerTaste: React.FC<{ plate: string; durationInFrames: number }> = ({
  plate,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gate = useGate(durationInFrames, 1.0);
  /** Pull prayer copy off before the next beat's label rises. */
  const textHold = interpolate(
    frame,
    [
      durationInFrames - Math.round(1.35 * fps),
      durationInFrames - Math.round(0.55 * fps),
    ],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ opacity: gate }}>
      <Plate srcPath={plate} durationInFrames={durationInFrames} dim={0.48} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 64px",
          opacity: textHold,
        }}
      >
        <div style={{ maxWidth: 900, textAlign: "center" }}>
          <p
            style={{
              margin: 0,
              color: CREAM_TEXT,
              opacity: 0.55,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 24,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              textShadow: "0 2px 16px rgba(0, 0, 0, 0.5)",
            }}
          >
            Prayer
          </p>
          {TRAILER_PRAYER_TASTE.map((line, index) => {
            const lineStart = Math.round((0.55 + index * 1.55) * fps);
            const lineOpacity = interpolate(
              frame,
              [lineStart, lineStart + Math.round(0.5 * fps)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return (
              <p
                key={line}
                style={{
                  margin: index === 0 ? "28px 0 0" : "14px 0 0",
                  color: CREAM_TEXT,
                  opacity: lineOpacity * 0.94,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: 46,
                  lineHeight: 1.35,
                  fontWeight: 400,
                  textShadow: "0 3px 28px rgba(0, 0, 0, 0.65)",
                }}
              >
                {line}
              </p>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const RitualBeat: React.FC<{
  plate: string;
  label: string;
  line: string;
  durationInFrames: number;
}> = ({ plate, label, line, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gate = useGate(durationInFrames, 0.85);
  const textIn = interpolate(
    frame,
    [Math.round(0.45 * fps), Math.round(1.0 * fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const textOut = interpolate(
    frame,
    [
      durationInFrames - Math.round(1.2 * fps),
      durationInFrames - Math.round(0.45 * fps),
    ],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ opacity: gate }}>
      <Plate srcPath={plate} durationInFrames={durationInFrames} dim={0.38} />
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingLeft: 56,
          paddingRight: 56,
          paddingBottom: 160,
          opacity: textIn * textOut,
        }}
      >
        <div style={{ maxWidth: 920, textAlign: "center" }}>
          <p
            style={{
              margin: 0,
              color: CREAM_TEXT,
              opacity: 0.55,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 24,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              textShadow: "0 2px 16px rgba(0, 0, 0, 0.5)",
            }}
          >
            {label}
          </p>
          <p
            style={{
              margin: "18px 0 0",
              color: CREAM_TEXT,
              opacity: 0.92,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 44,
              lineHeight: 1.28,
              textShadow: "0 3px 26px rgba(0, 0, 0, 0.65)",
            }}
          >
            {line}
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const TrailerCta: React.FC<{ plate: string; durationInFrames: number }> = ({
  plate,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeIn = interpolate(frame, [0, Math.round(1.15 * fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [
      durationInFrames - Math.round(2.4 * fps),
      durationInFrames - Math.round(0.15 * fps),
    ],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      <Plate srcPath={plate} durationInFrames={durationInFrames} dim={0.55} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 56px",
        }}
      >
        <QuietMark size={132} opacity={1} />
        <h1
          style={{
            margin: "32px 0 0",
            color: CREAM_TEXT,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 58,
            fontWeight: 400,
            lineHeight: 1.15,
            textAlign: "center",
            textShadow: "0 4px 32px rgba(0, 0, 0, 0.7)",
          }}
        >
          A Quiet Half-Hour tonight
        </h1>
        <p
          style={{
            margin: "22px 0 0",
            color: CREAM_TEXT,
            opacity: 0.7,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 28,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            textAlign: "center",
            textShadow: "0 2px 18px rgba(0, 0, 0, 0.55)",
          }}
        >
          {YOUTUBE_BRAND.channelName}
        </p>
        <p
          style={{
            margin: "18px 0 0",
            color: CREAM_TEXT,
            opacity: 0.5,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 24,
            textAlign: "center",
            textShadow: "0 2px 16px rgba(0, 0, 0, 0.5)",
          }}
        >
          Story · Prayer · Night song
        </p>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Channel trailer — scroll-stop 9:16 Remotion piece that names the ritual
 * and invites parents into a Quiet Half-Hour. Not a cut of any episode.
 */
export const ChannelTrailer: React.FC<ChannelTrailerProps> = ({
  prayerAvailable,
  storyPlate,
  prayerPlate,
  lullabyPlate,
  brandPlate,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const brandFrom = 0;
  const brandDur = Math.round((TRAILER_BRAND_END_SEC + 0.55) * fps);
  const prayerFrom = Math.round((TRAILER_BRAND_END_SEC - 0.55) * fps);
  const prayerDur = Math.round(
    (TRAILER_PRAYER_END_SEC - TRAILER_BRAND_END_SEC + 1.1) * fps,
  );

  const ritualSpan = TRAILER_RITUAL_END_SEC - TRAILER_PRAYER_END_SEC;
  const beat = ritualSpan / 3;
  const overlap = 0.55;
  const storyFrom = Math.round((TRAILER_PRAYER_END_SEC - 0.45) * fps);
  const storyDur = Math.round((beat + overlap * 2) * fps);
  const prayerBeatFrom = Math.round((TRAILER_PRAYER_END_SEC + beat - overlap) * fps);
  const prayerBeatDur = Math.round((beat + overlap * 2) * fps);
  const lullabyFrom = Math.round(
    (TRAILER_PRAYER_END_SEC + beat * 2 - overlap) * fps,
  );
  const lullabyDur = Math.round((beat + overlap * 2) * fps);
  const ctaFrom = Math.round((TRAILER_RITUAL_END_SEC - 0.5) * fps);
  const ctaDur = durationInFrames - ctaFrom;

  const bedVolume = interpolate(
    frame,
    [
      0,
      Math.round(1.4 * fps),
      durationInFrames - Math.round(2.4 * fps),
      durationInFrames,
    ],
    [0, MUSIC_PRAYER * 0.62, MUSIC_PRAYER * 0.55, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080C" }}>
      <SafeAudio
        name="TrailerPrayerBed"
        srcPath={MASTER_AUDIO_PATHS.prayer}
        available={prayerAvailable}
        volume={bedVolume}
      />

      <Sequence from={brandFrom} durationInFrames={brandDur} name="Brand">
        <BrandOpen plate={brandPlate} durationInFrames={brandDur} />
      </Sequence>

      <Sequence from={prayerFrom} durationInFrames={prayerDur} name="PrayerTaste">
        <PrayerTaste plate={prayerPlate} durationInFrames={prayerDur} />
      </Sequence>

      <Sequence from={storyFrom} durationInFrames={storyDur} name="RitualStory">
        <RitualBeat
          plate={storyPlate}
          label="Story"
          line="A calm Bible moment"
          durationInFrames={storyDur}
        />
      </Sequence>

      <Sequence
        from={prayerBeatFrom}
        durationInFrames={prayerBeatDur}
        name="RitualPrayer"
      >
        <RitualBeat
          plate={prayerPlate}
          label="Prayer"
          line="A quiet word with God"
          durationInFrames={prayerBeatDur}
        />
      </Sequence>

      <Sequence
        from={lullabyFrom}
        durationInFrames={lullabyDur}
        name="RitualLullaby"
      >
        <RitualBeat
          plate={lullabyPlate}
          label="Night song"
          line="A familiar lullaby"
          durationInFrames={lullabyDur}
        />
      </Sequence>

      <Sequence from={ctaFrom} durationInFrames={ctaDur} name="CTA">
        <TrailerCta plate={lullabyPlate} durationInFrames={ctaDur} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const channelTrailerDefaultProps = (): ChannelTrailerProps => ({
  prayerAvailable: false,
  storyPlate: TRAILER_PLATES.story,
  prayerPlate: TRAILER_PLATES.prayer,
  lullabyPlate: TRAILER_PLATES.lullaby,
  brandPlate: TRAILER_PLATES.brand,
});

export { CHANNEL_TRAILER_FRAMES, CHANNEL_TRAILER_SEC };
