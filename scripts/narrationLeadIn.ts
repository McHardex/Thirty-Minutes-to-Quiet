/**
 * Kokoro smears the first phoneme of a clip ("For" → "eeh-for").
 * A sacrificial "Hmm." takes that smear. We cut it off at the pause
 * before the real line.
 */
export const LEAD_IN_TEXT = "Hmm.";

export const withLeadIn = (text: string): string =>
  `${LEAD_IN_TEXT} ${text.trim()}`;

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

/** Last sample of voiced audio, ignoring trailing silence. */
export const voicedEndSample = (
  samples: Float32Array,
  sampleRate: number,
): number => {
  const window = Math.max(1, Math.round(sampleRate * 0.02));
  let last = 0;
  for (let frame = 0; frame < samples.length; frame += window) {
    if (windowRms(samples, frame, window) >= 0.012) {
      last = Math.min(samples.length, frame + window);
    }
  }
  return last;
};

/**
 * Drop the lead-in word. `leadVoiceEnd` is the voiced length of "Hmm."
 * spoken alone at the same speed, so a pause inside the story
 * (Noah...) is not mistaken for the lead.
 */
export const trimLeadIn = (
  samples: Float32Array,
  sampleRate: number,
  leadVoiceEnd: number,
): Float32Array => {
  if (samples.length === 0 || sampleRate <= 0 || leadVoiceEnd <= 0) {
    return samples;
  }

  const window = Math.max(1, Math.round(sampleRate * 0.02));
  const silenceRms = 0.012;
  const searchFrom = Math.max(0, leadVoiceEnd - Math.round(sampleRate * 0.08));
  const searchTo = Math.min(
    samples.length,
    leadVoiceEnd + Math.round(sampleRate * 0.4),
  );

  let frame = searchFrom;
  while (frame < searchTo && windowRms(samples, frame, window) >= silenceRms) {
    frame += window;
  }
  const gapStart = frame;
  while (frame < searchTo && windowRms(samples, frame, window) < silenceRms) {
    frame += window;
  }
  const gap = frame - gapStart;
  const cut =
    gap >= sampleRate * 0.06 && frame < samples.length - sampleRate * 0.3
      ? Math.max(0, frame - Math.round(sampleRate * 0.02))
      : Math.min(samples.length - 1, leadVoiceEnd);

  if (cut <= 0 || samples.length - cut < sampleRate * 0.3) {
    return samples;
  }
  return samples.subarray(cut);
};
