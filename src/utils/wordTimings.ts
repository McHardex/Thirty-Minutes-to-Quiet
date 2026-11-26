import type { Caption } from "@remotion/captions";

/**
 * Split prose into Remotion Caption tokens (leading space before each word
 * after the first) with character-weighted timing across [0, durationMs).
 *
 * Used for karaoke highlights when Whisper/forced-alignment is unavailable.
 * Kokoro VO is fairly even, so char-weight tracking reads naturally.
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
  const weights = words.map((word) => Math.max(1, word.replace(/[^\w']/g, "").length || word.length));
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
  if (timeMs >= captions[captions.length - 1]!.endMs) {
    return captions.length - 1;
  }
  return -1;
};
