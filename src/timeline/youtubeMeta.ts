import {
  FPS,
  LULLABY_FINAL_DIM_SEC,
  TOTAL_DURATION_SEC,
} from "../constants/timeline";
import {
  resolveSleepLullabyTitle,
  type EpisodeConfig,
} from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import { getQuietHalfHourSections } from "./sections";

/**
 * Story section start/end (seconds) for Shorts windows — same chapter math as
 * buildYoutubeChapters. Shorts resolve cut lives in `./shortsMeta`.
 */
export const getStorySectionBoundsSec = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
): { startSec: number; endSec: number } => {
  const sections = getQuietHalfHourSections(episode, narration);
  const storyStart = sections.find((s) => s.kind === "story1");
  const prayer = sections.find((s) => s.kind === "prayer");
  if (!storyStart || !prayer) {
    throw new Error("Episode timeline missing story/prayer for Shorts window");
  }
  return {
    startSec: storyStart.startFrame / FPS,
    endSec: prayer.startFrame / FPS,
  };
};

/** Default V1 Short cut: last ~40s of Story (resolve → calm). */
export const defaultStoryShortWindow = (
  storyStartSec: number,
  storyEndSec: number,
): { startSec: number; endSec: number } => {
  const endSec = storyEndSec;
  const startSec = Math.max(storyStartSec, endSec - 40);
  return { startSec, endSec };
};

/** Locked YouTube channel packaging (see store docs/youtube-brand-lock.md). */
export const YOUTUBE_BRAND = {
  channelName: "Thirty Minutes to Quiet",
  ritualName: "the Quiet Half-Hour",
  ritualShort: "Quiet Half-Hour",
  /** Banner / channel secondary line (age signal lives here, not in the channel name). */
  bannerTagline: "Quiet Half-Hour · Christian bedtime routine for kids",
  category: "30-minute Christian bedtime routine for kids",
  titleSuffix: "Christian bedtime for kids",
  promiseLine:
    "A complete 30-minute bedtime routine for kids: Bible story, prayer, and a familiar night song — so the room can go quiet.",
  tagline: "Quiet Half-Hour · Christian bedtime routine for kids",
  /** YouTube shows the first three above the title. */
  hashtags: [
    "#ChristianBedtime",
    "#BibleStoriesForKids",
    "#BedtimeStoryForKids",
  ],

  baseTags: [
    "Christian bedtime for kids",
    "bedtime routine for kids",
    "Bible story for kids",
    "30-minute bedtime",
    "prayer for kids",
    "Quiet Half-Hour",
    "Thirty Minutes to Quiet",
  ],
} as const;

const pad2 = (n: number): string => String(n).padStart(2, "0");

/** YouTube chapter timestamp M:SS / MM:SS from composition frame. */
export const frameToChapterTimestamp = (
  frame: number,
  fps: number = FPS,
): string => {
  const totalSec = Math.max(0, Math.floor(frame / fps));
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${minutes}:${pad2(seconds)}`;
};

/** Short book/chapter label for descriptions (drops verse + translation). */
export const scriptureBookChapter = (reference: string): string => {
  const cleaned = reference.replace(/\s*\(NKJV\)\s*$/i, "").trim();
  const match = cleaned.match(/^(.+?\s+\d+)/);
  return match?.[1]?.trim() ?? cleaned;
};

export type YoutubeChapter = {
  timestamp: string;
  label: string;
};

export type YoutubeUploadMeta = {
  title: string;
  description: string;
  tags: string[];
  chapters: YoutubeChapter[];
  thumbnailBrief: string;
};

/**
 * Build chapter markers from QuietHalfHour section offsets (authoritative).
 * Liturgy: Quiet begins → Story — [hook] → Prayer → Night song — [hymn] → Soft fade.
 * Timestamps are Remotion composition frames → M:SS; never scrub-estimated.
 * Soft fade = TOTAL_DURATION_SEC − LULLABY_FINAL_DIM_SEC (28:00 on the 30:00 template).
 */
export const buildYoutubeChapters = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
): YoutubeChapter[] => {
  const sections = getQuietHalfHourSections(episode, narration);
  const intro = sections.find((s) => s.kind === "intro");
  const storyStart = sections.find((s) => s.kind === "story1");
  const prayer = sections.find((s) => s.kind === "prayer");
  const lullaby = sections.find((s) => s.kind === "lullaby");

  if (!intro || !storyStart || !prayer || !lullaby) {
    throw new Error("Episode timeline missing required sections for YouTube meta");
  }

  const softFadeFrame = Math.round(
    (TOTAL_DURATION_SEC - LULLABY_FINAL_DIM_SEC) * FPS,
  );
  const lullabyName = resolveSleepLullabyTitle(episode);

  return [
    {
      timestamp: frameToChapterTimestamp(intro.startFrame),
      label: "Quiet begins",
    },
    {
      timestamp: frameToChapterTimestamp(storyStart.startFrame),
      label: `Story — ${episode.title}`,
    },
    {
      timestamp: frameToChapterTimestamp(prayer.startFrame),
      label: "Prayer",
    },
    {
      timestamp: frameToChapterTimestamp(lullaby.startFrame),
      label: `Night song — ${lullabyName}`,
    },
    {
      timestamp: frameToChapterTimestamp(softFadeFrame),
      label: "Soft fade",
    },
  ];
};

export const buildYoutubeTags = (episode: EpisodeConfig): string[] => {
  const lullabyName = resolveSleepLullabyTitle(episode);
  const bookChapter = scriptureBookChapter(episode.verse.reference);
  const episodeTags = [
    lullabyName,
    episode.title.replace(/,/g, ""),
    bookChapter,
    "Christian bedtime story for kids",
    "Bible bedtime stories for kids",
    "Christian bedtime routine for kids",
    "bedtime prayer for kids",
    "Christian bedtime songs for kids",
    "Bible stories for kids ages 3-8",
    `${episode.title.replace(/,/g, "")} Bible story for kids`,
    ...(episode.youtubeTags ?? []),
    ...(episode.title.toLowerCase().includes("colour") ? ["Colorful"] : []),
    ...(episode.alsoSearchedAs?.trim()
      ? [episode.alsoSearchedAs.trim()]
      : []),
    ...(episode.episodeNumber === 5
      ? [
          "The Birth of Jesus",
          "Baby Jesus and the Three Wise Men",
          "Christmas bedtime story",
        ]
      : []),
  ];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const tag of [...YOUTUBE_BRAND.baseTags, ...episodeTags]) {
    const key = tag.toLowerCase();
    if (seen.has(key) || !tag.trim()) {
      continue;
    }
    const next = [...tags, tag].join(", ");
    if (next.length > 500) {
      break;
    }
    seen.add(key);
    tags.push(tag);
  }
  return tags;
};

/**
 * Christmas long-form title. Search names first. The on-screen story hook
 * stays “Baby Jesus and the Three Gifts”.
 */
export const CHRISTMAS_YOUTUBE_TITLE =
  "The Birth of Jesus | Baby Jesus and the Three Wise Men — Christmas Bedtime Story for Kids";

/** Three hashtags only. YouTube shows these above the title. */
export const CHRISTMAS_HASHTAGS = [
  "#ChristianBedtime",
  "#BibleStoriesForKids",
  "#BedtimeStoryForKids",
] as const;

/**
 * Search titles. Christmas is never “Baby Jesus and the 3 gifts”.
 * The checklist’s extra “)” after Routine is a typo and is not used.
 */
const SEARCH_TITLES: Record<number, string> = {
  1: "Jesus Calms the Storm | Peace, Be Still — Christian Bedtime Story for Kids (30-Minute Routine)",
  2: "David and Goliath | Christian Bedtime Story for Kids (1 Samuel 17) — 30-Minute Routine",
  3: "Jonah and the Big Fish | Christian Bedtime Story for Kids (Jonah 1–2) — 30-Minute Routine",
  4: "Noah's Ark | Noah and the Big Boat — Christian Bedtime Story for Kids (Genesis 6–9)",
  5: CHRISTMAS_YOUTUBE_TITLE,
  // Pack titles for ep-06/07 (Task 3 will align ep-01–05 to live search-first strings).
  6: "In the Beginning — Creation | Christian Bedtime Stories for Kids",
  7: "Moses and the Red Sea — Bedtime Prayer for Kids",
  8: "Daniel and the Lions' Den | Christian Bedtime Story for Kids (Daniel 6) — 30-Minute Routine",
  9: "Joseph and the Colourful Coat | Christian Bedtime Story for Kids (Genesis 37) — 30-Minute Routine",
  10: "The Lost Sheep | Christian Bedtime Story for Kids (Luke 15) — 30-Minute Routine",
};

const STORY_OPENING: Record<number, string> = {
  1: "Jesus calms the storm — a peaceful Christian bedtime story for kids (Mark 4:39). Jesus speaks to the wind, and the sea grows still. Ages 3–8.",
  2: "David and Goliath — a gentle Christian bedtime story for kids (1 Samuel 17). A shepherd boy trusts God, and the giant falls. Ages 3–8.",
  3: "Jonah and the big fish — a calm Christian bedtime story for kids (Jonah 1–2). Jonah runs, a great fish carries him, and God hears his prayer. Ages 3–8.",
  4: "Noah's ark — a gentle Christian bedtime story for kids (Genesis 6–9). Noah builds a big boat, the animals come in, and a rainbow follows the rain. Ages 3–8.",
  6: "In the beginning, God created the heavens and the earth — a gentle Creation Bible story for kids, followed by a bedtime prayer and lullaby in a 30-minute Christian bedtime routine.",
  7: "Moses and the Red Sea is a gentle Bible bedtime story for kids — story, bedtime prayer and lullaby in a 30-minute Christian bedtime routine, so your child can rest knowing God makes a way.",
  8: "Daniel and the lions' den — a gentle Christian bedtime story for kids (Daniel 6). Daniel prays, and God keeps him safe with the lions. Ages 3–8.",
  9: "Joseph and the colourful coat — a gentle Christian bedtime story for kids (Genesis 37). Joseph's brothers are unkind, and God stays with Joseph. Ages 3–8.",
  10: "The lost sheep — a gentle Christian bedtime story for kids (Luke 15). A shepherd leaves the flock to find the one sheep that wandered off. Ages 3–8.",
};

/** Drop the routine suffix first. Never cut the story name or the Bible ref. */
export const fitYoutubeTitle = (title: string): string => {
  if (title.length <= 100) {
    return title;
  }
  const dropped = title.replace(/ — 30-Minute Routine$/, "");
  return dropped.length <= 100 ? dropped : dropped;
};

/** Long-form search title (one main upload per story). */
export const buildYoutubeTitle = (episode: EpisodeConfig): string => {
  const explicit = SEARCH_TITLES[episode.episodeNumber];
  if (explicit) {
    return fitYoutubeTitle(explicit);
  }
  const ref = scriptureBookChapter(episode.verse.reference);
  return fitYoutubeTitle(
    `${episode.title} | Christian Bedtime Story for Kids (${ref}) — 30-Minute Routine`,
  );
};

export const buildThumbnailBrief = (episode: EpisodeConfig): string => {
  const lines = [
    `Thumbnail brief — ${episode.title}`,
    ``,
    `ASK FIRST: do not generate thumbnail art until the user gives art direction.`,
    `Do not invent scenes. Layout reference: public/brand/thumbnail-examples/thumb-TEMPLATE-daniel.png`,
    `Logo: public/brand/quiet-mark.png (QuietMark icon only — no word under the mark; no circular badge plate)`,
    ``,
    `Channel: ${YOUTUBE_BRAND.channelName}`,
    `Ritual: ${YOUTUBE_BRAND.ritualName}`,
    ``,
    `Pattern (Daniel-bold lock):`,
    `- Soft night atmosphere; story art plate + type overlay (not full-frame AI text-in-image)`,
    `- On-image text: story hook ("${episode.title}") — not the full YouTube title`,
    `- Fixed age subline (every episode): Christian bedtime for kids`,
    `- Ritual label: ${YOUTUBE_BRAND.ritualShort}`,
    `- No pill clusters, no fake LIVE, no scare imagery`,
    `- Mood: quiet, trusted parent, dimming the room`,
    ``,
  ];

  if (episode.episodeNumber === 5) {
    lines.push(
      `Christmas brief:`,
      `- Background: bright sky-blue / warm gold. Navy is accent only, not the background.`,
      `- Baby Jesus in the manger, centre. A large star above him.`,
      `- Huge line in a white/cream box, black bold: BABY JESUS IS BORN`,
      `- Small badge: 3 Wise Men • 3 Gifts`,
      ``,
    );
  }

  if (episode.episodeNumber === 1) {
    lines.push(
      `Ep-01 known direction (only when user asks to generate):`,
      `- Visual: Jesus on the boat with children`,
      `- On-image text: Peace, Be Still`,
      `- Subline (optional): Quiet Half-Hour`,
      `- Mood: relieved calm, not the storm peak`,
      ``,
    );
  }

  lines.push(
    `Compose (after curated art at public/episodes/<slug>/thumbnail-art.png):`,
    `  npm run episode:thumbnail -- ${episodeSlugHint(episode)}`,
    `Also runs automatically at the end of episode:render.`,
    `Output: out/${episodeSlugHint(episode)}/main/thumbnail.png (+ public/episodes/…/thumbnail.png)`,
    `Export: PNG 1920×1080 (Daniel-bold Remotion still — not a title-card frame).`,
    ``,
  );

  return lines.join("\n");
};

/** Best-effort slug hint for brief paths (composition id uses registry slug). */
const episodeSlugHint = (episode: EpisodeConfig): string => {
  const epPad = String(episode.episodeNumber).padStart(2, "0");
  const slugTitle = episode.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `ep-${epPad}-${slugTitle}`;
};

/**
 * Structured upload-pack fields for an episode (title, description, tags, chapters).
 */
export const buildYoutubeUploadMeta = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
): YoutubeUploadMeta => {
  const chapters = buildYoutubeChapters(episode, narration);
  const tags = buildYoutubeTags(episode);
  const title = buildYoutubeTitle(episode);
  const lullabyName = resolveSleepLullabyTitle(episode);
  const bookChapter = scriptureBookChapter(episode.verse.reference);
  const chapterBlock = chapters
    .map((c) => `${c.timestamp} ${c.label}`)
    .join("\n");

  const inside = chapters.map((c) => `${c.timestamp} ${c.label}`).join(" • ");
  const opening =
    episode.episodeNumber === 5
      ? "The birth of Jesus — a gentle Christmas bedtime story for kids (Luke 2, Matthew 2:1–12). Mary and Joseph travel to Bethlehem, Baby Jesus is born in a manger, and the Three Wise Men follow the star with three gifts: gold, frankincense and myrrh. Ages 3–8."
      : (STORY_OPENING[episode.episodeNumber] ??
        `${episode.title} — a gentle Christian bedtime story for kids (${bookChapter}). A calm Bible story for the end of the day. Ages 3–8.`);
  const tonight =
    episode.episodeNumber === 5
      ? "Tonight's 30-minute Quiet Half-Hour includes the Bible story, a short bedtime prayer, and a Christmas lullaby to help your child fall asleep."
      : `Tonight's 30-minute Quiet Half-Hour is a gentle Christian bedtime routine for kids: Bible reading, story, the Lord's Prayer, and a ${lullabyName} lullaby to help your child fall asleep.`;
  const watchNext =
    SEARCH_TITLES[episode.episodeNumber + 1] ?? SEARCH_TITLES[1]!;
  const description = [
    opening,
    tonight,
    ``,
    `What's inside: ${inside}. For parents: a gentle Christian devotion at night — Bible reading, story, the Lord's Prayer, and a lullaby. You can mute the story and read it out yourself.`,
    ``,
    `Chapters:`,
    chapterBlock,
    ``,
    `Watch next: ${watchNext}`,
    ``,
    CHRISTMAS_HASHTAGS.join(" "),
  ].join("\n");

  return {
    title,
    description,
    tags,
    chapters,
    thumbnailBrief: buildThumbnailBrief(episode),
  };
};

/** Paths next to youtube-meta.txt in the upload pack (public or out/main). */
export type YoutubeMetaAssetPaths = {
  enSrt?: string;
  nlSrt?: string;
  thumbnail?: string;
};

/**
 * Ready-to-paste youtube-meta.txt for the episode public + out upload pack.
 *
 * Default for every episode via `captions:build` / `episode:render`.
 * Sections are labeled for wholesale copy into YouTube Studio.
 *
 * - Description already includes chapter timestamps (no separate CHAPTERS block).
 * - Tags belong in Studio → Details → Show more → Tags — never in Description.
 *   If Made for kids hides the Tags field, skip the TAGS block.
 */
export const buildYoutubeMeta = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
  assetPaths: YoutubeMetaAssetPaths = {},
): string => {
  const meta = buildYoutubeUploadMeta(episode, narration);
  const enSrt = assetPaths.enSrt ?? "en.srt";
  const nlSrt = assetPaths.nlSrt ?? "nl.srt";
  const thumbnail = assetPaths.thumbnail ?? "thumbnail.png";

  // Paste blocks — keep labels short and identical across every episode pack.
  return [
    "=== TITLE ===",
    meta.title,
    "",
    "=== DESCRIPTION ===",
    meta.description,
    "",
    "=== TAGS ===",
    meta.tags.join(", "),
    "",
    "=== SUBTITLES ===",
    `EN: ${enSrt}`,
    `NL: ${nlSrt}`,
    "",
    "=== THUMBNAIL ===",
    thumbnail,
    "",
    "=== STUDIO ===",
    "Paste the title over the file name Studio suggests.",
    "Language: English. Made for kids: on.",
    "Altered or synthetic content: Yes — AI pictures, voice, and music.",
    "Upload en.srt and nl.srt. Set the custom thumbnail.",
    "Tags: paste the TAGS block only if Studio shows the Tags field.",
    "Publish when 1080p shows in the player Quality menu. Schedule Friday 16:00 Europe/Amsterdam.",
    "",
  ].join("\n");
};

/**
 * Warm opening title/verse frame inside the intro (before storybook / sleep dims).
 * ~3s into twilight — title and verse are settled on screen.
 */
export const getTitleCardFrame = (): number => Math.round(3 * FPS);

/**
 * QuietMark placement for Studio review (absolute composition times).
 * End card only — last ~30s. No intro mark, no corner watermark (use YouTube Studio
 * video watermark if a player overlay is wanted).
 */
export const getQuietMarkWindows = (): {
  softEnd: { startSec: number; peakSec: number; endSec: number; note: string };
} => {
  const endCardStartSec = TOTAL_DURATION_SEC - 30;
  return {
    softEnd: {
      startSec: endCardStartSec,
      peakSec: endCardStartSec + 5,
      endSec: TOTAL_DURATION_SEC,
      note: "QuietMark + Thirty Minutes to Quiet (+ Quiet Half-Hour) at true end only",
    },
  };
};
