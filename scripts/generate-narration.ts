/**
 * Local Kokoro TTS narration for an episode (no cloud API keys).
 *
 * Usage:
 *   npx tsx scripts/generate-narration.ts ep-01-peace-be-still
 *   TTS_VOICE=bf_alice npm run episode:narrate -- ep-01-peace-be-still
 *
 * Writes:
 *   public/episodes/<slug>/audio/*.wav
 *   public/episodes/<slug>/audio/durations.json
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { KokoroTTS } from "kokoro-js";
import { FPS, INTRO_DURATION_SEC } from "../src/constants/timeline";
import type { EpisodeModule } from "../src/types/episode";
import type {
  NarrationClip,
  NarrationDurations,
} from "../src/types/narration";

const BREATHING_GAP_SEC = 2;
/** Bedtime pace (was 0.95 / 0.88 — ~21% slower for calmer reading). */
const SPEED_VERSE_STORY1 = 0.75;
const SPEED_MID_STORY2 = 0.68;
const DEFAULT_VOICE = "af_heart";
const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";

const loadEpisodeModule = async (slug: string): Promise<EpisodeModule> => {
  const modulePath = path.resolve(process.cwd(), "src", "episodes", `${slug}.ts`);
  const imported = await import(pathToFileURL(modulePath).href);
  const mod = (imported.default ?? imported) as EpisodeModule;
  if (!mod?.slug || !mod?.episode) {
    throw new Error(`Invalid episode module: ${modulePath}`);
  }
  if (mod.slug !== slug) {
    throw new Error(`Slug mismatch: expected ${slug}, got ${mod.slug}`);
  }
  return mod;
};

const secToFrames = (sec: number, fps: number = FPS): number =>
  Math.max(1, Math.round(sec * fps));

const withBreath = (clipSec: number): number => clipSec + BREATHING_GAP_SEC;

const measureDurationSec = (
  audio: {
    audio?: Float32Array | number[];
    sampling_rate?: number;
    sample_rate?: number;
  },
  text: string,
  speed: number,
): number => {
  const samples = audio.audio?.length ?? 0;
  const rate = audio.sampling_rate ?? audio.sample_rate ?? 24000;
  if (samples > 0 && rate > 0) {
    return samples / rate;
  }
  // Rough fallback if RawAudio shape differs across kokoro versions.
  return Math.max(1.5, text.split(/\s+/).filter(Boolean).length / (2.2 * speed));
};

const generateClip = async (
  tts: Awaited<ReturnType<typeof KokoroTTS.from_pretrained>>,
  opts: {
    id: string;
    file: string;
    text: string;
    speed: number;
    voice: string;
    outDir: string;
  },
): Promise<NarrationClip> => {
  const absolutePath = path.join(opts.outDir, opts.file);
  console.log(`  → ${opts.file} (speed ${opts.speed})`);
  const audio = await tts.generate(opts.text, {
    // Voice ids are a closed Kokoro union; allow TTS_VOICE overrides at runtime.
    voice: opts.voice as "af_heart",
    speed: opts.speed,
  });
  await audio.save(absolutePath);
  const durationSec = measureDurationSec(audio, opts.text, opts.speed);
  return {
    id: opts.id,
    file: opts.file,
    text: opts.text,
    speed: opts.speed,
    durationSec,
    durationFrames: secToFrames(durationSec),
  };
};

const main = async (): Promise<void> => {
  const slug = process.argv[2];
  if (!slug || !/^ep-\d{2}-[a-z0-9-]+$/.test(slug)) {
    console.error(
      "Usage: npx tsx scripts/generate-narration.ts ep-XX-<slug>\n" +
        "Example: npm run episode:narrate -- ep-01-peace-be-still",
    );
    process.exit(1);
  }

  const voice = (process.env.TTS_VOICE ?? DEFAULT_VOICE).trim() || DEFAULT_VOICE;
  const mod = await loadEpisodeModule(slug);
  const episode = mod.episode;
  const outDir = path.resolve(
    process.cwd(),
    "public",
    "episodes",
    slug,
    "audio",
  );
  mkdirSync(outDir, { recursive: true });

  console.log(`Loading Kokoro (${MODEL_ID}) on cpu / q8…`);
  console.log(`Voice: ${voice}`);
  const tts = await KokoroTTS.from_pretrained(MODEL_ID, {
    dtype: "q8",
    device: "cpu",
  });

  console.log("Generating narration clips…");
  const verse = await generateClip(tts, {
    id: "verse",
    file: "verse.wav",
    text: `${episode.verse.reference}. ${episode.verse.text}`,
    speed: SPEED_VERSE_STORY1,
    voice,
    outDir,
  });

  const storyPart1: NarrationClip[] = [];
  for (let i = 0; i < episode.storyPart1.length; i++) {
    const beat = episode.storyPart1[i]!;
    storyPart1.push(
      await generateClip(tts, {
        id: `story-part1-${String(i + 1).padStart(2, "0")}`,
        file: `story-part1-${String(i + 1).padStart(2, "0")}.wav`,
        text: beat.text,
        speed: SPEED_VERSE_STORY1,
        voice,
        outDir,
      }),
    );
  }

  const midStoryCue = await generateClip(tts, {
    id: "mid-story-cue",
    file: "mid-story-cue.wav",
    text: episode.midStoryCue.text,
    speed: SPEED_MID_STORY2,
    voice,
    outDir,
  });

  const storyPart2: NarrationClip[] = [];
  for (let i = 0; i < episode.storyPart2.length; i++) {
    const beat = episode.storyPart2[i]!;
    storyPart2.push(
      await generateClip(tts, {
        id: `story-part2-${String(i + 1).padStart(2, "0")}`,
        file: `story-part2-${String(i + 1).padStart(2, "0")}.wav`,
        text: beat.text,
        speed: SPEED_MID_STORY2,
        voice,
        outDir,
      }),
    );
  }

  const durations: NarrationDurations = {
    fps: FPS,
    voice,
    breathingGapSec: BREATHING_GAP_SEC,
    breathingGapFrames: secToFrames(BREATHING_GAP_SEC),
    verse,
    storyPart1,
    midStoryCue,
    storyPart2,
    sceneDurationSec: {
      intro: Math.max(INTRO_DURATION_SEC, withBreath(verse.durationSec)),
      storyPart1: storyPart1.map((c) => withBreath(c.durationSec)),
      midStoryCue: withBreath(midStoryCue.durationSec),
      storyPart2: storyPart2.map((c) => withBreath(c.durationSec)),
    },
  };

  const durationsPath = path.join(outDir, "durations.json");
  writeFileSync(durationsPath, `${JSON.stringify(durations, null, 2)}\n`, "utf8");

  console.log(`\nWrote ${durationsPath}`);
  console.log(
    `Clips: verse + ${storyPart1.length} story1 + mid + ${storyPart2.length} story2`,
  );
};

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
