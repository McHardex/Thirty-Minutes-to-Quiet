/**
 * Kokoro smears the first phoneme of a clip ("You" → a clipped "yuh").
 * A sacrificial "Hmm." takes that smear. The cut stays in the silence
 * before the real line, with enough preroll that the first consonant
 * is not chopped off.
 */
export const LEAD_IN_TEXT = "Hmm.";

/**
 * Kokoro rushes a plain period. A breath ellipsis is the pause it
 * actually keeps. On-screen text stays as written; only the read changes.
 */
export const withSpokenBreaths = (text: string): string => {
  const collapsed = text.trim().replace(/\s+/g, " ");
  return collapsed
    .replace(/\.{3,}/g, "…")
    .replace(/([.!?])(?=\s|$)/g, "…")
    .replace(/…/g, "...")
    .replace(/\.{4,}/g, "...");
};

export const withLeadIn = (text: string): string =>
  `${LEAD_IN_TEXT} ${withSpokenBreaths(text)}`;

const normalizeWord = (word: string): string =>
  word.toLowerCase().replace(/[^a-z']/g, "");

/** True when the clip opens on the script's first word, not a clipped stub. */
export const firstWordIsClear = (
  scriptText: string,
  chunks: ReadonlyArray<{
    text: string;
    timestamp: readonly [number, number] | readonly [number, null] | readonly [null, number];
  }>,
): boolean => {
  const want = normalizeWord(scriptText.trim().split(/\s+/)[0] ?? "");
  if (!want) {
    return false;
  }
  const heardChunk = chunks.find((chunk) => normalizeWord(chunk.text).length > 0);
  if (!heardChunk) {
    return false;
  }
  const heard = normalizeWord(heardChunk.text);
  const start = heardChunk.timestamp[0];
  const end = heardChunk.timestamp[1];
  if (typeof start !== "number" || typeof end !== "number") {
    return false;
  }
  if (
    heard === "hmm" ||
    heard === "hm" ||
    heard === "um" ||
    heard === "uh" ||
    heard === "okay" ||
    heard === "ok" ||
    heard === "some" ||
    heard === "mm" ||
    heard === "mmm"
  ) {
    return false;
  }
  const matches =
    heard === want ||
    (heard.length >= 2 && (want.startsWith(heard) || heard.startsWith(want)));
  if (!matches) {
    return false;
  }
  // Whisper sometimes stamps a real word with a zero-width time
  // ("Genesis"). A positive but tiny stamp is a chopped attack.
  if (end <= start) {
    return true;
  }
  const minDur = want.length <= 1 ? 0.08 : 0.12;
  return end - start >= minDur;
};

const SILENCE_RMS = 0.01;
const WINDOW_SEC = 0.01;

const windowRms = (
  samples: Float32Array,
  start: number,
  count: number,
): number => {
  let sum = 0;
  let n = 0;
  const end = Math.min(samples.length, start + count);
  for (let i = start; i < end; i++) {
    const sample = samples[i] ?? 0;
    sum += sample * sample;
    n += 1;
  }
  return n === 0 ? 0 : Math.sqrt(sum / n);
};

export type LeadGap = {
  /** First sample of the silence after "Hmm." */
  gapStart: number;
  /** First sample of the real line. */
  onset: number;
};

/**
 * Locate the pause between the lead-in word and the story line.
 * Returns null when that pause is not obvious, so we never guess a cut
 * inside the first word.
 */
export const findLeadGap = (
  samples: Float32Array,
  sampleRate: number,
): LeadGap | null => {
  if (samples.length === 0 || sampleRate <= 0) {
    return null;
  }
  const window = Math.max(1, Math.round(sampleRate * WINDOW_SEC));
  const minLead = Math.round(sampleRate * 0.18);
  const maxLead = Math.round(sampleRate * 1.45);
  const minGap = Math.round(sampleRate * 0.06);
  const searchEnd = Math.min(samples.length, Math.round(sampleRate * 2.4));

  let frame = 0;
  while (frame < searchEnd && windowRms(samples, frame, window) < SILENCE_RMS) {
    frame += window;
  }
  const leadStart = frame;
  while (frame < searchEnd && windowRms(samples, frame, window) >= SILENCE_RMS) {
    frame += window;
  }
  const leadEnd = frame;
  const leadLen = leadEnd - leadStart;
  if (leadLen < minLead || leadLen > maxLead) {
    return null;
  }

  const gapStart = frame;
  while (frame < searchEnd && windowRms(samples, frame, window) < SILENCE_RMS) {
    frame += window;
  }
  if (frame - gapStart < minGap || frame >= searchEnd) {
    return null;
  }
  return { gapStart, onset: frame };
};

/**
 * Cut positions that stay inside the lead-in pause.
 * Earlier cuts keep more of the first word's attack.
 */
export const leadCutSamples = (
  samples: Float32Array,
  sampleRate: number,
): number[] => {
  const gap = findLeadGap(samples, sampleRate);
  if (!gap) {
    return [];
  }
  const prerolls = [0.22, 0.16, 0.1, 0.06];
  const cuts: number[] = [];
  for (const prerollSec of prerolls) {
    const preroll = Math.round(sampleRate * prerollSec);
    const cut = Math.max(gap.gapStart, gap.onset - preroll);
    if (cut >= gap.onset || cut <= 0) {
      continue;
    }
    if (samples.length - cut < sampleRate * 0.4) {
      continue;
    }
    if (!cuts.includes(cut)) {
      cuts.push(cut);
    }
  }
  return cuts;
};

export const sliceFrom = (
  samples: Float32Array,
  cut: number,
): Float32Array => Float32Array.from(samples.subarray(cut));

/**
 * The lead-in cut can leave the tail of "Hmm." as its own sound,
 * then a silence, then the real first word. Drop that tail.
 * A clip that already starts clean is returned unchanged.
 */
export const dropOpeningHum = (
  samples: Float32Array,
  sampleRate: number,
): Float32Array => {
  const window = Math.max(1, Math.round(sampleRate * 0.01));
  const limit = Math.min(samples.length, Math.round(sampleRate * 0.6));
  const frames: number[] = [];
  for (let index = 0; index < limit; index += window) {
    frames.push(windowRms(samples, index, window));
  }
  if (frames.length < 8 || (frames[0] ?? 0) < 0.02) {
    return samples;
  }

  let quietAt = -1;
  for (let index = 1; index < frames.length; index++) {
    const loudBefore = frames.slice(0, index).some((rms) => rms >= 0.02);
    if (
      loudBefore &&
      (frames[index] ?? 1) < 0.008 &&
      index * 0.01 <= 0.4
    ) {
      quietAt = index;
      break;
    }
  }
  if (quietAt < 0) {
    return samples;
  }

  let onset = -1;
  for (let index = quietAt; index < frames.length; index++) {
    if ((frames[index] ?? 0) >= 0.015) {
      onset = index;
      break;
    }
  }
  if (onset < 0) {
    return samples;
  }
  const quietSec = (onset - quietAt) * 0.01;
  const onsetSec = onset * 0.01;
  if (quietSec < 0.03 || onsetSec > 0.55) {
    return samples;
  }

  const quietStartSec = quietAt * 0.01;
  let cutSec = Math.max(quietStartSec + 0.01, onsetSec - 0.05);
  if (cutSec > onsetSec - 0.02) {
    cutSec = onsetSec - 0.02;
  }
  const cut = Math.round(cutSec * sampleRate);
  if (cut <= window || samples.length - cut < sampleRate * 0.4) {
    return samples;
  }

  const trimmed = Float32Array.from(samples.subarray(cut));
  const fade = Math.min(trimmed.length, Math.round(sampleRate * 0.008));
  for (let index = 0; index < fade; index++) {
    trimmed[index] = (trimmed[index] ?? 0) * (index / fade);
  }
  return trimmed;
};

const trimEdges = (samples: Float32Array, sampleRate: number): Float32Array => {
  const window = Math.max(1, Math.round(sampleRate * 0.01));
  const loud = (index: number): boolean =>
    windowRms(samples, index, window) >= SILENCE_RMS;
  let start = 0;
  while (start < samples.length && !loud(start)) {
    start += window;
  }
  let end = samples.length;
  while (end > start + window && !loud(end - window)) {
    end -= window;
  }
  const from = Math.max(0, start - window);
  const to = Math.min(samples.length, end + window);
  return samples.subarray(from, to);
};

/** Where the sacrificial "Hmm." ends inside the combined read. */
const matchedLeadEnd = (
  solo: Float32Array,
  full: Float32Array,
  sampleRate: number,
): number => {
  const lead = trimEdges(solo, sampleRate);
  const maxLag = Math.round(sampleRate * 0.5);
  let bestLag = 0;
  let bestScore = -Infinity;
  for (let lag = 0; lag <= maxLag; lag += 10) {
    let score = 0;
    const length = Math.min(lead.length, full.length - lag);
    for (let i = 0; i < length; i += 8) {
      score += lead[i]! * (full[lag + i] ?? 0);
    }
    if (score > bestScore) {
      bestScore = score;
      bestLag = lag;
    }
  }
  return bestLag + lead.length;
};

/**
 * Cuts to try, most of the first word kept first.
 * Each one sits before the matched end of "Hmm."
 */
export const leadCutCandidates = (
  solo: Float32Array,
  full: Float32Array,
  sampleRate: number,
): number[] => {
  const end = matchedLeadEnd(solo, full, sampleRate);
  const backoffs = [0.42, 0.34, 0.26, 0.18, 0.1];
  const cuts: number[] = [];
  for (const backoff of backoffs) {
    const cut = Math.max(0, end - Math.round(sampleRate * backoff));
    if (cut <= 0 || full.length - cut < sampleRate * 0.4) {
      continue;
    }
    if (!cuts.includes(cut)) {
      cuts.push(cut);
    }
  }
  return cuts;
};
