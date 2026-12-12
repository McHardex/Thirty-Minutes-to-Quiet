/**
 * Publish helper: render the Quiet Half-Hour + parent Short into out/<slug>/:
 *
 *   main/   — quiet-half-hour.mp4 + long-form YouTube pack
 *   shorts/ — parent-short.mp4 (parent-facing Short only)
 *
 * One story = two videos. Do not render story-first.mp4 or story-short.mp4.
 *
 * Brand thumb replaces any Remotion title-card still — pack always ships the
 * template + art + StoryHook compose (see scripts/compose-thumbnail.ts).
 * Parent Short renders by default (use --skip-shorts to omit).
 *
 * Brand: Thirty Minutes to Quiet / Quiet Half-Hour
 *
 * Usage:
 *   npm run episode:render -- ep-01-peace-be-still
 *   npm run episode:render -- ep-01-peace-be-still --test
 *   npm run episode:render -- ep-01-peace-be-still --skip-shorts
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
  COMPOSITION_ID_PREFIX,
  episodeCompositionId,
  type EpisodeModule,
} from "../src/types/episode";
import { outPackPaths } from "../src/utils/outPackPaths";

const ROOT = process.cwd();
const PUBLIC_EPISODES = path.join(ROOT, "public", "episodes");
const OUT_ROOT = path.join(ROOT, "out");

const stripCompositionPrefix = (raw: string): string => {
  const prefix = `${COMPOSITION_ID_PREFIX}-`;
  return raw.startsWith(prefix) ? raw.slice(prefix.length) : raw;
};

const usage = (): never => {
  console.error(
    [
      "Usage: npx tsx scripts/render-episode.ts <slug|CompositionId> [--test] [--skip-shorts]",
      "",
      "Examples:",
      "  npm run episode:render -- ep-01-peace-be-still",
      "  npm run episode:render -- ep-01-peace-be-still --test",
      "  npm run episode:render -- ep-01-peace-be-still --skip-shorts",
      `  npm run episode:render -- ${COMPOSITION_ID_PREFIX}-ep-01-peace-be-still`,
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

const copyIfExists = (from: string, to: string, label: string): void => {
  if (!existsSync(from)) {
    console.warn(`⚠ Missing ${label}: ${from}`);
    return;
  }
  copyFileSync(from, to);
  console.log(`Copied ${label} → ${to}`);
};

const UPLOAD_PACK_TEXT = [
  "en.srt",
  "nl.srt",
  "youtube-meta.txt",
  "thumbnail-brief.txt",
] as const;

const ensureUploadPackText = (slug: string): void => {
  const dir = path.join(PUBLIC_EPISODES, slug);
  const missing = UPLOAD_PACK_TEXT.filter(
    (f) => !existsSync(path.join(dir, f)),
  );
  if (missing.length === 0) {
    return;
  }

  console.log(
    `Upload-pack text missing (${missing.join(", ")}); running build-captions…`,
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

const composeBrandThumbnail = (slug: string): void => {
  console.log("\nComposing Daniel-bold brand thumbnail…");
  const result = spawnSync(
    "npx",
    ["tsx", "scripts/compose-thumbnail.ts", slug],
    { cwd: ROOT, stdio: "inherit", env: process.env },
  );
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(
      `episode:thumbnail failed for ${slug} (exit ${result.status ?? "unknown"}). ` +
        `Ensure public/episodes/${slug}/thumbnail-art.png exists after user art direction.`,
    );
  }
};

const renderParentShort = (slug: string): void => {
  console.log("\nRendering parent Short (9:16)…");
  const result = spawnSync(
    "npx",
    ["tsx", "scripts/render-short.ts", slug],
    { cwd: ROOT, stdio: "inherit", env: process.env },
  );
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(
      `shorts:render failed for ${slug} (exit ${result.status ?? "unknown"})`,
    );
  }
};

const listPack = (dir: string, label: string): void => {
  if (!existsSync(dir)) {
    return;
  }
  console.log(`\n${label}:`);
  for (const name of readdirSync(dir).sort()) {
    console.log(`  ${path.join(dir, name)}`);
  }
};

const main = (): void => {
  const args = process.argv.slice(2).filter((a) => a.length > 0);
  const testMode = args.includes("--test");
  const skipShorts = args.includes("--skip-shorts");
  const positional = args.filter(
    (a) => a !== "--test" && a !== "--skip-shorts",
  );
  if (positional.length !== 1) {
    usage();
  }

  const mod = resolveModule(positional[0]!);
  const slug = mod.slug;
  const compositionId = episodeCompositionId(slug);
  const pack = outPackPaths(OUT_ROOT, slug);
  mkdirSync(pack.mainDir, { recursive: true });

  ensureUploadPackText(slug);

  const renderArgs = [
    "render",
    compositionId,
    pack.mainVideo,
    "--codec=h264",
    "--audio-codec=aac",
    "--audio-bitrate=192k",
  ];
  if (testMode) {
    renderArgs.push("--frames=0-900");
    console.log("Test mode: rendering frames 0–900 (~30s) only.");
  }

  runRemotion(renderArgs);

  // Brand thumb lands in main/ (compose-thumbnail writes there).
  composeBrandThumbnail(slug);

  for (const name of UPLOAD_PACK_TEXT) {
    copyIfExists(
      path.join(PUBLIC_EPISODES, slug, name),
      path.join(pack.mainDir, name),
      name,
    );
  }

  if (skipShorts) {
    console.log("\nSkipping parent Short (--skip-shorts).");
  } else if (testMode) {
    console.log(
      "\nSkipping parent Short in --test mode (long-form clip is incomplete).",
    );
  } else {
    renderParentShort(slug);
  }

  console.log("\nYouTube upload pack ready:");
  listPack(pack.mainDir, "main/");
  listPack(pack.shortsDir, "shorts/");
};

main();
