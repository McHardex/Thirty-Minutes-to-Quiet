/**
 * Generate reusable master audio into public/assets/master/.
 *
 * MUSIC_PROVIDER=acestep|fallback (default: acestep)
 * Auto-falls back to soft ffmpeg felt-tone synthesis if ACE-Step fails
 * (weights downloading, offline, OOM, etc.).
 *
 * Usage:
 *   npx tsx scripts/generate-master-audio.ts
 *   npx tsx scripts/generate-master-audio.ts --force
 *   MUSIC_PROVIDER=fallback npx tsx scripts/generate-master-audio.ts --force
 */

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const MASTER_DIR = path.join(PROJECT_ROOT, "public", "assets", "master");
const ACE_STEP_DIR = path.join(PROJECT_ROOT, "tools", "ace-step");
const ACE_STEP_SCRIPT = path.join(ACE_STEP_DIR, "generate_track.py");

type MusicProvider = "acestep" | "fallback";

type MasterTrack = {
  filename: string;
  durationSec: number;
  bpm: number;
  /** ffmpeg lavfi frequencies (Hz) for soft felt-tone chord */
  freqs: number[];
  caption: string;
  seed: number;
};

const TRACKS: MasterTrack[] = [
  {
    filename: "intro.mp3",
    durationSec: 45,
    bpm: 58,
    freqs: [174.61, 220.0, 261.63, 329.63], // soft F major-ish
    caption:
      "gentle felt piano and harp opening, warm lullaby introduction, soft ambient pad, peaceful Christian night devotion, 58 BPM, instrumental",
    seed: 101,
  },
  {
    filename: "prayer.mp3",
    durationSec: 60,
    bpm: 55,
    freqs: [146.83, 196.0, 246.94, 293.66], // quiet D minor-ish
    caption:
      "quiet solo felt piano with soft ambient pad, reverent prayer atmosphere, sparse and intimate, 55 BPM, instrumental",
    seed: 202,
  },
  {
    filename: "lullaby-1.mp3",
    durationSec: 120,
    bpm: 55,
    freqs: [130.81, 164.81, 196.0, 261.63], // C major lullaby
    caption:
      "Jesus Loves Me inspired lullaby, felt piano with warm soft vocal hum pads, gentle and childlike peace, seamless loop friendly, 55 BPM, instrumental",
    seed: 303,
  },
  {
    filename: "lullaby-2.mp3",
    durationSec: 120,
    bpm: 55,
    freqs: [110.0, 146.83, 164.81, 220.0], // A minor soft guitar/strings feel
    caption:
      "All Through the Night inspired lullaby, soft acoustic guitar and warm strings, tender night hush, seamless loop friendly, 55 BPM, instrumental",
    seed: 404,
  },
  {
    filename: "lullaby-3.mp3",
    durationSec: 120,
    bpm: 55,
    freqs: [123.47, 155.56, 185.0, 246.94], // Bb contemplative
    caption:
      "Be Still My Soul inspired lullaby, felt piano and soft ambient pad, serene contemplative calm, seamless loop friendly, 55 BPM, instrumental",
    seed: 505,
  },
];

const force = process.argv.includes("--force");
const providerEnv = (process.env.MUSIC_PROVIDER ?? "acestep").toLowerCase();
const preferredProvider: MusicProvider =
  providerEnv === "fallback" ? "fallback" : "acestep";

let usedProvider: MusicProvider = preferredProvider;
const results: Array<{
  file: string;
  provider: MusicProvider;
  bytes: number;
  skipped: boolean;
}> = [];

function ensureMasterDir(): void {
  mkdirSync(MASTER_DIR, { recursive: true });
}

function run(cmd: string, args: string[], opts?: { cwd?: string }): {
  ok: boolean;
  stdout: string;
  stderr: string;
  status: number | null;
} {
  const res = spawnSync(cmd, args, {
    cwd: opts?.cwd,
    encoding: "utf8",
    env: process.env,
  });
  return {
    ok: res.status === 0,
    stdout: res.stdout ?? "",
    stderr: res.stderr ?? "",
    status: res.status,
  };
}

function which(bin: string): boolean {
  const res = spawnSync("which", [bin], { encoding: "utf8" });
  return res.status === 0 && Boolean(res.stdout.trim());
}

function generateWithAceStep(track: MasterTrack, outPath: string): boolean {
  if (!existsSync(ACE_STEP_SCRIPT)) {
    console.warn("[acestep] generate_track.py missing — cannot use ACE-Step");
    return false;
  }
  if (!which("uv")) {
    console.warn("[acestep] uv not on PATH — cannot use ACE-Step");
    return false;
  }

  const tmpOut = `${outPath}.acestep-tmp.mp3`;
  console.log(`[acestep] generating ${track.filename}…`);
  const res = run(
    "uv",
    [
      "run",
      "python",
      ACE_STEP_SCRIPT,
      "--caption",
      track.caption,
      "--bpm",
      String(track.bpm),
      "--duration",
      String(track.durationSec),
      "--seed",
      String(track.seed),
      "--device",
      "mps",
      "--out",
      tmpOut,
    ],
    { cwd: ACE_STEP_DIR },
  );

  if (!res.ok || !existsSync(tmpOut)) {
    console.warn(
      `[acestep] failed for ${track.filename} (status=${res.status}): ${res.stderr.slice(0, 500)}`,
    );
    return false;
  }

  renameSync(tmpOut, outPath);
  return true;
}

/**
 * Soft 55–60 BPM felt-tone ambient via ffmpeg lavfi.
 * Layered sines + tremolo at BPM + lowpass + fades — loop-friendly for lullabies.
 */
function generateWithFfmpeg(track: MasterTrack, outPath: string): boolean {
  if (!which("ffmpeg")) {
    console.error("[fallback] ffmpeg not found");
    return false;
  }

  const pulseHz = track.bpm / 60;
  const inputs = track.freqs.flatMap((f, i) => [
    "-f",
    "lavfi",
    "-i",
    `sine=frequency=${f}:sample_rate=44100:duration=${track.durationSec}`,
  ]);

  const mixInputs = track.freqs.map((_, i) => `[${i}:a]`).join("");
  const n = track.freqs.length;
  const fadeOutStart = Math.max(0, track.durationSec - 4);

  const filter = [
    `${mixInputs}amix=inputs=${n}:duration=longest:normalize=0[mix]`,
    // Gentle BPM pulse + warmth
    `[mix]tremolo=f=${pulseHz.toFixed(4)}:d=0.28,lowpass=f=1400,highpass=f=80,volume=0.22[warm]`,
    `[warm]afade=t=in:st=0:d=2.5,afade=t=out:st=${fadeOutStart}:d=4[out]`,
  ].join(";");

  const tmpOut = `${outPath}.ffmpeg-tmp.mp3`;
  console.log(`[fallback] synthesizing ${track.filename} @ ${track.bpm} BPM…`);
  const res = run("ffmpeg", [
    "-y",
    ...inputs,
    "-filter_complex",
    filter,
    "-map",
    "[out]",
    "-codec:a",
    "libmp3lame",
    "-q:a",
    "4",
    tmpOut,
  ]);

  if (!res.ok || !existsSync(tmpOut)) {
    console.error(`[fallback] ffmpeg failed for ${track.filename}: ${res.stderr.slice(-400)}`);
    return false;
  }

  renameSync(tmpOut, outPath);
  return true;
}

function generateTrack(track: MasterTrack): void {
  const outPath = path.join(MASTER_DIR, track.filename);

  if (existsSync(outPath) && !force) {
    const bytes = statSync(outPath).size;
    console.log(`skip ${track.filename} (exists, ${bytes} bytes) — pass --force to regenerate`);
    results.push({
      file: track.filename,
      provider: usedProvider,
      bytes,
      skipped: true,
    });
    return;
  }

  let ok = false;
  let trackProvider: MusicProvider = preferredProvider;

  if (preferredProvider === "acestep") {
    ok = generateWithAceStep(track, outPath);
    if (!ok) {
      console.warn(`[auto-fallback] ACE-Step unavailable for ${track.filename}`);
      trackProvider = "fallback";
      usedProvider = "fallback";
      ok = generateWithFfmpeg(track, outPath);
    } else {
      trackProvider = "acestep";
    }
  } else {
    trackProvider = "fallback";
    usedProvider = "fallback";
    ok = generateWithFfmpeg(track, outPath);
  }

  if (!ok) {
    throw new Error(`Failed to generate ${track.filename}`);
  }

  const bytes = statSync(outPath).size;
  console.log(`✓ ${track.filename} (${trackProvider}, ${bytes} bytes)`);
  results.push({
    file: track.filename,
    provider: trackProvider,
    bytes,
    skipped: false,
  });
}

function main(): void {
  ensureMasterDir();
  console.log(`Master dir: ${MASTER_DIR}`);
  console.log(`Preferred provider: ${preferredProvider}`);
  console.log(`Force: ${force}`);

  for (const track of TRACKS) {
    generateTrack(track);
  }

  const summary = {
    preferredProvider,
    usedProvider,
    force,
    generatedAt: new Date().toISOString(),
    results,
  };
  writeFileSync(
    path.join(MASTER_DIR, "generation-summary.json"),
    `${JSON.stringify(summary, null, 2)}\n`,
  );

  console.log("\nDone.");
  console.log(JSON.stringify(summary, null, 2));
}

main();
