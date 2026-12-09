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
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { RawAudio } from "@huggingface/transformers";
import { KokoroTTS } from "kokoro-js";
import {
  dropOpeningHum,
  firstWordIsClear,
  LEAD_IN_TEXT,
  leadCutCandidates,
  sliceFrom,
  withLeadIn,
} from "./narrationLeadIn";
import { transcribeClipWords } from "./whisper-transcribe-clip";
import { FPS, VO_TAIL_SEC } from "../src/constants/timeline";
import {
  NARRATOR_VOICE,
  type EpisodeModule,
  type StoryBeat,
} from "../src/types/episode";
import {
  introSceneSec,
  voicedSceneSec,
} from "../src/utils/narrationTiming";
import type {
  NarrationClip,
  NarrationDurations,
} from "../src/types/narration";
import { loadNarrationDurations } from "../src/utils/loadNarrationDurations";

/** Bedtime pace (was 0.95 / 0.88 — ~21% slower for calmer reading). */
const SPEED_VERSE_STORY1 = 0.75;
/** Later story, still the narrator. */
const SPEED_MID_STORY2 = 0.68;
/**
 * Aside only: slower than both story paces (0.75, then 0.68) so the line
 * is a whisper to the child, not the next plot beat. Playback is also
 * quieter (ASIDE_VO_VOLUME). Kokoro has no separate whisper timbre.
 */
const SPEED_HUSH = 0.5;
/**
 * Same script, new spoken render (clear paragraph starts + breath pauses).
 * Clips from an older take are regenerated.
 */
const NARRATION_TAKE = 3;

const speedForBeat = (beat: StoryBeat, part: 1 | 2): number => {
  if (beat.kind === "interlude") {
    return SPEED_HUSH;
  }
  return part === 1 ? SPEED_VERSE_STORY1 : SPEED_MID_STORY2;
};

/** One parent reading. A beat voice, if set, is ignored. */
const voiceForBeat = (_beat: StoryBeat, narratorVoice: string): string =>
  narratorVoice;

const DEFAULT_VOICE = NARRATOR_VOICE;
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

const withBreath = (clipSec: number): number => voicedSceneSec(clipSec);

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

const clipMatches = (
  previous: NarrationClip | undefined,
  opts: { file: string; text: string; speed: number; voice: string },
  absolutePath: string,
): previous is NarrationClip =>
  Boolean(
    previous &&
      previous.file === opts.file &&
      previous.text === opts.text &&
      previous.speed === opts.speed &&
      previous.voice === opts.voice &&
      existsSync(absolutePath),
  );

const soloBySpeed = new Map<string, Float32Array>();

const soloLead = async (
  tts: Awaited<ReturnType<typeof KokoroTTS.from_pretrained>>,
  voice: string,
  speed: number,
): Promise<Float32Array> => {
  const key = `${voice}:${speed}`;
  const cached = soloBySpeed.get(key);
  if (cached) {
    return cached;
  }
  const lead = await tts.generate(LEAD_IN_TEXT, {
    voice: voice as "af_heart",
    speed,
  });
  soloBySpeed.set(key, lead.audio);
  return lead.audio;
};

const generateClip = async (
  tts: Awaited<ReturnType<typeof KokoroTTS.from_pretrained>> | null,
  opts: {
    id: string;
    file: string;
    text: string;
    speed: number;
    voice: string;
    outDir: string;
    previous?: NarrationClip;
  },
): Promise<NarrationClip> => {
  /** Empty text = silent quiet beat (ambience / bed only). No wav. */
  if (!opts.text.trim()) {
    const absolutePath = path.join(opts.outDir, opts.file);
    if (existsSync(absolutePath)) {
      try {
        // Drop stale spoken clips so Remotion does not play leftover VO.
        unlinkSync(absolutePath);
        console.log(`  · ${opts.file} removed (silent beat)`);
      } catch {
        console.log(`  · ${opts.file} silent (could not remove stale wav)`);
      }
    } else {
      console.log(`  · ${opts.id} silent (no VO)`);
    }
    return {
      id: opts.id,
      file: "",
      text: "",
      speed: opts.speed,
      voice: opts.voice,
      durationSec: 0,
      durationFrames: 0,
    };
  }
  const absolutePath = path.join(opts.outDir, opts.file);
  if (clipMatches(opts.previous, opts, absolutePath)) {
    console.log(`  · ${opts.file} unchanged`);
    return opts.previous;
  }
  if (!tts) {
    throw new Error(`Kokoro was not loaded, but ${opts.file} needs regeneration.`);
  }
  console.log(`  → ${opts.file} (voice ${opts.voice}, speed ${opts.speed})`);
  const solo = await soloLead(tts, opts.voice, opts.speed);
  const audio = await tts.generate(withLeadIn(opts.text), {
    // Voice ids are a closed Kokoro union; allow TTS_VOICE overrides at runtime.
    voice: opts.voice as "af_heart",
    speed: opts.speed,
  });
  const cuts = leadCutCandidates(solo, audio.audio, audio.sampling_rate);
  if (cuts.length === 0) {
    throw new Error(`${opts.file}: no clean pause after the lead-in word.`);
  }
  const probePath = path.join(tmpdir(), `knd-lead-${opts.file}`);
  let trimmed: Float32Array | null = null;
  for (const cut of cuts) {
    const candidate = dropOpeningHum(
      sliceFrom(audio.audio, cut),
      audio.sampling_rate,
    );
    await new RawAudio(candidate, audio.sampling_rate).save(probePath);
    const heard = await transcribeClipWords(probePath);
    const first = heard.find((chunk) => chunk.text.trim());
    const firstDur =
      typeof first?.timestamp[0] === "number" &&
      typeof first.timestamp[1] === "number"
        ? (first.timestamp[1] - first.timestamp[0]).toFixed(2)
        : "?";
    if (firstWordIsClear(opts.text, heard)) {
      trimmed = candidate;
      console.log(`  · ${opts.file} opens on “${first?.text.trim()}”`);
      break;
    }
    console.log(
      `  · ${opts.file} reject “${first?.text.trim() ?? ""}” (${firstDur}s)`,
    );
  }
  if (existsSync(probePath)) {
    unlinkSync(probePath);
  }
  if (!trimmed) {
    throw new Error(
      `${opts.file}: first word is still clipped or glitchy. Not saving it.`,
    );
  }
  const spoken = new RawAudio(trimmed, audio.sampling_rate);
  await spoken.save(absolutePath);
  const cacheFile = path.join(
    opts.outDir,
    ".whisper-cache",
    `${opts.file}.words.json`,
  );
  if (existsSync(cacheFile)) {
    unlinkSync(cacheFile);
  }
  const durationSec = measureDurationSec(spoken, opts.text, opts.speed);
  return {
    id: opts.id,
    file: opts.file,
    text: opts.text,
    speed: opts.speed,
    voice: opts.voice,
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

  const prior = loadNarrationDurations(slug);
  const retake = (prior?.take ?? 1) !== NARRATION_TAKE;
  const priorById = new Map<string, NarrationClip>();
  if (prior) {
    priorById.set(prior.verse.id, prior.verse);
    priorById.set(prior.midStoryCue.id, prior.midStoryCue);
    for (const clip of [...prior.storyPart1, ...prior.storyPart2]) {
      priorById.set(clip.id, clip);
    }
  }

  const planned: Array<{
    id: string;
    file: string;
    text: string;
    speed: number;
    voice: string;
  }> = [
    {
      id: "verse",
      file: "verse.wav",
      text: `${episode.verse.reference}. ${episode.verse.text}`,
      speed: SPEED_VERSE_STORY1,
      voice,
    },
    ...episode.storyPart1.map((beat, i) => ({
      id: `story-part1-${String(i + 1).padStart(2, "0")}`,
      file: `story-part1-${String(i + 1).padStart(2, "0")}.wav`,
      text: beat.text,
      speed: speedForBeat(beat, 1),
      voice: voiceForBeat(beat, voice),
    })),
    {
      id: "mid-story-cue",
      file: "mid-story-cue.wav",
      text: episode.midStoryCue.text,
      speed: SPEED_HUSH,
      voice,
    },
    ...episode.storyPart2.map((beat, i) => ({
      id: `story-part2-${String(i + 1).padStart(2, "0")}`,
      file: `story-part2-${String(i + 1).padStart(2, "0")}.wav`,
      text: beat.text,
      speed: speedForBeat(beat, 2),
      voice: voiceForBeat(beat, voice),
    })),
  ];

  const previousClip = (id: string): NarrationClip | undefined =>
    retake ? undefined : priorById.get(id);

  const needsVoice = planned.some(
    (clip) => !clipMatches(previousClip(clip.id), clip, path.join(outDir, clip.file)),
  );

  let tts: Awaited<ReturnType<typeof KokoroTTS.from_pretrained>> | null = null;
  if (needsVoice) {
    const voicesUsed = [...new Set(planned.map((c) => c.voice))].join(", ");
    console.log(`Loading Kokoro (${MODEL_ID}) on cpu / q8…`);
    console.log(`Narrator: ${voice}`);
    console.log(`Voices this run: ${voicesUsed}`);
    tts = await KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: "q8",
      device: "cpu",
    });
  } else {
    console.log("All narration clips match; skipping Kokoro.");
  }

  console.log("Generating narration clips…");
  const verse = await generateClip(tts, {
    id: "verse",
    file: "verse.wav",
    text: `${episode.verse.reference}. ${episode.verse.text}`,
    speed: SPEED_VERSE_STORY1,
    voice,
    outDir,
    previous: previousClip("verse"),
  });

  const storyPart1: NarrationClip[] = [];
  for (let i = 0; i < episode.storyPart1.length; i++) {
    const beat = episode.storyPart1[i]!;
    const id = `story-part1-${String(i + 1).padStart(2, "0")}`;
    storyPart1.push(
      await generateClip(tts, {
        id,
        file: `${id}.wav`,
        text: beat.text,
        speed: speedForBeat(beat, 1),
        voice: voiceForBeat(beat, voice),
        outDir,
        previous: previousClip(id),
      }),
    );
  }

  const midStoryCue = await generateClip(tts, {
    id: "mid-story-cue",
    file: "mid-story-cue.wav",
    text: episode.midStoryCue.text,
    speed: SPEED_HUSH,
    voice,
    outDir,
    previous: previousClip("mid-story-cue"),
  });

  const storyPart2: NarrationClip[] = [];
  for (let i = 0; i < episode.storyPart2.length; i++) {
    const beat = episode.storyPart2[i]!;
    const id = `story-part2-${String(i + 1).padStart(2, "0")}`;
    storyPart2.push(
      await generateClip(tts, {
        id,
        file: `${id}.wav`,
        text: beat.text,
        speed: speedForBeat(beat, 2),
        voice: voiceForBeat(beat, voice),
        outDir,
        previous: previousClip(id),
      }),
    );
  }

  const durations: NarrationDurations = {
    fps: FPS,
    take: NARRATION_TAKE,
    voice,
    breathingGapSec: VO_TAIL_SEC,
    breathingGapFrames: secToFrames(VO_TAIL_SEC),
    verse,
    storyPart1,
    midStoryCue,
    storyPart2,
    sceneDurationSec: {
      intro: introSceneSec(verse.durationSec),
      storyPart1: storyPart1.map((c, i) => {
        const beat = episode.storyPart1[i]!;
        if (!c.text.trim() || (beat.kind === "interlude" && !beat.text.trim())) {
          return beat.durationSec;
        }
        return withBreath(c.durationSec);
      }),
      midStoryCue: !episode.midStoryCue.text.trim()
        ? episode.midStoryCue.durationSec
        : withBreath(midStoryCue.durationSec),
      storyPart2: storyPart2.map((c, i) => {
        const beat = episode.storyPart2[i]!;
        if (!c.text.trim() || (beat.kind === "interlude" && !beat.text.trim())) {
          return beat.durationSec;
        }
        return withBreath(c.durationSec);
      }),
    },
  };

  const durationsPath = path.join(outDir, "durations.json");
  writeFileSync(durationsPath, `${JSON.stringify(durations, null, 2)}\n`, "utf8");

  console.log(`\nWrote ${durationsPath}`);
  console.log(
    `Clips: verse + ${storyPart1.length} story1 + mid + ${storyPart2.length} story2`,
  );

  console.log("\nRebuilding speech-aligned word captions…");
  const captions = spawnSync(
    process.execPath,
    [
      path.resolve(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs"),
      path.resolve(process.cwd(), "scripts", "build-captions.ts"),
      slug,
    ],
    { stdio: "inherit" },
  );
  if (captions.status !== 0) {
    throw new Error("build-captions failed after narration generate");
  }
};

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
