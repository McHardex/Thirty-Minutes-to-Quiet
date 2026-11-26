import type { LullabyVariation } from "../types/episode";

/** Soft sing-along lines for the first 10 minutes of the lullaby block. */
export const LULLABY_LYRICS: Record<LullabyVariation, string[]> = {
  1: [
    "Jesus loves me! This I know,",
    "For the Bible tells me so;",
    "Little ones to Him belong;",
    "They are weak, but He is strong.",
    "Yes, Jesus loves me!",
    "Yes, Jesus loves me!",
    "Yes, Jesus loves me!",
    "The Bible tells me so.",
  ],
  2: [
    "Sleep, my child, and peace attend thee,",
    "All through the night;",
    "Guardian angels God will send thee,",
    "All through the night.",
    "Soft the drowsy hours are creeping,",
    "Hill and vale in slumber sleeping,",
    "I my loving vigil keeping,",
    "All through the night.",
  ],
  3: [
    "Be still, my soul: the Lord is on thy side;",
    "Bear patiently the cross of grief or pain;",
    "Leave to thy God to order and provide;",
    "In every change He faithful will remain.",
    "Be still, my soul: thy best, thy heavenly Friend",
    "Through thorny ways leads to a joyful end.",
  ],
};

export const getLullabyLyrics = (variation: LullabyVariation): string[] =>
  LULLABY_LYRICS[variation];
