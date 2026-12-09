import type { Caption } from "@remotion/captions";
import type { SpeechRegion } from "./wordTimings";
import { buildSpeechAlignedWordCaptions } from "./wordTimings";

export type WhisperWordChunk = {
  text: string;
  /** [startSec, endSec] from Whisper. */
  timestamp: [number, number] | [number, null] | [null, number];
};

const normalizeToken = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\w']/g, "")
    .trim();

/**
 * Map Whisper word timestamps onto the known script tokens.
 * Falls back to speech-region char-weight when Whisper is unusable.
 */
export const captionsFromWhisperWords = (
  scriptText: string,
  whisperChunks: readonly WhisperWordChunk[],
  regions: readonly SpeechRegion[],
  fallbackDurationMs: number,
): Caption[] => {
  const words = scriptText.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (words.length === 0) {
    return [];
  }

  const whisperWords = whisperChunks
    .map((chunk) => {
      const start = chunk.timestamp[0];
      const end = chunk.timestamp[1];
      if (typeof start !== "number" || typeof end !== "number") {
        return null;
      }
      const token = normalizeToken(chunk.text);
      if (!token) {
        return null;
      }
      return {
        token,
        startMs: Math.max(0, Math.round(start * 1000)),
        endMs: Math.max(0, Math.round(end * 1000)),
      };
    })
    .filter((w): w is { token: string; startMs: number; endMs: number } => w !== null);

  if (whisperWords.length < Math.max(3, Math.floor(words.length * 0.55))) {
    return buildSpeechAlignedWordCaptions(scriptText, regions, fallbackDurationMs);
  }

  const aligned = alignTokens(words, whisperWords);
  if (aligned.length !== words.length) {
    return buildSpeechAlignedWordCaptions(scriptText, regions, fallbackDurationMs);
  }

  const onsetMs =
    regions.length > 0
      ? Math.max(0, Math.round(regions[0]!.startSec * 1000))
      : aligned[0]!.startMs;
  const offsetMs =
    regions.length > 0
      ? Math.max(0, Math.round(regions[regions.length - 1]!.endSec * 1000))
      : aligned[aligned.length - 1]!.endMs;

  // Whisper often packs words tighter than Kokoro speaks them, so the
  // highlight races ahead. Fit the whole line to the voiced region.
  const spokenStart = aligned[0]!.startMs;
  const spokenEnd = aligned[aligned.length - 1]!.endMs;
  const voiceSpan = offsetMs - onsetMs;
  const wordSpan = spokenEnd - spokenStart;
  if (voiceSpan > 200 && wordSpan > 200) {
    const scale = voiceSpan / wordSpan;
    if (Math.abs(scale - 1) > 0.04) {
      for (const word of aligned) {
        word.startMs = Math.round(onsetMs + (word.startMs - spokenStart) * scale);
        word.endMs = Math.round(onsetMs + (word.endMs - spokenStart) * scale);
      }
    }
  }

  // Only pull a first word forward when Whisper parked it in a long
  // stretch of silence. A quiet consonant often sits just before the RMS
  // onset; chopping that start makes the highlight race through the word.
  if (aligned[0]!.startMs < onsetMs - 450) {
    aligned[0]!.startMs = onsetMs;
  }
  if (aligned[aligned.length - 1]!.endMs < offsetMs) {
    aligned[aligned.length - 1]!.endMs = offsetMs;
  }

  // Hold a word until the next one starts when the gap is only a breath.
  // Whisper ends vowels early, which is what makes the light run ahead.
  for (let i = 0; i < aligned.length - 1; i++) {
    const cur = aligned[i]!;
    const next = aligned[i + 1]!;
    const gap = next.startMs - cur.endMs;
    if (gap > 0 && gap < 420) {
      cur.endMs = next.startMs;
    }
  }

  // A paragraph's first word is often a short function word. Whisper
  // stamps it as a blink, so the highlight flashes ahead of the voice.
  if (aligned.length > 1) {
    const first = aligned[0]!;
    const second = aligned[1]!;
    const minFirst = 240;
    if (first.endMs - first.startMs < minFirst) {
      const proposed = Math.min(first.startMs + minFirst, second.endMs - 80);
      if (proposed > first.endMs + 30) {
        first.endMs = proposed;
        if (second.startMs < first.endMs) {
          second.startMs = first.endMs;
        }
      }
    }
  }

  // Enforce chronological, non-empty windows with a calm minimum dwell.
  const minDwell = 90;
  for (let i = 0; i < aligned.length; i++) {
    const cur = aligned[i]!;
    if (cur.endMs <= cur.startMs) {
      cur.endMs = cur.startMs + minDwell;
    }
    if (cur.endMs - cur.startMs < minDwell) {
      cur.endMs = cur.startMs + minDwell;
    }
    if (i > 0) {
      const prev = aligned[i - 1]!;
      if (cur.startMs < prev.endMs) {
        // Prefer keeping a small breath between words when Whisper overlaps.
        const mid = Math.round((prev.startMs + cur.endMs) / 2);
        prev.endMs = Math.max(prev.startMs + 40, Math.min(prev.endMs, mid));
        cur.startMs = Math.max(cur.startMs, prev.endMs);
        if (cur.endMs <= cur.startMs) {
          cur.endMs = cur.startMs + minDwell;
        }
      }
    }
  }

  // Keep the last word from running past the clip.
  const last = aligned[aligned.length - 1]!;
  if (fallbackDurationMs > 0 && last.endMs > fallbackDurationMs) {
    last.endMs = fallbackDurationMs;
    if (last.endMs <= last.startMs) {
      last.startMs = Math.max(0, last.endMs - minDwell);
    }
  }

  return aligned.map((word, index) => ({
    text: index === 0 ? words[index]! : ` ${words[index]!}`,
    startMs: word.startMs,
    endMs: Math.max(word.startMs + 1, word.endMs),
    timestampMs: Math.round((word.startMs + word.endMs) / 2),
    confidence: null,
  }));
};

type TimedToken = { token: string; startMs: number; endMs: number };

/**
 * Greedy sequential match of script words onto Whisper tokens.
 * Skips unmatched Whisper insertions; interpolates across script gaps.
 */
const alignTokens = (
  scriptWords: string[],
  whisperWords: TimedToken[],
): Array<{ startMs: number; endMs: number }> => {
  const result: Array<{ startMs: number; endMs: number } | null> = scriptWords.map(
    () => null,
  );
  let w = 0;
  for (let s = 0; s < scriptWords.length; s++) {
    const want = normalizeToken(scriptWords[s]!);
    if (!want) {
      continue;
    }
    let found = -1;
    const limit = Math.min(whisperWords.length, w + 5);
    for (let j = w; j < limit; j++) {
      const got = whisperWords[j]!.token;
      if (got === want) {
        found = j;
        break;
      }
      // Light fuzzy: prefix / containment for punctuation-stripped forms
      // (e.g. script "(NKJV)." → nkjv vs Whisper "KJV" → kjv).
      if (
        got.startsWith(want) ||
        want.startsWith(got) ||
        (got.length >= 3 && want.includes(got)) ||
        (want.length >= 3 && got.includes(want))
      ) {
        found = j;
        break;
      }
    }
    if (found >= 0) {
      result[s] = {
        startMs: whisperWords[found]!.startMs,
        endMs: Math.max(
          whisperWords[found]!.startMs + 1,
          whisperWords[found]!.endMs,
        ),
      };
      w = found + 1;
    }
  }

  // Fill holes by interpolating neighbors.
  for (let s = 0; s < result.length; s++) {
    if (result[s]) {
      continue;
    }
    let prev = s - 1;
    while (prev >= 0 && !result[prev]) {
      prev -= 1;
    }
    let next = s + 1;
    while (next < result.length && !result[next]) {
      next += 1;
    }
    if (prev >= 0 && next < result.length) {
      const left = result[prev]!;
      const right = result[next]!;
      const holeCount = next - prev;
      const span = Math.max(holeCount * 90, right.startMs - left.endMs);
      const slot = Math.round(span / holeCount);
      const indexInHole = s - prev;
      const startMs = left.endMs + slot * (indexInHole - 1);
      result[s] = {
        startMs,
        endMs: startMs + Math.max(90, slot),
      };
    } else if (prev >= 0) {
      const left = result[prev]!;
      result[s] = {
        startMs: left.endMs,
        endMs: left.endMs + 140,
      };
    } else if (next < result.length) {
      const right = result[next]!;
      result[s] = {
        startMs: Math.max(0, right.startMs - 140),
        endMs: right.startMs,
      };
    } else {
      return [];
    }
  }

  return result.map((r) => r!);
};
