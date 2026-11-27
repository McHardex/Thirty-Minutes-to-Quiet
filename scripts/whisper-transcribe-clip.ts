/**
 * Shared Whisper word-timestamp helper for caption alignment.
 * Uses transformers.js (already pulled in via kokoro-js).
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pipeline, env } from "@huggingface/transformers";
import type { WhisperWordChunk } from "../src/utils/whisperWordAlign";

env.allowLocalModels = true;

type AsrPipeline = (
  audio: Float32Array,
  options: Record<string, unknown>,
) => Promise<{
  text?: string;
  chunks?: Array<{ text: string; timestamp: [number, number] }>;
}>;

let cachedAsr: AsrPipeline | null = null;
let cachedModelId: string | null = null;

const DEFAULT_MODEL = "Xenova/whisper-base.en";

export const getWhisperModelId = (): string =>
  (process.env.WHISPER_MODEL ?? DEFAULT_MODEL).trim() || DEFAULT_MODEL;

const loadAsr = async (): Promise<AsrPipeline> => {
  const modelId = getWhisperModelId();
  if (cachedAsr && cachedModelId === modelId) {
    return cachedAsr;
  }
  console.log(`  · loading Whisper (${modelId})…`);
  const t0 = Date.now();
  const asr = (await pipeline("automatic-speech-recognition", modelId, {
    dtype: "fp32",
    device: "cpu",
  })) as unknown as AsrPipeline;
  console.log(`  · Whisper ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  cachedAsr = asr;
  cachedModelId = modelId;
  return asr;
};

/** Decode any WAV to 16kHz mono float32 for Whisper. */
export const wavToWhisperAudio = (wavPath: string): Float32Array => {
  const dir = mkdtempSync(path.join(tmpdir(), "knd-whisper-"));
  const outPath = path.join(dir, "16k.wav");
  try {
    const result = spawnSync(
      "ffmpeg",
      ["-y", "-i", wavPath, "-ac", "1", "-ar", "16000", outPath],
      { encoding: "utf8" },
    );
    if (result.status !== 0) {
      throw new Error(
        `ffmpeg failed for ${wavPath}: ${result.stderr?.slice(-400) ?? ""}`,
      );
    }
    const wav = readFileSync(outPath);
    let dataOffset = -1;
    let i = 12;
    while (i + 8 <= wav.length) {
      const id = wav.toString("ascii", i, i + 4);
      const size = wav.readUInt32LE(i + 4);
      if (id === "data") {
        dataOffset = i + 8;
        break;
      }
      i += 8 + size + (size % 2);
    }
    if (dataOffset < 0) {
      throw new Error(`WAV missing data chunk: ${outPath}`);
    }
    const pcm = new Int16Array(
      wav.buffer,
      wav.byteOffset + dataOffset,
      Math.floor((wav.length - dataOffset) / 2),
    );
    return Float32Array.from(pcm, (s) => s / 32768);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

export const transcribeClipWords = async (
  wavPath: string,
): Promise<WhisperWordChunk[]> => {
  const asr = await loadAsr();
  const audio = wavToWhisperAudio(wavPath);
  const out = await asr(audio, {
    return_timestamps: "word",
    chunk_length_s: 30,
    stride_length_s: 5,
  });
  const chunks = out.chunks ?? [];
  return chunks.map((chunk) => ({
    text: chunk.text,
    timestamp: chunk.timestamp,
  }));
};

/** Optional disk cache so captions:build can skip re-ASR when WAVs unchanged. */
export const cachePathForClip = (
  slug: string,
  clipFile: string,
): string =>
  path.resolve(
    process.cwd(),
    "public",
    "episodes",
    slug,
    "audio",
    ".whisper-cache",
    `${clipFile}.words.json`,
  );

export const readWhisperCache = (
  cacheFile: string,
): WhisperWordChunk[] | null => {
  try {
    const raw = JSON.parse(readFileSync(cacheFile, "utf8")) as {
      model?: string;
      chunks?: WhisperWordChunk[];
    };
    if (raw.model !== getWhisperModelId() || !Array.isArray(raw.chunks)) {
      return null;
    }
    return raw.chunks;
  } catch {
    return null;
  }
};

export const writeWhisperCache = (
  cacheFile: string,
  chunks: WhisperWordChunk[],
): void => {
  writeFileSync(
    cacheFile,
    `${JSON.stringify({ model: getWhisperModelId(), chunks }, null, 2)}\n`,
    "utf8",
  );
};
