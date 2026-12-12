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

  /** Shared demand tags (no chapter-and-verse citations, no “bible verse”). */
  baseTags: [
    "bedtime prayer for kids",
    "bedtime prayers for kids",
    "christian bedtime stories for kids",
    "christian bedtime routine for kids",
    "night prayer for kids",
    "bible stories for kids",
    "kids bible story",
    "sleep story for kids",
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

/**
 * YouTube splits tags on commas. Reject comma-filled sentences (Bugbot
 * alsoSearchedAs) and ad-policy verse citations so they never burn the 500 cap.
 */
export const isSafeYoutubeTag = (tag: string): boolean => {
  const t = tag.trim();
  if (!t || t.includes(",")) {
    return false;
  }
  if (/\bbible\s+verse\b/i.test(t)) {
    return false;
  }
  // Chapter-and-verse citations (e.g. "Daniel 6", "Genesis 1:1", "1 Samuel 17")
  if (/^(?:\d+\s+)?[A-Za-z][A-Za-z\s']+\s+\d+(?::\d+(?:[-–]\d+)?)?$/.test(t)) {
    return false;
  }
  return true;
};

export const buildYoutubeTags = (episode: EpisodeConfig): string[] => {
  const lullabyName = resolveSleepLullabyTitle(episode);
  const storyName = episode.title.replace(/,/g, "").trim();
  const alsoSearched = episode.alsoSearchedAs?.trim() ?? "";

  // Priority first: story-specific + Christmas search names, then common demand,
  // then brand/lullaby filler — so the 500-char cap keeps the useful tags.
  const priorityTags = [
    ...(episode.youtubeTags ?? []),
    storyName,
    ...(alsoSearched && isSafeYoutubeTag(alsoSearched) ? [alsoSearched] : []),
    ...(episode.episodeNumber === 5
      ? [
          "The Birth of Jesus Bible Story",
          "The Birth of Jesus",
          "Baby Jesus",
          "Christmas bedtime story",
        ]
      : []),
    ...(episode.title.toLowerCase().includes("colour") ? ["Colorful"] : []),
  ];
  const fillerTags = [
    ...YOUTUBE_BRAND.baseTags,
    lullabyName,
    "Christian bedtime songs for kids",
    "Bible bedtime stories for kids",
  ];

  const seen = new Set<string>();
  const tags: string[] = [];
  for (const tag of [...priorityTags, ...fillerTags]) {
    if (!isSafeYoutubeTag(tag)) {
      continue;
    }
    const key = tag.toLowerCase();
    if (seen.has(key)) {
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

/** Live Birth-of-Jesus long-form title (on-screen hook stays “Baby Jesus and the Three Gifts”). */
export const CHRISTMAS_YOUTUBE_TITLE =
  "The Birth of Jesus Bible Story | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine";

/** Live channel trailer title. */
export const TRAILER_YOUTUBE_TITLE =
  "Bedtime Prayers for Kids | 30-Minute Christian Bedtime Routine — Story, Prayer & Lullaby";

/** Three hashtags only. YouTube shows these above the title. */
export const CHRISTMAS_HASHTAGS = [
  "#ChristianBedtime",
  "#BibleStoriesForKids",
  "#BedtimeStoryForKids",
] as const;

/**
 * Live / pack search titles — match YouTube word for word.
 * Shorts use the same title as the long video.
 */
export const SEARCH_TITLES: Record<number, string> = {
  1: "Peace, Be Still | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine",
  2: "David and Goliath Sleep Story | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine",
  3: "Jonah and the Big Fish | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine",
  4: "Noah's Ark | Christian Bedtime Stories for Kids — 30-Minute Bedtime Prayer & Lullaby",
  5: CHRISTMAS_YOUTUBE_TITLE,
  6: "In the Beginning — Creation | Christian Bedtime Stories for Kids",
  7: "Moses and the Red Sea — Bedtime Prayer for Kids",
  8: "Daniel and the Lions' Den | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine",
  9: "Joseph and the Colourful Coat | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine",
  10: "The Lost Sheep | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine",
};

/** Description first lines (search-first; Creation/Moses exact from episode pack). */
const STORY_OPENING: Record<number, string> = {
  1: "Peace, Be Still is a gentle bedtime prayer for kids — Jesus calms the storm, then a calm prayer and lullaby in a 30-minute Christian bedtime routine. Ages 3–8.",
  2: "David and Goliath is a gentle sleep story and bedtime prayer for kids — a shepherd boy trusts God, then prayer and lullaby in a 30-minute Christian bedtime routine. Ages 3–8.",
  3: "Jonah and the Big Fish is a gentle bedtime prayer for kids — Jonah runs, a great fish carries him, and God hears his prayer, then lullaby in a 30-minute Christian bedtime routine. Ages 3–8.",
  4: "Noah's Ark is a gentle Christian bedtime story for kids — Noah builds a big boat, the animals come in, and a rainbow follows the rain, with bedtime prayer and lullaby. Ages 3–8.",
  5: "The Birth of Jesus is a gentle Bible bedtime story for kids — Mary and Joseph travel to Bethlehem, Baby Jesus is born, and the wise men follow the star, then bedtime prayer and lullaby in a 30-minute Christian bedtime routine. Ages 3–8.",
  6: "In the beginning, God created the heavens and the earth — a gentle Creation Bible story for kids, followed by a bedtime prayer and lullaby in a 30-minute Christian bedtime routine.",
  7: "Moses and the Red Sea is a gentle Bible bedtime story for kids — story, bedtime prayer and lullaby in a 30-minute Christian bedtime routine, so your child can rest knowing God makes a way.",
  8: "Daniel and the Lions' Den is a gentle bedtime prayer for kids — Daniel prays, God keeps him safe, then prayer and lullaby in a 30-minute Christian bedtime routine. Ages 3–8.",
  9: "Joseph and the Colourful Coat is a gentle bedtime prayer for kids — God stays with Joseph, then prayer and lullaby in a 30-minute Christian bedtime routine. Ages 3–8.",
  10: "The Lost Sheep is a gentle bedtime prayer for kids — the shepherd finds the one, then prayer and lullaby in a 30-minute Christian bedtime routine. Ages 3–8.",
};

/** YouTube title hard limit. Prefer dropping trailing routine phrases first. */
export const fitYoutubeTitle = (title: string): string => {
  if (title.length <= 100) {
    return title;
  }
  const dropPatterns = [
    / — 30-Minute Christian Bedtime Routine$/,
    / — 30-Minute Bedtime Prayer & Lullaby$/,
    / — 30-Minute Routine$/,
    / — Story, Prayer & Lullaby$/,
  ];
  let next = title;
  for (const pattern of dropPatterns) {
    if (next.length <= 100) {
      break;
    }
    next = next.replace(pattern, "");
  }
  return next.length <= 100 ? next : next.slice(0, 100);
};

/** Long-form search title (one main upload per story). Shorts use the same string. */
export const buildYoutubeTitle = (episode: EpisodeConfig): string => {
  const explicit = SEARCH_TITLES[episode.episodeNumber];
  if (explicit) {
    return fitYoutubeTitle(explicit);
  }
  return fitYoutubeTitle(
    `${episode.title} | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine`,
  );
};

/**
 * Watch Next titles for the description block.
 * Live catalogue is ep-01–05; add ep-06+ here only after those videos are published.
 */
export const LIVE_WATCH_NEXT_EPISODE_NUMBERS = [1, 2, 3, 4, 5] as const;

export const buildWatchNextTitles = (episodeNumber: number): string[] =>
  LIVE_WATCH_NEXT_EPISODE_NUMBERS.filter((n) => n !== episodeNumber)
    .map((n) => SEARCH_TITLES[n]!)
    .filter(Boolean);

export const buildThumbnailBrief = (episode: EpisodeConfig): string => {
  const lines = [
    `Thumbnail brief — ${episode.title}`,
    ``,
    `ASK FIRST: do not generate thumbnail art until the user gives art direction.`,
    `Do not invent scenes. Kid-friendly only: cute 3D cartoon, big-eyed, smiling, bright and saturated.`,
    `Logo: public/brand/quiet-mark.png (QuietMark icon only — no word under the mark; no circular badge plate)`,
    ``,
    `Channel: ${YOUTUBE_BRAND.channelName}`,
    `Ritual: ${YOUTUBE_BRAND.ritualName}`,
    ``,
    `Pattern (slim-panel v2):`,
    `- Navy left panel ~28% (#0B1026); story art on the right ~72%`,
    `- On-panel text: story hook ("${episode.title}") — not the full YouTube title`,
    `- Title ~140px Newsreader cream/gold`,
    `- Ritual label: QUIET HALF-HOUR (keep)`,
    `- No “Christian bedtime for kids” subline`,
    `- QuietMark icon bottom of panel`,
    `- No pill clusters, no fake LIVE, no scare / solemn adult-oriented art`,
    `- Mood: quiet, trusted parent, dimming the room`,
    ``,
  ];

  if (episode.episodeNumber === 1) {
    lines.push(
      `Ep-01 known direction (only when user asks to generate):`,
      `- Visual: Jesus on the boat with children`,
      `- On-panel text: Peace, Be Still`,
      `- Mood: relieved calm, not the storm peak`,
      ``,
    );
  }

  lines.push(
    `Compose (after curated art at public/episodes/<slug>/thumbnail-art.png):`,
    `  npm run episode:thumbnail -- ${episodeSlugHint(episode)}`,
    `Also runs automatically at the end of episode:render.`,
    `Output: out/${episodeSlugHint(episode)}/main/thumbnail.png (+ public/episodes/…/thumbnail.png)`,
    `Short cover: public/episodes/<slug>/shorts-cover.png — vertical 1080×1920 hero face, no text.`,
    `Export: PNG 1920×1080 (slim-panel v2 Remotion still — not a title-card frame).`,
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
  const chapterBlock = chapters
    .map((c) => `${c.timestamp} ${c.label}`)
    .join("\n");

  const inside = chapters.map((c) => `${c.timestamp} ${c.label}`).join(" • ");
  const opening =
    STORY_OPENING[episode.episodeNumber] ??
    `${episode.title} is a gentle bedtime prayer for kids — Bible story, prayer, and lullaby in a 30-minute Christian bedtime routine. Ages 3–8.`;
  const tonight = `Tonight's 30-minute Quiet Half-Hour is a gentle Christian bedtime routine for kids: Bible reading, story, bedtime prayer, and a ${lullabyName} lullaby to help your child fall asleep.`;
  const watchNextLines = buildWatchNextTitles(episode.episodeNumber);
  const description = [
    opening,
    tonight,
    ``,
    `What's inside: ${inside}. For parents: a gentle Christian devotion at night — Bible reading, story, prayer, and a lullaby. You can mute the story and read it out yourself.`,
    ``,
    `Chapters:`,
    chapterBlock,
    ``,
    `Watch next`,
    ...watchNextLines,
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
