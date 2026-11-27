import { readFileSync } from "node:fs";
import type { SpeechRegion } from "./wordTimings";

export type { SpeechRegion };

type WavPcm = {
  sampleRate: number;
  channels: number;
  /** Interleaved float samples in [-1, 1]. */
  samples: Float32Array;
};

/**
 * Parse a mono/stereo float32 or PCM16 WAV into interleaved float samples.
 * Kokoro writes IEEE float WAVs (format 3); some tools write PCM16.
 */
const readWavPcm = (filePath: string): WavPcm => {
  const buf = readFileSync(filePath);
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`Not a WAV file: ${filePath}`);
  }

  let offset = 12;
  let audioFormat = 1;
  let channels = 1;
  let sampleRate = 24_000;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    if (id === "fmt ") {
      audioFormat = buf.readUInt16LE(chunkStart);
      channels = buf.readUInt16LE(chunkStart + 2);
      sampleRate = buf.readUInt32LE(chunkStart + 4);
      bitsPerSample = buf.readUInt16LE(chunkStart + 14);
    } else if (id === "data") {
      dataOffset = chunkStart;
      dataSize = size;
      break;
    }
    offset = chunkStart + size + (size % 2);
  }

  if (dataOffset < 0 || dataSize <= 0) {
    throw new Error(`WAV missing data chunk: ${filePath}`);
  }

  if (audioFormat === 3 && bitsPerSample === 32) {
    const count = Math.floor(dataSize / 4);
    const samples = new Float32Array(
      buf.buffer,
      buf.byteOffset + dataOffset,
      count,
    );
    return { sampleRate, channels, samples };
  }

  if (audioFormat === 1 && bitsPerSample === 16) {
    const count = Math.floor(dataSize / 2);
    const samples = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      samples[i] = buf.readInt16LE(dataOffset + i * 2) / 32768;
    }
    return { sampleRate, channels, samples };
  }

  throw new Error(
    `Unsupported WAV format (audioFormat=${audioFormat}, bits=${bitsPerSample}): ${filePath}`,
  );
};

const monoRms = (
  samples: Float32Array,
  channels: number,
  startFrame: number,
  frameCount: number,
): number => {
  let sum = 0;
  let n = 0;
  const end = Math.min(samples.length / channels, startFrame + frameCount);
  for (let frame = startFrame; frame < end; frame++) {
    const sample = samples[frame * channels] ?? 0;
    sum += sample * sample;
    n += 1;
  }
  return n === 0 ? 0 : Math.sqrt(sum / n);
};

/**
 * Detect voiced regions in a Kokoro narration WAV.
 * Short breath gaps stay inside a region; pauses ≥ minPauseSec split regions.
 */
export const detectSpeechRegions = (
  filePath: string,
  opts?: {
    windowSec?: number;
    silenceRms?: number;
    minPauseSec?: number;
  },
): SpeechRegion[] => {
  const windowSec = opts?.windowSec ?? 0.02;
  const silenceRms = opts?.silenceRms ?? 0.008;
  const minPauseSec = opts?.minPauseSec ?? 0.25;

  const { sampleRate, channels, samples } = readWavPcm(filePath);
  const totalFrames = Math.floor(samples.length / channels);
  const windowFrames = Math.max(1, Math.round(sampleRate * windowSec));
  const minPauseWindows = Math.max(1, Math.round(minPauseSec / windowSec));

  const silent: boolean[] = [];
  for (let frame = 0; frame < totalFrames; frame += windowFrames) {
    silent.push(monoRms(samples, channels, frame, windowFrames) < silenceRms);
  }

  const regions: SpeechRegion[] = [];
  let speechStart: number | null = null;

  for (let i = 0; i < silent.length; i++) {
    if (!silent[i] && speechStart === null) {
      speechStart = i;
    }
    if (speechStart === null || !silent[i]) {
      continue;
    }

    let j = i;
    while (j < silent.length && silent[j]) {
      j += 1;
    }
    const silenceWindows = j - i;
    if (j >= silent.length || silenceWindows >= minPauseWindows) {
      regions.push({
        startSec: speechStart * windowSec,
        endSec: i * windowSec,
      });
      speechStart = null;
      i = j - 1;
    } else {
      i = j - 1;
    }
  }

  if (speechStart !== null) {
    regions.push({
      startSec: speechStart * windowSec,
      endSec: silent.length * windowSec,
    });
  }

  return regions.filter((r) => r.endSec - r.startSec > 0.04);
};
