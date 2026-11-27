import type { Caption } from "@remotion/captions";

/** Voiced window inside a narration clip (seconds from clip start). */
export type SpeechRegion = {
  startSec: number;
  endSec: number;
};

/**
 * Split prose into Remotion Caption tokens (leading space before each word
 * after the first) with character-weighted timing across [0, durationMs).
 *
 * Fallback when speech-aligned captions are unavailable. Prefer
 * `buildSpeechAlignedWordCaptions` for Kokoro VO (handles lead/trail silence
 * and mid-line breathing pauses).
 */
export const buildWordCaptions = (
  text: string,
  durationMs: number,
): Caption[] => {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized || durationMs <= 0) {
    return [];
  }

  const words = normalized.split(" ");
  const weights = words.map((word) => wordWeight(word));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const span = Math.max(1, Math.round(durationMs));

  const captions: Caption[] = [];
  let cursor = 0;

  words.forEach((word, index) => {
    const isLast = index === words.length - 1;
    const share = Math.round((weights[index]! / totalWeight) * span);
    const endMs = isLast ? span : Math.min(span, cursor + Math.max(40, share));
    const startMs = cursor;
    const safeEnd = Math.max(startMs + 1, endMs);
    const tokenText = index === 0 ? word : ` ${word}`;

    captions.push({
      text: tokenText,
      startMs,
      endMs: safeEnd,
      timestampMs: Math.round((startMs + safeEnd) / 2),
      confidence: null,
    });
    cursor = safeEnd;
  });

  return captions;
};

/**
 * Character-weighted word captions mapped onto voiced regions of a Kokoro clip.
 *
 * Pause-delimited text chunks are aligned to detected speech regions, then
 * words are timed inside each region. Mid-clip silence becomes a caption gap
 * so the highlight waits with the breath instead of running ahead.
 */
export const buildSpeechAlignedWordCaptions = (
  text: string,
  regions: readonly SpeechRegion[],
  fallbackDurationMs: number,
): Caption[] => {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return [];
  }

  const usable = regions
    .map((r) => ({
      startMs: Math.max(0, Math.round(r.startSec * 1000)),
      endMs: Math.max(0, Math.round(r.endSec * 1000)),
    }))
    .filter((r) => r.endMs > r.startMs);

  if (usable.length === 0) {
    return buildWordCaptions(text, fallbackDurationMs);
  }

  const chunks = splitPauseChunks(normalized);
  const paired = alignChunksToRegions(chunks, usable);
  const captions: Caption[] = [];
  let globalWordOrdinal = 0;

  paired.forEach(({ chunkText, regions: chunkRegions }) => {
    const words = chunkText.split(" ").filter(Boolean);
    if (words.length === 0 || chunkRegions.length === 0) {
      return;
    }
    // One speech window: char-weight inside it. Multiple windows (merged
    // regions): pack words across windows without spanning the silence gap.
    const built = captionsForChunk(words, chunkRegions, globalWordOrdinal);
    globalWordOrdinal += built.length;
    captions.push(...built);
  });

  return captions.length > 0
    ? captions
    : buildWordCaptions(text, fallbackDurationMs);
};

/**
 * Line-level captions for prayer / soft progress when word sync is unavailable.
 * Timing is character-weighted across the vocal window.
 */
export const buildLineCaptions = (
  lines: readonly string[],
  durationMs: number,
): Caption[] => {
  const cleaned = lines.map((l) => l.trim()).filter((l) => l.length > 0);
  if (cleaned.length === 0 || durationMs <= 0) {
    return [];
  }

  const weights = cleaned.map((line) => Math.max(1, line.length));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const span = Math.max(1, Math.round(durationMs));

  const captions: Caption[] = [];
  let cursor = 0;

  cleaned.forEach((line, index) => {
    const isLast = index === cleaned.length - 1;
    const share = Math.round((weights[index]! / totalWeight) * span);
    const endMs = isLast ? span : Math.min(span, cursor + Math.max(200, share));
    const startMs = cursor;
    const safeEnd = Math.max(startMs + 1, endMs);

    captions.push({
      text: line,
      startMs,
      endMs: safeEnd,
      timestampMs: Math.round((startMs + safeEnd) / 2),
      confidence: null,
      pageBreakAfter: true,
    });
    cursor = safeEnd;
  });

  return captions;
};

/** Active speaking word, or -1 before start / during a pause gap. */
export const captionsActiveIndex = (
  captions: Caption[],
  timeMs: number,
): number => {
  if (captions.length === 0) {
    return -1;
  }
  for (let i = 0; i < captions.length; i++) {
    const c = captions[i]!;
    if (timeMs >= c.startMs && timeMs < c.endMs) {
      return i;
    }
  }
  return -1;
};

/**
 * Last word whose speech window has started (or finished). Used so pause gaps
 * keep completed words in the "spoken" style instead of dimming everything.
 */
export const captionsSpokenThroughIndex = (
  captions: Caption[],
  timeMs: number,
): number => {
  if (captions.length === 0) {
    return -1;
  }
  if (timeMs >= captions[captions.length - 1]!.endMs) {
    return captions.length - 1;
  }
  let spoken = -1;
  for (let i = 0; i < captions.length; i++) {
    if (timeMs >= captions[i]!.startMs) {
      spoken = i;
    } else {
      break;
    }
  }
  return spoken;
};

const wordWeight = (word: string): number =>
  Math.max(1, word.replace(/[^\w']/g, "").length || word.length);

type AbsoluteRegion = { startMs: number; endMs: number };

/**
 * Split on ellipsis / sentence end / comma so chunks line up with Kokoro
 * breath pauses (including short mid-line rests).
 */
export const splitPauseChunks = (text: string): string[] => {
  const chunks: string[] = [];
  let buffer = "";
  for (let i = 0; i < text.length; i++) {
    if (text.slice(i, i + 3) === "...") {
      buffer += "...";
      i += 2;
      chunks.push(buffer.trim());
      buffer = "";
      if (text[i + 1] === " ") {
        i += 1;
      }
      continue;
    }
    const ch = text[i]!;
    buffer += ch;
    const atEnd = i + 1 >= text.length;
    const nextSpace = text[i + 1] === " ";
    if (/[.!?,]/.test(ch) && (atEnd || nextSpace)) {
      chunks.push(buffer.trim());
      buffer = "";
      if (nextSpace) {
        i += 1;
      }
    }
  }
  if (buffer.trim()) {
    chunks.push(buffer.trim());
  }
  return chunks.filter((c) => c.length > 0);
};

/**
 * Zip pause-chunks to speech regions. When counts differ, merge the shortest
 * adjacent pair until they match (keeps reading order).
 */
const alignChunksToRegions = (
  chunks: string[],
  regions: AbsoluteRegion[],
): Array<{ chunkText: string; regions: AbsoluteRegion[] }> => {
  let chunkGroups: string[][] = chunks.map((c) => [c]);
  let regionGroups: AbsoluteRegion[][] = regions.map((r) => [r]);

  while (chunkGroups.length > regionGroups.length && chunkGroups.length > 1) {
    chunkGroups = mergeShortestAdjacentStrings(chunkGroups);
  }
  while (regionGroups.length > chunkGroups.length && regionGroups.length > 1) {
    regionGroups = mergeShortestAdjacentRegions(regionGroups);
  }

  const count = Math.min(chunkGroups.length, regionGroups.length);
  const paired: Array<{ chunkText: string; regions: AbsoluteRegion[] }> = [];
  for (let i = 0; i < count; i++) {
    paired.push({
      chunkText: chunkGroups[i]!.join(" "),
      regions: regionGroups[i]!,
    });
  }
  return paired;
};

/** Char-weight words inside one region, or pack across several without silence spans. */
const captionsForChunk = (
  words: string[],
  regions: AbsoluteRegion[],
  globalWordOrdinal: number,
): Caption[] => {
  if (regions.length === 1) {
    return captionsInsideRegion(words, regions[0]!, globalWordOrdinal);
  }

  const weights = words.map((word) => wordWeight(word));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const speakableMs = regions.reduce((sum, r) => sum + (r.endMs - r.startMs), 0);
  const budgets = regions.map((r) => r.endMs - r.startMs);
  const assignments: number[][] = regions.map(() => []);
  let regionIndex = 0;
  let filled = 0;

  words.forEach((_, wordIndex) => {
    while (
      regionIndex < regions.length - 1 &&
      filled >= budgets[regionIndex]! &&
      assignments[regionIndex]!.length > 0
    ) {
      regionIndex += 1;
      filled = 0;
    }
    assignments[regionIndex]!.push(wordIndex);
    if (wordIndex < words.length - 1) {
      filled += (weights[wordIndex]! / totalWeight) * speakableMs;
    }
  });

  const captions: Caption[] = [];
  let ordinal = globalWordOrdinal;
  regions.forEach((region, rIndex) => {
    const indexes = assignments[rIndex]!;
    if (indexes.length === 0) {
      return;
    }
    const regionWords = indexes.map((i) => words[i]!);
    const built = captionsInsideRegion(regionWords, region, ordinal);
    ordinal += built.length;
    captions.push(...built);
  });
  return captions;
};

const captionsInsideRegion = (
  words: string[],
  region: AbsoluteRegion,
  globalWordOrdinal: number,
): Caption[] => {
  const weights = words.map((word) => wordWeight(word));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const span = region.endMs - region.startMs;
  let cursor = region.startMs;
  const captions: Caption[] = [];

  words.forEach((word, index) => {
    const isLast = index === words.length - 1;
    const share = Math.round((weights[index]! / totalWeight) * span);
    const endMs = isLast
      ? region.endMs
      : Math.min(region.endMs, cursor + Math.max(40, share));
    const startMs = cursor;
    const safeEnd = Math.max(startMs + 1, endMs);
    const tokenText =
      globalWordOrdinal + index === 0 ? word : ` ${word}`;

    captions.push({
      text: tokenText,
      startMs,
      endMs: safeEnd,
      timestampMs: Math.round((startMs + safeEnd) / 2),
      confidence: null,
    });
    cursor = safeEnd;
  });

  return captions;
};

const mergeShortestAdjacentStrings = (groups: string[][]): string[][] => {
  if (groups.length < 2) {
    return groups;
  }
  let best = 0;
  let bestLen = Infinity;
  for (let i = 0; i < groups.length - 1; i++) {
    const len =
      groups[i]!.join(" ").length + groups[i + 1]!.join(" ").length;
    if (len < bestLen) {
      bestLen = len;
      best = i;
    }
  }
  return [
    ...groups.slice(0, best),
    [...groups[best]!, ...groups[best + 1]!],
    ...groups.slice(best + 2),
  ];
};

const mergeShortestAdjacentRegions = (
  groups: AbsoluteRegion[][],
): AbsoluteRegion[][] => {
  if (groups.length < 2) {
    return groups;
  }
  let best = 0;
  let bestSpan = Infinity;
  for (let i = 0; i < groups.length - 1; i++) {
    const start = groups[i]![0]!.startMs;
    const end = groups[i + 1]![groups[i + 1]!.length - 1]!.endMs;
    const span = end - start;
    if (span < bestSpan) {
      bestSpan = span;
      best = i;
    }
  }
  return [
    ...groups.slice(0, best),
    [...groups[best]!, ...groups[best + 1]!],
    ...groups.slice(best + 2),
  ];
};
