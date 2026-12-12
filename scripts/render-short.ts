/**
 * Render the parent-facing Short for an episode (9:16).
 *
 * Writes:
 *   out/<slug>/shorts/parent-short.mp4
 *
 * One story = one Short. Do not render story-short.mp4 (kids Short) or
 * story-first.mp4 (Version A). Those outputs are dropped.
 *
 * Usage (chat: “Render short for episode <slug>”):
 *   npm run shorts:render -- ep-01-peace-be-still
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, unlinkSync } from "node:fs";
import path from "node:path";
import {
  PARENT_SHORT_COMPOSITION_ID_PREFIX,
  parentShortCompositionId,
} from "../src/compositions/ParentRoutineShort";
import { EPISODE_MODULES, getEpisodeModuleBySlug } from "../src/episodes";
import { buildYoutubeTitle } from "../src/timeline/youtubeMeta";
import {
  COMPOSITION_ID_PREFIX,
  type EpisodeConfig,
  type EpisodeModule,
} from "../src/types/episode";
import { outPackPaths } from "../src/utils/outPackPaths";

const ROOT = process.cwd();
const OUT_ROOT = path.join(ROOT, "out");

const stripCompositionPrefix = (raw: string): string => {
  for (const prefix of [
    `${COMPOSITION_ID_PREFIX}-`,
    `${PARENT_SHORT_COMPOSITION_ID_PREFIX}-`,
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
      "  npm run shorts:render -- ParentShort-ep-01-peace-be-still",
      "",
      "Parent-facing 9:16 Short only (not the kids story Short).",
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

/** First segment of the search title (before "|"), else episode.title. */
const parentStoryTitle = (episode: EpisodeConfig): string => {
  const beforePipe = buildYoutubeTitle(episode).split("|")[0]?.trim();
  return beforePipe && beforePipe.length > 0 ? beforePipe : episode.title;
};

const parentImagePath = (episode: EpisodeConfig): string => {
  const twilight = episode.atmosphere.twilight.trim();
  if (twilight) {
    return twilight;
  }
  const first = episode.storyPart1[0]?.imagePath?.trim();
  if (first) {
    return first;
  }
  throw new Error(
    `No atmosphere.twilight or story plate for parent Short (${episode.title})`,
  );
};

const main = (): void => {
  const args = process.argv.slice(2).filter((a) => a.length > 0);
  if (args.length !== 1) {
    usage();
  }

  const mod = resolveModule(args[0]!);
  const slug = mod.slug;
  const compositionId = parentShortCompositionId(slug);
  const pack = outPackPaths(OUT_ROOT, slug);
  mkdirSync(pack.shortsDir, { recursive: true });

  const props = {
    storyTitle: parentStoryTitle(mod.episode),
    imagePath: parentImagePath(mod.episode),
    musicAvailable: false,
  };

  console.log(
    `Rendering parent Short (${props.storyTitle}) → ${pack.shortsVideo}…`,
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

  // Drop legacy kids Short / Version A filenames + old Shorts paste pack.
  for (const legacy of [
    path.join(pack.shortsDir, "story-short.mp4"),
    path.join(pack.shortsDir, `${slug}-story-short.mp4`),
    path.join(pack.shortsDir, "shorts-meta.txt"),
    // Previous StoryShort renderer wrote the kids paste pack here.
    pack.shortsMeta,
    path.join(pack.mainDir, "story-first.mp4"),
  ]) {
    if (existsSync(legacy)) {
      unlinkSync(legacy);
      console.log(`Removed dropped output: ${legacy}`);
    }
  }

  console.log("\nParent Short ready:");
  console.log(`  ${pack.shortsVideo}`);
};

main();
