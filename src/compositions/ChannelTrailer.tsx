import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { QuietMark } from "../components/QuietMark";
import { SafeAudio } from "../components/SafeAudio";
import { CREAM_TEXT, MUSIC_PRAYER } from "../constants/timeline";
import {
  CHANNEL_TRAILER_FRAMES,
  CHANNEL_TRAILER_SEC,
  TRAILER_BRAND_END_SEC,
  TRAILER_CROSSFADE_SEC,
  TRAILER_PRAYER_END_SEC,
  TRAILER_PRAYER_TASTE,
  TRAILER_RITUAL_END_SEC,
} from "../timeline/channelTrailer";
import { YOUTUBE_BRAND } from "../timeline/youtubeMeta";
import { MASTER_AUDIO_PATHS } from "../types/episode";

export type ChannelTrailerProps = {
  prayerAvailable: boolean;
};

/** Soft enter/exit using the Sequence's own length (not composition length). */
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

type AtmosphereMood = "night" | "amber" | "ember" | "dawn";

const moodWash: Record<AtmosphereMood, string> = {
  night:
    "radial-gradient(ellipse 90% 70% at 50% 42%, #1a2840 0%, #0a1018 55%, #05080C 100%)",
  amber:
    "radial-gradient(ellipse 85% 65% at 50% 48%, #2a2218 0%, #12100e 50%, #05080C 100%)",
  ember:
    "radial-gradient(ellipse 80% 60% at 48% 45%, #2c1c14 0%, #140e0c 52%, #05080C 100%)",
  dawn:
    "radial-gradient(ellipse 95% 70% at 50% 40%, #243044 0%, #101820 50%, #05080C 100%)",
};

/** Full-bleed abstract night field — ribbons, orbs, rotating arcs, star dust. */
const AbstractField: React.FC<{ mood?: AtmosphereMood }> = ({
  mood = "night",
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const isLandscape = width > height;

  const breath = 0.5 + 0.5 * Math.sin(t * 0.65);
  const driftX = Math.sin(t * 0.28) * 48;
  const driftY = Math.cos(t * 0.22) * 40;
  const orbPulse = 0.55 + 0.45 * Math.sin(t * 0.85);
  const spin = t * 12;
  const spinSlow = t * -7;

  const stars = React.useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const seed = i * 17.13;
        return {
          x: ((seed * 73) % 1000) / 10,
          y: ((seed * 41) % 1000) / 10,
          size: 1.4 + (i % 5) * 0.85,
          speed: 0.12 + (i % 6) * 0.04,
          phase: i * 0.7,
        };
      }),
    [],
  );

  const ribbons = [
    { top: 22, rot: -12, hue: "rgba(220,170,100,0.22)", delay: 0 },
    { top: 48, rot: 8, hue: "rgba(160,180,210,0.16)", delay: 0.4 },
    { top: 68, rot: -6, hue: "rgba(232,196,140,0.18)", delay: 0.8 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080C", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: moodWash[mood] }} />

      {ribbons.map((r, i) => {
        const wave = Math.sin(t * 0.7 + r.delay) * 18;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "-30%",
              width: "160%",
              top: `${r.top + breath * 3}%`,
              height: "22%",
              background: `linear-gradient(90deg, transparent 0%, ${r.hue} 40%, ${r.hue} 60%, transparent 100%)`,
              filter: "blur(34px)",
              transform: `translateY(${wave + driftY * 0.25}px) rotate(${r.rot + breath * 2}deg)`,
              opacity: 0.75 + breath * 0.2,
            }}
          />
        );
      })}

      {/* Primary warm orb */}
      <div
        style={{
          position: "absolute",
          width: width * (isLandscape ? 0.42 : 0.85),
          height: width * (isLandscape ? 0.42 : 0.85),
          left:
            (isLandscape ? width * 0.6 : width / 2) -
            width * (isLandscape ? 0.21 : 0.425) +
            driftX,
          top: height * (isLandscape ? 0.16 : 0.22) + driftY,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(242,210,150,0.42) 0%, rgba(210,150,80,0.18) 32%, transparent 66%)",
          filter: "blur(6px)",
          opacity: 0.7 + orbPulse * 0.3,
          transform: `scale(${0.9 + orbPulse * 0.16})`,
        }}
      />

      {/* Secondary cool orb */}
      <div
        style={{
          position: "absolute",
          width: width * (isLandscape ? 0.28 : 0.58),
          height: width * (isLandscape ? 0.28 : 0.58),
          left: width * 0.02 - driftX * 0.7,
          top: height * (isLandscape ? 0.58 : 0.52) - driftY * 0.55,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(130,165,200,0.28) 0%, transparent 68%)",
          filter: "blur(10px)",
          opacity: 0.65 + breath * 0.25,
        }}
      />

      {/* Soft rotating arcs */}
      <div
        style={{
          position: "absolute",
          width: width * (isLandscape ? 0.42 : 0.78),
          height: width * (isLandscape ? 0.42 : 0.78),
          left: isLandscape ? "60%" : "50%",
          top: isLandscape ? "38%" : "40%",
          marginLeft: `-${width * (isLandscape ? 0.21 : 0.39)}px`,
          marginTop: `-${width * (isLandscape ? 0.21 : 0.39)}px`,
          borderRadius: "50%",
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(232,200,140,0.2) 40deg, transparent 90deg, rgba(150,175,205,0.14) 160deg, transparent 210deg, rgba(232,200,140,0.12) 280deg, transparent 360deg)",
          filter: "blur(2px)",
          opacity: 0.55 + breath * 0.2,
          transform: `rotate(${spin}deg) scale(${0.94 + breath * 0.08})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: width * (isLandscape ? 0.3 : 0.55),
          height: width * (isLandscape ? 0.3 : 0.55),
          left: isLandscape ? "60%" : "50%",
          top: isLandscape ? "38%" : "40%",
          marginLeft: `-${width * (isLandscape ? 0.15 : 0.275)}px`,
          marginTop: `-${width * (isLandscape ? 0.15 : 0.275)}px`,
          borderRadius: "50%",
          border: "1.5px solid rgba(232,210,170,0.22)",
          boxShadow:
            "0 0 50px rgba(232,196,140,0.12), inset 0 0 40px rgba(232,196,140,0.05)",
          opacity: 0.5 + breath * 0.3,
          transform: `rotate(${spinSlow}deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: width * ((isLandscape ? 0.2 : 0.38) + breath * 0.1),
          height: width * ((isLandscape ? 0.2 : 0.38) + breath * 0.1),
          left: isLandscape ? "60%" : "50%",
          top: isLandscape ? "38%" : "40%",
          marginLeft: `-${(width * ((isLandscape ? 0.2 : 0.38) + breath * 0.1)) / 2}px`,
          marginTop: `-${(width * ((isLandscape ? 0.2 : 0.38) + breath * 0.1)) / 2}px`,
          borderRadius: "50%",
          border: "1px solid rgba(232,210,170,0.28)",
          opacity: 0.45 + orbPulse * 0.25,
        }}
      />

      {/* Floating light beads on orbit */}
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = ((t * 0.35 + i / 5) * Math.PI * 2) % (Math.PI * 2);
        const radius = width * (isLandscape ? 0.16 : 0.28);
        const cx = width * (isLandscape ? 0.6 : 0.5) + Math.cos(ang) * radius;
        const cy = height * (isLandscape ? 0.38 : 0.4) + Math.sin(ang) * radius * 0.72;
        return (
          <div
            key={`bead-${i}`}
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              width: 10 + (i % 3) * 4,
              height: 10 + (i % 3) * 4,
              marginLeft: -7,
              marginTop: -7,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,235,200,0.95) 0%, rgba(232,180,100,0.35) 45%, transparent 70%)",
              filter: "blur(1px)",
              opacity: 0.55 + 0.35 * Math.sin(t * 2 + i),
            }}
          />
        );
      })}

      {/* Star dust */}
      {stars.map((s, i) => {
        const twinkle =
          0.3 +
          0.7 * (0.5 + 0.5 * Math.sin(t * s.speed * 7 + s.phase));
        const y = (s.y + t * s.speed * 5.5) % 112;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${s.x}%`,
              top: `${y}%`,
              width: s.size,
              height: s.size,
              borderRadius: "50%",
              backgroundColor: CREAM_TEXT,
              opacity: twinkle * 0.7,
              boxShadow: `0 0 ${s.size * 4}px rgba(245,230,200,0.45)`,
            }}
          />
        );
      })}

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 72% 58% at 50% 42%, transparent 25%, rgba(5,8,12,0.5) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const BrandOpen: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const gate = useGate(durationInFrames, 0.95);
  const markIn = Math.round(0.4 * fps);
  const markOpacity =
    interpolate(frame, [0, markIn], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(
      frame,
      [
        durationInFrames - Math.round(1.2 * fps),
        durationInFrames - Math.round(0.35 * fps),
      ],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  const rise = interpolate(frame, [0, markIn], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ opacity: gate }}>
      <AbstractField mood="night" />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: isLandscape ? "flex-start" : "center",
          padding: isLandscape ? "0 0 0 140px" : "0 56px",
          opacity: markOpacity,
          transform: `translateY(${rise}px)`,
        }}
      >
        <QuietMark
          size={isLandscape ? 164 : 176}
          opacity={1}
          label={YOUTUBE_BRAND.channelName}
          labelFontSize={isLandscape ? 24 : 26}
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
            textAlign: isLandscape ? "left" : "center",
            textShadow: "0 2px 18px rgba(0, 0, 0, 0.55)",
          }}
        >
          Christian bedtime for kids
        </p>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PrayerTaste: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const gate = useGate(durationInFrames, 1.0);
  const textHold = interpolate(
    frame,
    [
      durationInFrames - Math.round(1.35 * fps),
      durationInFrames - Math.round(0.5 * fps),
    ],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ opacity: gate }}>
      <AbstractField mood="amber" />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: isLandscape ? "flex-start" : "center",
          padding: isLandscape ? "0 0 0 140px" : "0 64px",
          opacity: textHold,
        }}
      >
        <div style={{ maxWidth: isLandscape ? 720 : 900, textAlign: isLandscape ? "left" : "center" }}>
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
            const lineStart = Math.round((0.5 + index * 1.45) * fps);
            const lineOpacity = interpolate(
              frame,
              [lineStart, lineStart + Math.round(0.45 * fps)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const lineY = interpolate(
              frame,
              [lineStart, lineStart + Math.round(0.55 * fps)],
              [14, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              },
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
                  transform: `translateY(${lineY}px)`,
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
  label: string;
  line: string;
  mood: AtmosphereMood;
  durationInFrames: number;
}> = ({ label, line, mood, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const gate = useGate(durationInFrames, 0.85);
  const textIn = interpolate(
    frame,
    [Math.round(0.4 * fps), Math.round(0.95 * fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const textOut = interpolate(
    frame,
    [
      durationInFrames - Math.round(1.15 * fps),
      durationInFrames - Math.round(0.4 * fps),
    ],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const rise = interpolate(
    frame,
    [Math.round(0.35 * fps), Math.round(1.0 * fps)],
    [20, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  return (
    <AbsoluteFill style={{ opacity: gate }}>
      <AbstractField mood={mood} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: isLandscape ? "flex-start" : "center",
          padding: isLandscape ? "0 0 0 140px" : "0 56px",
          opacity: textIn * textOut,
          transform: `translateY(${rise}px)`,
        }}
      >
        <div style={{ maxWidth: isLandscape ? 760 : 920, textAlign: isLandscape ? "left" : "center" }}>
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
              margin: "22px 0 0",
              color: CREAM_TEXT,
              opacity: 0.94,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 48,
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

const TrailerCta: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const fadeIn = interpolate(frame, [0, Math.round(1.1 * fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [
      durationInFrames - Math.round(2.6 * fps),
      durationInFrames - Math.round(0.12 * fps),
    ],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const rise = interpolate(frame, [0, Math.round(1.0 * fps)], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      <AbstractField mood="dawn" />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: isLandscape ? "flex-start" : "center",
          padding: isLandscape ? "0 0 0 140px" : "0 56px",
          transform: `translateY(${rise}px)`,
        }}
      >
        <QuietMark size={isLandscape ? 132 : 140} opacity={1} />
        <h1
          style={{
            margin: "32px 0 0",
            color: CREAM_TEXT,
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 58,
            fontWeight: 400,
            lineHeight: 1.15,
            textAlign: isLandscape ? "left" : "center",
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
            textAlign: isLandscape ? "left" : "center",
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
            textAlign: isLandscape ? "left" : "center",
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
 * Channel trailer — abstract motion + prayer bed.
 * No photo plates; full-bleed 9:16 atmosphere.
 */
export const ChannelTrailer: React.FC<ChannelTrailerProps> = ({
  prayerAvailable,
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
  const storyFrom = Math.round((TRAILER_PRAYER_END_SEC - 0.4) * fps);
  const storyDur = Math.round((beat + overlap * 2) * fps);
  const prayerBeatFrom = Math.round(
    (TRAILER_PRAYER_END_SEC + beat - overlap) * fps,
  );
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
      Math.round(1.5 * fps),
      durationInFrames - Math.round(2.8 * fps),
      durationInFrames,
    ],
    [0, MUSIC_PRAYER * 0.72, MUSIC_PRAYER * 0.62, 0],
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
        <BrandOpen durationInFrames={brandDur} />
      </Sequence>

      <Sequence from={prayerFrom} durationInFrames={prayerDur} name="PrayerTaste">
        <PrayerTaste durationInFrames={prayerDur} />
      </Sequence>

      <Sequence from={storyFrom} durationInFrames={storyDur} name="RitualStory">
        <RitualBeat
          label="Story"
          line="A calm Bible moment"
          mood="dawn"
          durationInFrames={storyDur}
        />
      </Sequence>

      <Sequence
        from={prayerBeatFrom}
        durationInFrames={prayerBeatDur}
        name="RitualPrayer"
      >
        <RitualBeat
          label="Prayer"
          line="A quiet word with God"
          mood="amber"
          durationInFrames={prayerBeatDur}
        />
      </Sequence>

      <Sequence
        from={lullabyFrom}
        durationInFrames={lullabyDur}
        name="RitualLullaby"
      >
        <RitualBeat
          label="Night song"
          line="A familiar lullaby"
          mood="ember"
          durationInFrames={lullabyDur}
        />
      </Sequence>

      <Sequence from={ctaFrom} durationInFrames={ctaDur} name="CTA">
        <TrailerCta durationInFrames={ctaDur} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const channelTrailerDefaultProps = (): ChannelTrailerProps => ({
  prayerAvailable: false,
});

export { CHANNEL_TRAILER_FRAMES, CHANNEL_TRAILER_SEC };
