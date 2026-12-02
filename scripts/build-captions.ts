/**
 * Build the YouTube upload-pack text artifacts for an episode module:
 * en.srt + nl.srt + youtube-meta.txt + thumbnail-brief.txt + shorts-meta.txt
 * + shorts-window.json, timed to the QuietHalfHour TransitionSeries timeline
 * (30fps, CROSSFADE_FRAMES overlaps).
 *
 * Brand: Thirty Minutes to Quiet / Quiet Half-Hour
 * (store docs/youtube-brand-lock.md).
 *
 * Usage: npx tsx scripts/build-captions.ts ep-01-peace-be-still
 *    or: npm run captions:build -- ep-01-peace-be-still
 *    or: npm run shorts:meta -- ep-01-peace-be-still
 *
 * No external LLM / network calls — captions come only from episode + lyric data.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Caption } from "@remotion/captions";
import {
  FPS,
  LULLABY_LYRICS_VISIBLE_SEC,
  PRAYER_TRACK_DURATION_SEC,
  VO_LEAD_IN_SEC,
} from "../src/constants/timeline";
import {
  getLullabyLyrics,
  getLullabyLyricsNl,
} from "../src/data/lullabyLyrics";
import {
  LORDS_PRAYER_NKJV,
  LORDS_PRAYER_NL,
  LORDS_PRAYER_REFERENCE_EN,
  LORDS_PRAYER_REFERENCE_NL,
} from "../src/data/lordsPrayer";
import { getQuietHalfHourSections } from "../src/timeline/sections";
import {
  SHORTS_CTA_SEC_DEFAULT,
  buildEpisodeShortsPack,
} from "../src/timeline/shortsMeta";
import {
  buildThumbnailBrief,
  buildYoutubeMeta,
} from "../src/timeline/youtubeMeta";
import {
  assertEpisodeNlAligned,
  type EpisodeConfig,
  type EpisodeModule,
} from "../src/types/episode";
import type { NarrationClip, NarrationDurations } from "../src/types/narration";
import type { WordCaptionBundle } from "../src/types/wordCaptions";
import { loadNarrationDurations } from "../src/utils/loadNarrationDurations";
import { detectSpeechRegions } from "../src/utils/wavSpeechRegions";
import { captionsFromWhisperWords } from "../src/utils/whisperWordAlign";
import {
  buildLineCaptions,
  buildSpeechAlignedWordCaptions,
  buildWordCaptions,
} from "../src/utils/wordTimings";
import {
  cachePathForClip,
  readWhisperCache,
  transcribeClipWords,
  writeWhisperCache,
} from "./whisper-transcribe-clip";

type CaptionCue = {
  startFrame: number;
  endFrame: number;
  lines: string[];
};

const MAX_LINE_CHARS = 42;

const pad2 = (n: number): string => String(n).padStart(2, "0");
const pad3 = (n: number): string => String(n).padStart(3, "0");

/** SRT timestamp from absolute composition frame @ FPS. */
const frameToSrtTime = (frame: number, fps: number = FPS): string => {
  const totalMs = Math.max(0, Math.round((frame / fps) * 1000));
  const hours = Math.floor(totalMs / 3_600_000);
  const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
  const seconds = Math.floor((totalMs % 60_000) / 1000);
  const millis = totalMs % 1000;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)},${pad3(millis)}`;
};

const renderSrt = (cues: CaptionCue[]): string => {
  const sorted = [...cues].sort((a, b) => a.startFrame - b.startFrame);
  return (
    sorted
      .map((cue, index) => {
        const body = cue.lines.filter((l) => l.trim().length > 0).join("\n");
        return `${index + 1}\n${frameToSrtTime(cue.startFrame)} --> ${frameToSrtTime(cue.endFrame)}\n${body}`;
      })
      .join("\n\n") + "\n"
  );
};

/** Soft-wrap a paragraph into short subtitle lines (~MAX_LINE_CHARS). */
const wrapToLines = (text: string): string[] => {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  if (words.length === 0 || (words.length === 1 && words[0] === "")) {
    return [];
  }

  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current.length === 0 ? word : `${current} ${word}`;
    if (next.length > MAX_LINE_CHARS && current.length > 0) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current.length > 0) {
    lines.push(current);
  }
  return lines;
};

/**
 * Split longer story blocks into readable 2-line subtitle chunks with
 * proportional timing across [startFrame, endFrame).
 */
const chunkTextToCues = (
  text: string,
  startFrame: number,
  endFrame: number,
): CaptionCue[] => {
  const lines = wrapToLines(text);
  if (lines.length === 0) {
    return [];
  }

  const chunks: string[][] = [];
  for (let i = 0; i < lines.length; i += 2) {
    chunks.push(lines.slice(i, i + 2));
  }

  const weights = chunks.map((chunk) =>
    Math.max(1, chunk.join(" ").length),
  );
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const span = Math.max(1, endFrame - startFrame);

  const cues: CaptionCue[] = [];
  let cursor = startFrame;
  chunks.forEach((chunk, index) => {
    const isLast = index === chunks.length - 1;
    const share = Math.round((weights[index]! / totalWeight) * span);
    const cueEnd = isLast ? endFrame : Math.min(endFrame, cursor + Math.max(1, share));
    cues.push({
      startFrame: cursor,
      endFrame: Math.max(cursor + 1, cueEnd),
      lines: chunk,
    });
    cursor = cueEnd;
  });

  return cues;
};

const sectionEndFrame = (
  startFrame: number,
  durationInFrames: number,
): number => startFrame + durationInFrames;

const buildLanguageCues = (
  episode: EpisodeConfig,
  language: "en" | "nl",
  narration: NarrationDurations | null,
): CaptionCue[] => {
  const sections = getQuietHalfHourSections(episode, narration);
  const cues: CaptionCue[] = [];
  const isNl = language === "nl";

  for (const section of sections) {
    const end = sectionEndFrame(section.startFrame, section.durationInFrames);

    switch (section.kind) {
      case "intro": {
        const title = isNl ? episode.nl.title : episode.title;
        const verse = isNl ? episode.nl.verse : episode.verse;
        const introSpan = end - section.startFrame;
        const titleEnd = section.startFrame + Math.round(introSpan * 0.28);
        cues.push({
          startFrame: section.startFrame,
          endFrame: titleEnd,
          lines: [title],
        });
        cues.push(
          ...chunkTextToCues(
            `${verse.reference}\n${verse.text}`,
            titleEnd,
            end,
          ),
        );
        break;
      }
      case "story1": {
        const idx = section.beatIndex ?? 0;
        const text = isNl
          ? episode.nl.storyPart1[idx]!
          : episode.storyPart1[idx]!.text;
        const lead = Math.round(VO_LEAD_IN_SEC * FPS);
        const clipFrames = narration?.storyPart1[idx]?.durationFrames;
        const start = section.startFrame + lead;
        const spokenEnd = clipFrames ? start + clipFrames : end;
        cues.push(...chunkTextToCues(text, start, Math.min(end, spokenEnd)));
        break;
      }
      case "midStory": {
        const text = isNl
          ? episode.nl.midStoryCue
          : episode.midStoryCue.text;
        const lead = Math.round(VO_LEAD_IN_SEC * FPS);
        const clipFrames = narration?.midStoryCue.durationFrames;
        const start = section.startFrame + lead;
        const spokenEnd = clipFrames ? start + clipFrames : end;
        cues.push(...chunkTextToCues(text, start, Math.min(end, spokenEnd)));
        break;
      }
      case "story2": {
        const idx = section.beatIndex ?? 0;
        const text = isNl
          ? episode.nl.storyPart2[idx]!
          : episode.storyPart2[idx]!.text;
        const lead = Math.round(VO_LEAD_IN_SEC * FPS);
        const clipFrames = narration?.storyPart2[idx]?.durationFrames;
        const start = section.startFrame + lead;
        const spokenEnd = clipFrames ? start + clipFrames : end;
        cues.push(...chunkTextToCues(text, start, Math.min(end, spokenEnd)));
        break;
      }
      case "prayer": {
        const lines = isNl ? LORDS_PRAYER_NL : LORDS_PRAYER_NKJV;
        const reference = isNl
          ? LORDS_PRAYER_REFERENCE_NL
          : LORDS_PRAYER_REFERENCE_EN;
        const all = [...lines, `(${reference})`];
        // Pair prayer lines into 2-line cues with proportional timing.
        const pairs: string[][] = [];
        for (let i = 0; i < all.length; i += 2) {
          pairs.push(all.slice(i, i + 2).map(String));
        }
        const weights = pairs.map((p) =>
          Math.max(1, p.join(" ").length),
        );
        const totalWeight = weights.reduce((s, w) => s + w, 0);
        const span = end - section.startFrame;
        let cursor = section.startFrame;
        pairs.forEach((pair, index) => {
          const isLast = index === pairs.length - 1;
          const share = Math.round((weights[index]! / totalWeight) * span);
          const cueEnd = isLast
            ? end
            : Math.min(end, cursor + Math.max(1, share));
          cues.push({
            startFrame: cursor,
            endFrame: Math.max(cursor + 1, cueEnd),
            lines: pair,
          });
          cursor = cueEnd;
        });
        break;
      }
      case "lullaby": {
        const lyrics = isNl
          ? getLullabyLyricsNl(episode.lullabyVariation)
          : getLullabyLyrics(episode.lullabyVariation);
        const lyricsEnd = section.startFrame + LULLABY_LYRICS_VISIBLE_SEC * FPS;
        // One lyric line at a time across the 10-minute sing-along window.
        const span = Math.max(1, lyricsEnd - section.startFrame);
        const perLine = Math.max(1, Math.floor(span / Math.max(1, lyrics.length)));
        lyrics.forEach((line, index) => {
          const start = section.startFrame + index * perLine;
          const lineEnd =
            index === lyrics.length - 1
              ? lyricsEnd
              : Math.min(lyricsEnd, start + perLine);
          cues.push({
            startFrame: start,
            endFrame: Math.max(start + 1, lineEnd),
            lines: [line],
          });
        });
        break;
      }
      default:
        break;
    }
  }

  return cues;
};

const loadEpisodeModule = async (slug: string): Promise<EpisodeModule> => {
  const modulePath = path.resolve(
    process.cwd(),
    "src",
    "episodes",
    `${slug}.ts`,
  );
  const imported = await import(pathToFileURL(modulePath).href);
  const mod = (imported.default ?? imported) as EpisodeModule;
  if (!mod?.slug || !mod?.episode) {
    throw new Error(
      `Episode module at ${modulePath} must default-export { slug, episode }`,
    );
  }
  if (mod.slug !== slug) {
    throw new Error(
      `Slug mismatch: file ${slug}.ts exports slug "${mod.slug}"`,
    );
  }
  return mod;
};

const main = async (): Promise<void> => {
  const slug = process.argv[2];
  if (!slug || !/^ep-\d{2}-[a-z0-9-]+$/.test(slug)) {
    console.error(
      "Usage: npx tsx scripts/build-captions.ts ep-XX-<slug>\n" +
        "Example: npx tsx scripts/build-captions.ts ep-01-peace-be-still",
    );
    process.exit(1);
  }

  const mod = await loadEpisodeModule(slug);
  assertEpisodeNlAligned(mod.episode);
  const narration = loadNarrationDurations(slug);

  const outDir = path.resolve(process.cwd(), "public", "episodes", slug);
  mkdirSync(outDir, { recursive: true });

  const enPath = path.join(outDir, "en.srt");
  const nlPath = path.join(outDir, "nl.srt");
  const metaPath = path.join(outDir, "youtube-meta.txt");
  const thumbBriefPath = path.join(outDir, "thumbnail-brief.txt");

  writeFileSync(
    enPath,
    renderSrt(buildLanguageCues(mod.episode, "en", narration)),
    "utf8",
  );
  writeFileSync(
    nlPath,
    renderSrt(buildLanguageCues(mod.episode, "nl", narration)),
    "utf8",
  );
  writeFileSync(metaPath, buildYoutubeMeta(mod.episode, narration), "utf8");
  writeFileSync(thumbBriefPath, buildThumbnailBrief(mod.episode), "utf8");

  const shortsPack = buildEpisodeShortsPack(
    mod.episode,
    narration,
    SHORTS_CTA_SEC_DEFAULT,
  );
  const shortsMetaPath = path.join(outDir, "shorts-meta.txt");
  const shortsWindowPath = path.join(outDir, "shorts-window.json");
  writeFileSync(shortsMetaPath, shortsPack.metaText, "utf8");
  writeFileSync(
    shortsWindowPath,
    JSON.stringify(
      {
        startSec: shortsPack.window.startSec,
        endSec: shortsPack.window.endSec,
        ctaSec: SHORTS_CTA_SEC_DEFAULT,
        note: "Story resolve window (seconds on long-form timeline)",
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  // Word timings for Remotion karaoke (scene-local ms; not absolute SRT).
  const wordCaptionsPath = path.join(outDir, "word-captions.json");
  console.log("Aligning intro/story karaoke to Whisper word timestamps…");
  const wordCaptions = await buildEpisodeWordCaptions(
    slug,
    mod.episode,
    narration,
  );
  writeFileSync(wordCaptionsPath, JSON.stringify(wordCaptions, null, 2), "utf8");

  console.log(`Wrote ${enPath}`);
  console.log(`Wrote ${nlPath}`);
  console.log(`Wrote ${metaPath}`);
  console.log(`Wrote ${thumbBriefPath}`);
  console.log(`Wrote ${shortsMetaPath}`);
  console.log(`Wrote ${shortsWindowPath}`);
  console.log(`Wrote ${wordCaptionsPath}`);
};

const clipCaptions = async (
  slug: string,
  clip: NarrationClip | undefined,
  fallbackText: string,
  fallbackSec: number,
): Promise<Caption[]> => {
  const text = clip?.text ?? fallbackText;
  const ms = (clip?.durationSec ?? fallbackSec) * 1000;
  /** Silent quiet beats — no karaoke / no Whisper. */
  if (!text.trim() || (clip && !clip.file)) {
    return [];
  }
  if (!clip) {
    return buildWordCaptions(text, ms);
  }
  const wavPath = path.resolve(
    process.cwd(),
    "public",
    "episodes",
    slug,
    "audio",
    clip.file,
  );
  if (!existsSync(wavPath)) {
    return buildWordCaptions(text, ms);
  }

  let regions = [] as ReturnType<typeof detectSpeechRegions>;
  try {
    regions = detectSpeechRegions(wavPath);
  } catch {
    regions = [];
  }

  try {
    const cacheFile = cachePathForClip(slug, clip.file);
    mkdirSync(path.dirname(cacheFile), { recursive: true });
    let chunks = readWhisperCache(cacheFile);
    if (!chunks) {
      console.log(`  → Whisper ${clip.file}`);
      chunks = await transcribeClipWords(wavPath);
      writeWhisperCache(cacheFile, chunks);
    } else {
      console.log(`  · cache hit ${clip.file}`);
    }
    return captionsFromWhisperWords(text, chunks, regions, ms);
  } catch (error) {
    console.warn(
      `  ! Whisper align failed for ${clip.file}; using speech-region fallback`,
      error,
    );
    if (regions.length > 0) {
      return buildSpeechAlignedWordCaptions(text, regions, ms);
    }
    return buildWordCaptions(text, ms);
  }
};

const buildEpisodeWordCaptions = async (
  slug: string,
  episode: EpisodeConfig,
  narration: NarrationDurations | null,
): Promise<WordCaptionBundle> => {
  const scenes: Record<string, Caption[]> = {};

  scenes.introVerse = await clipCaptions(
    slug,
    narration?.verse,
    `${episode.verse.reference}. ${episode.verse.text}`,
    30,
  );

  const part1 = narration?.storyPart1;
  for (let index = 0; index < episode.storyPart1.length; index++) {
    const beat = episode.storyPart1[index]!;
    scenes[`storyPart1-${String(index + 1).padStart(2, "0")}`] =
      await clipCaptions(slug, part1?.[index], beat.text, beat.durationSec);
  }

  scenes.midStoryCue = await clipCaptions(
    slug,
    narration?.midStoryCue,
    episode.midStoryCue.text,
    episode.midStoryCue.durationSec,
  );

  const part2 = narration?.storyPart2;
  for (let index = 0; index < episode.storyPart2.length; index++) {
    const beat = episode.storyPart2[index]!;
    scenes[`storyPart2-${String(index + 1).padStart(2, "0")}`] =
      await clipCaptions(slug, part2?.[index], beat.text, beat.durationSec);
  }

  // Prayer timings kept for inspection only — Remotion PrayerCard is static.
  scenes.prayer = buildLineCaptions(
    LORDS_PRAYER_NKJV,
    PRAYER_TRACK_DURATION_SEC * 1000,
  );

  return {
    fps: FPS,
    mode: "whisper-words",
    note:
      "Intro/story: Whisper word timestamps force-aligned to Kokoro script " +
      "(Xenova/whisper-base.en), clamped to voiced regions. " +
      "Prayer: line-level timings stored for reference only — UI has no karaoke.",
    scenes,
  };
};

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
