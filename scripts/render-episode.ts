/**
 * Publish helper: render episode MP4 + thumbnail, copy captions & YouTube meta.
 *
 * Usage:
 *   npx tsx scripts/render-episode.ts ep-01-peace-be-still
 *   npx tsx scripts/render-episode.ts ep-01-peace-be-still --test
 *   npm run episode:render -- ep-01-peace-be-still --test
 *
 * Accepts slug (`ep-01-peace-be-still`) or composition id
 * (`NightDevotional-ep-01-peace-be-still`). Prefix match if unique.
 */
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
} from "node:fs";
import path from "node:path";
import { EPISODE_MODULES, getEpisodeModuleBySlug } from "../src/episodes";
import {
  episodeCompositionId,
  type EpisodeModule,
} from "../src/types/episode";
import { getTitleCardFrame } from "../src/timeline/youtubeMeta";

const ROOT = process.cwd();
const PUBLIC_EPISODES = path.join(ROOT, "public", "episodes");
const OUT_ROOT = path.join(ROOT, "out");

const usage = (): never => {
  console.error(
    [
      "Usage: npx tsx scripts/render-episode.ts <slug|CompositionId> [--test]",
      "",
      "Examples:",
      "  npm run episode:render -- ep-01-peace-be-still",
      "  npm run episode:render -- ep-01-peace-be-still --test",
      "  npm run episode:render -- NightDevotional-ep-01-peace-be-still",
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

  const withoutPrefix = raw.startsWith("NightDevotional-")
    ? raw.slice("NightDevotional-".length)
    : raw;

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

const copyIfExists = (from: string, to: string, label: string): void => {
  if (!existsSync(from)) {
    console.warn(`⚠ Missing ${label}: ${from}`);
    return;
  }
  copyFileSync(from, to);
  console.log(`Copied ${label} → ${to}`);
};

const ensureCaptions = (slug: string): void => {
  const dir = path.join(PUBLIC_EPISODES, slug);
  const needed = ["en.srt", "nl.srt", "youtube-meta.txt"];
  const missing = needed.filter((f) => !existsSync(path.join(dir, f)));
  if (missing.length === 0) {
    return;
  }

  console.log(
    `Captions/meta missing (${missing.join(", ")}); running build-captions…`,
  );
  const result = spawnSync(
    "npx",
    ["tsx", "scripts/build-captions.ts", slug],
    { cwd: ROOT, stdio: "inherit", env: process.env },
  );
  if (result.status !== 0) {
    throw new Error(`build-captions failed for ${slug}`);
  }
};

const main = (): void => {
  const args = process.argv.slice(2).filter((a) => a.length > 0);
  const testMode = args.includes("--test");
  const positional = args.filter((a) => a !== "--test");
  if (positional.length !== 1) {
    usage();
  }

  const mod = resolveModule(positional[0]!);
  const slug = mod.slug;
  const compositionId = episodeCompositionId(slug);
  const outDir = path.join(OUT_ROOT, slug);
  mkdirSync(outDir, { recursive: true });

  ensureCaptions(slug);

  const mp4Path = path.join(outDir, `${slug}.mp4`);
  const thumbPath = path.join(outDir, "thumbnail.png");
  const titleFrame = getTitleCardFrame();

  const renderArgs = [
    "render",
    compositionId,
    mp4Path,
    "--codec=h264",
    "--audio-codec=aac",
    "--audio-bitrate=192k",
  ];
  if (testMode) {
    renderArgs.push("--frames=0-900");
    console.log("Test mode: rendering frames 0–900 (~30s) only.");
  }

  runRemotion(renderArgs);

  runRemotion([
    "still",
    compositionId,
    thumbPath,
    `--frame=${titleFrame}`,
  ]);

  copyIfExists(
    path.join(PUBLIC_EPISODES, slug, "en.srt"),
    path.join(outDir, "en.srt"),
    "en.srt",
  );
  copyIfExists(
    path.join(PUBLIC_EPISODES, slug, "nl.srt"),
    path.join(outDir, "nl.srt"),
    "nl.srt",
  );
  copyIfExists(
    path.join(PUBLIC_EPISODES, slug, "youtube-meta.txt"),
    path.join(outDir, "youtube-meta.txt"),
    "youtube-meta.txt",
  );

  console.log("\nPublish bundle ready:");
  for (const name of readdirSync(outDir).sort()) {
    console.log(`  ${path.join(outDir, name)}`);
  }
};

main();
