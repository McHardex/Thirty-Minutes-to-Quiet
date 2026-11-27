import { FPS, LULLABY_LYRICS_VISIBLE_SEC } from "../constants/timeline";
import { LULLABY_NAMES, type EpisodeConfig } from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import { getNightDevotionalSections } from "./sections";

const pad2 = (n: number): string => String(n).padStart(2, "0");

/** YouTube chapter timestamp MM:SS from composition frame. */
export const frameToChapterTimestamp = (
  frame: number,
  fps: number = FPS,
): string => {
  const totalSec = Math.max(0, Math.floor(frame / fps));
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${pad2(minutes)}:${pad2(seconds)}`;
};

/**
 * Ready-to-paste YouTube title, warm family description, and chapter markers
 * from NightDevotional section offsets (narration-aware when provided).
 *
 * Chapters follow the 30:00 template: intro → story (with quiet interludes) →
 * prayer → sing-along lullaby → instrumental sleep. Timestamps are standard
 * YouTube description chapters (MM:SS), not Advanced-only features.
 */
export const buildYoutubeMeta = (
  episode: EpisodeConfig,
  narration: NarrationDurations | null = null,
): string => {
  const sections = getNightDevotionalSections(episode, narration);
  const intro = sections.find((s) => s.kind === "intro");
  const storyStart = sections.find((s) => s.kind === "story1");
  const prayer = sections.find((s) => s.kind === "prayer");
  const lullaby = sections.find((s) => s.kind === "lullaby");

  if (!intro || !storyStart || !prayer || !lullaby) {
    throw new Error("Episode timeline missing required sections for YouTube meta");
  }

  const instrumentalSleepFrame =
    lullaby.startFrame + LULLABY_LYRICS_VISIBLE_SEC * FPS;

  const quietMoments = sections.filter(
    (s) => s.kind === "midStory" || s.id.startsWith("Interlude-"),
  );

  const epPad = String(episode.episodeNumber).padStart(2, "0");
  const title = `Kingdom Night Devotional · Ep ${epPad}: ${episode.title} | Bedtime Bible Story & Lullaby`;

  const lullabyName = LULLABY_NAMES[episode.lullabyVariation];

  const description = [
    `Settle in for a gentle Kingdom Night Devotional with your family.`,
    ``,
    `Tonight's episode: "${episode.title}"`,
    `Scripture (NKJV): ${episode.verse.reference}`,
    `"${episode.verse.text}"`,
    ``,
    `This quiet bedtime video includes a warm Bible story, soft quiet moments,`,
    `the Lord's Prayer, a 10-minute sing-along lullaby (${lullabyName}),`,
    `and soft instrumental music to help little ones drift into peaceful sleep.`,
    ``,
    `English audio with English and Dutch captions.`,
    ``,
    `Chapters:`,
  ].join("\n");

  const chapterLines: string[] = [
    `${frameToChapterTimestamp(intro.startFrame)} Opening Scripture`,
    `${frameToChapterTimestamp(storyStart.startFrame)} Bedtime Story`,
  ];

  quietMoments.forEach((section, index) => {
    const label =
      quietMoments.length === 1
        ? "Quiet Moment"
        : `Quiet Moment ${index + 1}`;
    chapterLines.push(
      `${frameToChapterTimestamp(section.startFrame)} ${label}`,
    );
  });

  chapterLines.push(
    `${frameToChapterTimestamp(prayer.startFrame)} The Lord's Prayer`,
    `${frameToChapterTimestamp(lullaby.startFrame)} 10-Minute Sing-Along Lullaby`,
    `${frameToChapterTimestamp(instrumentalSleepFrame)} Instrumental Sleep`,
  );

  const chapters = chapterLines.join("\n");

  return [
    "=== YOUTUBE TITLE ===",
    title,
    "",
    "=== YOUTUBE DESCRIPTION ===",
    description,
    chapters,
    "",
    "=== CHAPTERS (paste under description) ===",
    chapters,
    "",
  ].join("\n");
};

/**
 * Warm opening title/verse frame inside the intro (before storybook / sleep dims).
 * ~3s into twilight — title and verse are settled on screen.
 */
export const getTitleCardFrame = (): number => Math.round(3 * FPS);
