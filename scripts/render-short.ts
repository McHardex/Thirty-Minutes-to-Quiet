/**
 * Render the native 9:16 story Short for an episode (no long-form re-encode).
 *
 * Builds full-bleed vertical plates + VO + QuietMark CTA. Writes:
 *   out/<slug>/shorts/story-short.mp4
 *   out/<slug>/shorts/youtube-meta.txt
 *
 * Also regenerates public/episodes/<slug>/shorts-meta.txt + shorts-window.json.
 *
 * Usage (chat: “Render short for episode <slug>”):
 *   npm run shorts:render -- ep-01-peace-be-still
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { EPISODE_MODULES, getEpisodeModuleBySlug } from "../src/episodes";
import {
  SHORTS_CTA_SEC_DEFAULT,
  buildEpisodeShortsPack,
  listShortsBeats,
  shortsVerticalPlatePath,
  storyShortCompositionId,
  windowFromShortsBeats,
} from "../src/timeline/shortsMeta";
import {
  COMPOSITION_ID_PREFIX,
  type EpisodeModule,
} from "../src/types/episode";
import { loadNarrationDurations } from "../src/utils/loadNarrationDurations";
import { outPackPaths } from "../src/utils/outPackPaths";

const ROOT = process.cwd();
const PUBLIC_EPISODES = path.join(ROOT, "public", "episodes");
const OUT_ROOT = path.join(ROOT, "out");

const stripCompositionPrefix = (raw: string): string => {
  for (const prefix of [
    `${COMPOSITION_ID_PREFIX}-`,
    "StoryShort-",
    "NightDevotional-",
  ]) {
    if (raw.startsWith(prefix)) {
      return raw.slice(prefix.length);
    }
  }
  return raw;
};

const usage = (): never => {
  console.error(
    [
      "Usage: npx tsx scripts/render-short.ts <slug|CompositionId>",
      "",
      "Examples:",
      "  npm run shorts:render -- ep-01-peace-be-still",
      "  npm run shorts:render -- StoryShort-ep-01-peace-be-still",
      "",
      "Native 9:16 Short from story plates + VO (no long-form MP4 required).",
      "",
      "Registered slugs:",
      ...EPISODE_MODULES.map((m) => `  - ${m.slug}`),
    ].join("\n"),
  );
  process.exit(1);
};

const resolveModule = (input: string): EpisodeModule => {
  const raw = input.trim();
  if (!raw) {
    usage();
  }

  const withoutPrefix = stripCompositionPrefix(raw);
  const exact = getEpisodeModuleBySlug(withoutPrefix);
  if (exact) {
    return exact;
  }

  const matches = EPISODE_MODULES.filter(
    (m) =>
      m.slug.startsWith(withoutPrefix) ||
      withoutPrefix.startsWith(m.slug) ||
      m.slug.includes(withoutPrefix),
  );

  if (matches.length === 1) {
    return matches[0]!;
  }

  if (matches.length > 1) {
    console.error(
      `Ambiguous episode "${raw}". Matches:\n${matches
        .map((m) => `  - ${m.slug}`)
        .join("\n")}`,
    );
    return usage();
  }

  console.error(`Unknown episode "${raw}".`);
  return usage();
};

const runRemotion = (args: string[]): void => {
  console.log(`\n> npx remotion ${args.join(" ")}\n`);
  const result = spawnSync("npx", ["remotion", ...args], {
    cwd: ROOT,
    stdio: "inherit",
    env: process.env,
    shell: false,
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`remotion exited with code ${result.status ?? "unknown"}`);
  }
};

const writeShortsMeta = (
  mod: EpisodeModule,
): { window: { startSec: number; endSec: number }; metaText: string } => {
  const slug = mod.slug;
  const publicDir = path.join(PUBLIC_EPISODES, slug);
  mkdirSync(publicDir, { recursive: true });

  const narration = loadNarrationDurations(slug);
  const beats = listShortsBeats(mod.episode, narration).map((beat) => {
    const vertical = shortsVerticalPlatePath(beat.imagePath);
    const abs = path.join(ROOT, "public", vertical);
    return existsSync(abs) ? { ...beat, imagePath: vertical } : beat;
  });
  const pack = buildEpisodeShortsPack(
    mod.episode,
    narration,
    SHORTS_CTA_SEC_DEFAULT,
  );
  const window =
    windowFromShortsBeats(mod.episode, narration, beats) ?? pack.window;

  writeFileSync(path.join(publicDir, "shorts-meta.txt"), pack.metaText, "utf8");
  writeFileSync(
    path.join(publicDir, "shorts-window.json"),
    JSON.stringify(
      {
        startSec: window.startSec,
        endSec: window.endSec,
        ctaSec: SHORTS_CTA_SEC_DEFAULT,
        beats: beats.map((b) => b.id),
        note: "Native vertical Short — resolve beats (not a long-form crop)",
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  return { window, metaText: pack.metaText };
};

const main = (): void => {
  const args = process.argv.slice(2).filter((a) => a.length > 0);
  if (args.length !== 1) {
    usage();
  }

  const mod = resolveModule(args[0]!);
  const slug = mod.slug;
  const compositionId = storyShortCompositionId(slug);
  const pack = outPackPaths(OUT_ROOT, slug);

  const { window, metaText } = writeShortsMeta(mod);
  mkdirSync(pack.shortsDir, { recursive: true });
  writeFileSync(pack.shortsMeta, metaText, "utf8");

  // Drop legacy extract staging if present.
  const legacySource = path.join(
    PUBLIC_EPISODES,
    slug,
    "_short-source.mp4",
  );
  if (existsSync(legacySource)) {
    unlinkSync(legacySource);
  }

  const props = {
    slug,
    hook: mod.episode.title,
    window,
    ctaSec: SHORTS_CTA_SEC_DEFAULT,
  };

  console.log(
    `Rendering native vertical Short (${window.startSec.toFixed(1)}s → ${window.endSec.toFixed(1)}s resolve beats)…`,
  );

  runRemotion([
    "render",
    compositionId,
    pack.shortsVideo,
    "--codec=h264",
    "--audio-codec=aac",
    "--audio-bitrate=192k",
    "--concurrency=2",
    `--props=${JSON.stringify(props)}`,
  ]);

  for (const legacy of [
    path.join(pack.shortsDir, `${slug}-story-short.mp4`),
    path.join(pack.shortsDir, "shorts-meta.txt"),
  ]) {
    if (
      existsSync(legacy) &&
      legacy !== pack.shortsVideo &&
      legacy !== pack.shortsMeta
    ) {
      unlinkSync(legacy);
    }
  }

  console.log("\nShorts pack ready:");
  console.log(`  ${pack.shortsVideo}`);
  console.log(`  ${pack.shortsMeta}`);
  console.log(
    `  window ${window.startSec.toFixed(2)}s → ${window.endSec.toFixed(2)}s + ${SHORTS_CTA_SEC_DEFAULT}s CTA`,
  );
};

main();
