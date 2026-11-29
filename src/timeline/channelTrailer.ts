import { FPS } from "../constants/timeline";
import { SHORTS_HEIGHT, SHORTS_WIDTH } from "./shortsMeta";
import { YOUTUBE_BRAND } from "./youtubeMeta";

/** Channel trailer — native Remotion 9:16 (not a cut of any episode). */
export const CHANNEL_TRAILER_ID = "ChannelTrailer";

export const CHANNEL_TRAILER_WIDTH = SHORTS_WIDTH;
export const CHANNEL_TRAILER_HEIGHT = SHORTS_HEIGHT;

/** Total length (~32s — inside 25–35s). */
export const CHANNEL_TRAILER_SEC = 32;
export const CHANNEL_TRAILER_FRAMES = CHANNEL_TRAILER_SEC * FPS;

/** Section ends (seconds on trailer timeline). */
export const TRAILER_BRAND_END_SEC = 4;
export const TRAILER_PRAYER_END_SEC = 12;
export const TRAILER_RITUAL_END_SEC = 22;

/** Soft picture dissolves between trailer beats. */
export const TRAILER_CROSSFADE_SEC = 1.1;
export const TRAILER_CROSSFADE_FRAMES = Math.round(TRAILER_CROSSFADE_SEC * FPS);

/** Calm plates (public/ relative). No storm / battle peaks. */
export const TRAILER_PLATES = {
  brand: "episodes/ep01/images/atmosphere-twilight.jpg",
  prayer: "episodes/ep01/images/atmosphere-candlelight.jpg",
  /** Vertical peaceful story beat when present; fullscreen cover. */
  story: "episodes/ep02/images/shorts/07-lord-helps.jpg",
  storyFallback: "episodes/ep01/images/07-peace-be-still.jpg",
  lullaby: "episodes/ep01/images/atmosphere-sleep.jpg",
} as const;

/** Lord's Prayer taste — opening lines only (not the full prayer). */
export const TRAILER_PRAYER_TASTE = [
  "Our Father in heaven,",
  "Hallowed be Your name.",
  "Your kingdom come.",
] as const;

export const buildChannelTrailerMeta = (): string => {
  const description = [
    `A Quiet Half-Hour tonight.`,
    ``,
    `Christian bedtime for kids: Bible story, prayer, and a familiar night song — so the room can go quiet.`,
    ``,
    YOUTUBE_BRAND.channelName,
    ``,
    YOUTUBE_BRAND.hashtags.join(" "),
  ].join("\n");

  return [
    "=== TITLE (paste into Title / channel trailer) ===",
    `A Quiet Half-Hour tonight | ${YOUTUBE_BRAND.channelName}`,
    "",
    "=== DESCRIPTION (paste into Description) ===",
    description,
    "",
    "=== TAGS (optional — Studio: Details → Show more → Tags; NOT Description; skip if Made for kids hides Tags) ===",
    [...YOUTUBE_BRAND.baseTags, "channel trailer", "Christian bedtime routine"].join(
      ", ",
    ),
    "",
    "=== NOTES ===",
    "9:16 channel trailer (~32s). Set as YouTube channel trailer; also works as a Short.",
    "Made for kids: Related video disabled — pin/subscribe CTA is enough.",
    "Altered or synthetic content: disclose in Studio.",
    "",
  ].join("\n");
};
