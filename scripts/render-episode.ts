/**
 * Publish helper: render episode MP4, then compose the Daniel-bold brand
 * thumbnail and assemble the full YouTube upload pack under out/<slug>/:
 *   <slug>.mp4, youtube-meta.txt, en.srt, nl.srt, thumbnail.png, thumbnail-brief.txt
 *   shorts/<slug>-story-short.mp4, shorts/shorts-meta.txt
 *
 * Brand thumb replaces any Remotion title-card still — pack always ships the
 * template + art + StoryHook compose (see scripts/compose-thumbnail.ts).
 * Story Short renders by default after the long-form (use --skip-shorts to omit).
 *
 * Brand: Thirty Minutes to Quiet / Quiet Half-Hour
 * (store docs/youtube-brand-lock.md, docs/thumbnail-template-lock.md).
 *
 * Usage:
 *   npx tsx scripts/render-episode.ts ep-01-peace-be-still
 *   npx tsx scripts/render-episode.ts ep-01-peace-be-still --test
 *   npx tsx scripts/render-episode.ts ep-01-peace-be-still --skip-shorts
 *   npm run episode:render -- ep-01-peace-be-still --test
 *
 * Accepts slug (`ep-01-peace-be-still`) or composition id
 * (`QuietHalfHour-ep-01-peace-be-still`). Prefix match if unique.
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

const renderStoryShort = (slug: string): void => {
  console.log("\nRendering story Short (9:16)…");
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
  const outDir = path.join(OUT_ROOT, slug);
  mkdirSync(outDir, { recursive: true });

  ensureUploadPackText(slug);

  const mp4Path = path.join(outDir, `${slug}.mp4`);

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

  // Brand thumb (template + art + StoryHook) — not a QuietHalfHour title still.
  composeBrandThumbnail(slug);

  for (const name of UPLOAD_PACK_TEXT) {
    copyIfExists(
      path.join(PUBLIC_EPISODES, slug, name),
      path.join(outDir, name),
      name,
    );
  }

  // Default: also emit the story Short into out/<slug>/shorts/
  if (skipShorts) {
    console.log("\nSkipping story Short (--skip-shorts).");
  } else if (testMode) {
    console.log(
      "\nSkipping story Short in --test mode (long-form clip is incomplete).",
    );
  } else {
    renderStoryShort(slug);
  }

  console.log("\nYouTube upload pack ready:");
  for (const name of readdirSync(outDir).sort()) {
    console.log(`  ${path.join(outDir, name)}`);
  }
};

main();
