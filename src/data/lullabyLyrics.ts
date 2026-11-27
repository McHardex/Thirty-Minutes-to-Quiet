import type { LullabyVariation } from "../types/episode";

/**
 * Soft sing-along lines for the first 10 minutes of the lullaby block (EN).
 * On-screen layout is shared: pass `LULLABY_NAMES[variation]` + these lines
 * into `LullabyLyrics` so the full hymn follows `lullabyVariation` rotation.
 */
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
    "This little light of mine,",
    "I'm gonna let it shine.",
    "This little light of mine,",
    "I'm gonna let it shine.",
    "This little light of mine,",
    "I'm gonna let it shine.",
    "Let it shine, let it shine, let it shine.",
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

/** Child-friendly Dutch sing-along lines (same order as EN). */
export const LULLABY_LYRICS_NL: Record<LullabyVariation, string[]> = {
  1: [
    "Jezus houdt van mij! Dat weet ik,",
    "Want de Bijbel zegt het zo;",
    "Kleine kinderen horen bij Hem;",
    "Zij zijn zwak, maar Hij is sterk.",
    "Ja, Jezus houdt van mij!",
    "Ja, Jezus houdt van mij!",
    "Ja, Jezus houdt van mij!",
    "De Bijbel zegt het zo.",
  ],
  2: [
    "Dit kleine lichtje van mij,",
    "Dat laat ik stralen.",
    "Dit kleine lichtje van mij,",
    "Dat laat ik stralen.",
    "Dit kleine lichtje van mij,",
    "Dat laat ik stralen.",
    "Laat het stralen, laat het stralen, laat het stralen.",
  ],
  3: [
    "Wees stil, mijn ziel: de Heer staat aan jouw kant;",
    "Draag geduldig het kruis van verdriet of pijn;",
    "Laat jouw God het ordenen en zorgen;",
    "In elke verandering blijft Hij trouw.",
    "Wees stil, mijn ziel: jouw beste, hemelse Vriend",
    "Leidt door moeilijke wegen naar een blij einde.",
  ],
};

export const getLullabyLyrics = (variation: LullabyVariation): string[] =>
  LULLABY_LYRICS[variation];

export const getLullabyLyricsNl = (variation: LullabyVariation): string[] =>
  LULLABY_LYRICS_NL[variation];
