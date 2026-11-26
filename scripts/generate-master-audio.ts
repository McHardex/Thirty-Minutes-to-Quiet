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
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const MASTER_DIR = path.join(PROJECT_ROOT, "public", "assets", "master");
const ACE_STEP_DIR =
  process.env.ACESTEP_HOME?.trim() ||
  path.join(process.env.HOME ?? "", "Desktop", "workstation", "ACE-Step-1.5");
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
    bpm: 68,
    freqs: [174.61, 220.0, 261.63, 329.63], // soft F major-ish
    caption:
      "Warm acoustic Christian bedtime lullaby intro, gentle fingerpicked nylon-string guitar, soft felt grand piano, delicate celesta bells, warm chamber strings, ethereal wordless female humming, 68 bpm, 3/4 waltz time signature, close-mic studio recording, warm reverb, peaceful, reverent, no drums, no percussion.",
    seed: 1101,
  },
  {
    filename: "prayer.mp3",
    durationSec: 60,
    bpm: 55,
    freqs: [146.83, 196.0, 246.94, 293.66], // quiet D minor-ish
    caption:
      "quiet solo felt piano melody, reverent prayer atmosphere, sparse and intimate, no drones no humming, 55 BPM, instrumental",
    seed: 202,
  },
  {
    filename: "lullaby-1.mp3",
    durationSec: 120,
    bpm: 55,
    freqs: [130.81, 164.81, 196.0, 261.63], // C major lullaby
    caption:
      "Jesus Loves Me inspired lullaby, soft felt piano melody only, gentle childlike peace, no drones no humming, seamless loop friendly, 55 BPM, instrumental",
    seed: 303,
  },
  {
    filename: "lullaby-2.mp3",
    durationSec: 120,
    bpm: 55,
    freqs: [110.0, 146.83, 164.81, 220.0], // A minor soft guitar/strings feel
    caption:
      "All Through the Night inspired lullaby, soft acoustic guitar melody with warm strings, tender night hush, no drones no humming, seamless loop friendly, 55 BPM, instrumental",
    seed: 404,
  },
  {
    filename: "lullaby-3.mp3",
    durationSec: 120,
    bpm: 55,
    freqs: [123.47, 155.56, 185.0, 246.94], // Bb contemplative
    caption:
      "Be Still My Soul inspired lullaby, felt piano melody with soft airy pad accents, serene calm, no drones no humming, seamless loop friendly, 55 BPM, instrumental",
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
 * Soft plucked arpeggio lullaby via ffmpeg (no continuous drone).
 * Builds one 8-note bar with decaying notes, then loops it to duration.
 */
function generateWithFfmpeg(track: MasterTrack, outPath: string): boolean {
  if (!which("ffmpeg")) {
    console.error("[fallback] ffmpeg not found");
    return false;
  }

  const beatSec = 60 / track.bpm;
  const noteSec = beatSec * 0.92;
  const decayStart = Math.min(0.08, noteSec * 0.12);
  const decayDur = Math.max(0.12, noteSec - decayStart);
  // Walk the chord up then gently down — lullaby-like, not a held hum.
  const pattern = [
    track.freqs[0]!,
    track.freqs[1]!,
    track.freqs[2]!,
    track.freqs[3]!,
    track.freqs[2]!,
    track.freqs[1]!,
    track.freqs[0]!,
    track.freqs[1]!,
  ];
  const barSec = beatSec * pattern.length;
  const tmpDir = path.join(MASTER_DIR, `.tmp-${track.filename}`);
  mkdirSync(tmpDir, { recursive: true });
  const barPath = path.join(tmpDir, "bar.wav");
  const tmpOut = `${outPath}.ffmpeg-tmp.mp3`;

  console.log(
    `[fallback] soft arpeggio ${track.filename} @ ${track.bpm} BPM (no drone)…`,
  );

  const filterParts: string[] = [];
  const mixLabels: string[] = [];
  pattern.forEach((freq, i) => {
    const delayMs = Math.round(i * beatSec * 1000);
    const label = `n${i}`;
    // Short sine + quick attack + long decay = soft “pluck”, silence between notes.
    filterParts.push(
      `sine=frequency=${freq}:sample_rate=44100:duration=${noteSec.toFixed(4)},afade=t=in:st=0:d=0.02,afade=t=out:st=${decayStart.toFixed(4)}:d=${decayDur.toFixed(4)},adelay=${delayMs}|${delayMs}[${label}]`,
    );
    mixLabels.push(`[${label}]`);
  });
  filterParts.push(
    `${mixLabels.join("")}amix=inputs=${pattern.length}:duration=longest:normalize=0,highpass=f=120,lowpass=f=3200,volume=0.55,afade=t=in:st=0:d=0.05,afade=t=out:st=${(barSec - 0.08).toFixed(4)}:d=0.08[out]`,
  );

  const barRes = run("ffmpeg", [
    "-y",
    "-filter_complex",
    filterParts.join(";"),
    "-map",
    "[out]",
    "-t",
    barSec.toFixed(4),
    barPath,
  ]);

  if (!barRes.ok || !existsSync(barPath)) {
    console.error(
      `[fallback] bar synth failed for ${track.filename}: ${barRes.stderr.slice(-400)}`,
    );
    rmSync(tmpDir, { recursive: true, force: true });
    return false;
  }

  const fadeOutStart = Math.max(0, track.durationSec - 3);
  const loopRes = run("ffmpeg", [
    "-y",
    "-stream_loop",
    "-1",
    "-i",
    barPath,
    "-t",
    String(track.durationSec),
    "-af",
    `afade=t=in:st=0:d=1.5,afade=t=out:st=${fadeOutStart}:d=3,volume=0.85`,
    "-codec:a",
    "libmp3lame",
    "-q:a",
    "4",
    tmpOut,
  ]);

  rmSync(tmpDir, { recursive: true, force: true });

  if (!loopRes.ok || !existsSync(tmpOut)) {
    console.error(
      `[fallback] loop failed for ${track.filename}: ${loopRes.stderr.slice(-400)}`,
    );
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
