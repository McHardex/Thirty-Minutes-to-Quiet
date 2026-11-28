/**
 * Compose the Daniel-bold brand YouTube thumbnail (1920×1080) for an episode.
 *
 * Reads:
 *   - episode StoryHook (title)
 *   - public/episodes/<slug>/thumbnail-brief.txt (ensured via captions:build)
 *   - public/episodes/<slug>/thumbnail-art.(png|jpg|webp) — curated plate
 *   - Remotion composition Thumbnail-<slug> (template + QuietMark + kids subline)
 *
 * Writes:
 *   - out/<slug>/main/thumbnail.png
 *   - public/episodes/<slug>/thumbnail.png
 *
 * Does NOT generate story art. Ask the user for art direction before creating
 * thumbnail-art.*; ep-01 known direction: Jesus on the boat with children.
 *
 * Usage:
 *   npm run episode:thumbnail -- ep-01-peace-be-still
 *   npx tsx scripts/compose-thumbnail.ts ep-01-peace-be-still
 */
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  THUMBNAIL_ART_BASENAMES,
  THUMBNAIL_KIDS_SUBLINE,
  THUMBNAIL_RITUAL_LABEL,
  THUMBNAIL_TEMPLATE_EXAMPLE,
  thumbnailCompositionId,
} from "../src/constants/thumbnail";
import { EPISODE_MODULES, getEpisodeModuleBySlug } from "../src/episodes";
import {
  COMPOSITION_ID_PREFIX,
  type EpisodeModule,
} from "../src/types/episode";

const ROOT = process.cwd();
const PUBLIC_EPISODES = path.join(ROOT, "public", "episodes");
const OUT_ROOT = path.join(ROOT, "out");

const stripCompositionPrefix = (raw: string): string => {
  for (const prefix of [
    `${COMPOSITION_ID_PREFIX}-`,
    "Thumbnail-",
  ] as const) {
    if (raw.startsWith(prefix)) {
      return raw.slice(prefix.length);
    }
  }
  return raw;
};

const usage = (): never => {
  console.error(
    [
      "Usage: npx tsx scripts/compose-thumbnail.ts <slug|CompositionId>",
      "",
      "Composes Daniel-bold brand thumb from template + curated art + StoryHook.",
      "Does not generate art — place thumbnail-art.png under public/episodes/<slug>/ first.",
      "",
      "Examples:",
      "  npm run episode:thumbnail -- ep-01-peace-be-still",
      "  npm run episode:thumbnail -- Thumbnail-ep-01-peace-be-still",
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

const resolveArtPublicPath = (slug: string): string => {
  for (const name of THUMBNAIL_ART_BASENAMES) {
    const abs = path.join(PUBLIC_EPISODES, slug, name);
    if (existsSync(abs)) {
      return `episodes/${slug}/${name}`;
    }
  }

  console.error(
    [
      `Missing curated thumbnail art for ${slug}.`,
      `Place one of: ${THUMBNAIL_ART_BASENAMES.join(", ")}`,
      `under public/episodes/${slug}/`,
      "",
      "ALWAYS ask the user for art direction before generating art.",
      `Layout reference: public/${THUMBNAIL_TEMPLATE_EXAMPLE}`,
      `Fixed kids subline: ${THUMBNAIL_KIDS_SUBLINE}`,
      `Ritual label: ${THUMBNAIL_RITUAL_LABEL}`,
      "",
      "Ep-01 known direction (only when asked to generate): Jesus on the boat with children.",
    ].join("\n"),
  );
  process.exit(1);
};

const ensureThumbnailBrief = (slug: string): void => {
  const briefPath = path.join(PUBLIC_EPISODES, slug, "thumbnail-brief.txt");
  if (existsSync(briefPath)) {
    return;
  }
  console.log("thumbnail-brief.txt missing; running captions:build…");
  const result = spawnSync(
    "npx",
    ["tsx", "scripts/build-captions.ts", slug],
    { cwd: ROOT, stdio: "inherit", env: process.env },
  );
  if (result.status !== 0) {
    throw new Error(`build-captions failed for ${slug}`);
  }
};

const runRemotionStill = (
  compositionId: string,
  outPath: string,
  props: Record<string, string>,
): void => {
  const propsJson = JSON.stringify(props);
  const args = [
    "still",
    compositionId,
    outPath,
    "--frame=0",
    `--props=${propsJson}`,
  ];
  console.log(`\n> npx remotion still ${compositionId} ${outPath}\n`);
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
    throw new Error(`remotion still exited with code ${result.status ?? "unknown"}`);
  }
};

const composeEpisodeThumbnail = (slugInput: string): {
  slug: string;
  outThumb: string;
  publicThumb: string;
} => {
  const mod = resolveModule(slugInput);
  const slug = mod.slug;
  const compositionId = thumbnailCompositionId(slug);
  const artPath = resolveArtPublicPath(slug);
  const storyHook = mod.episode.title;

  ensureThumbnailBrief(slug);

  const mainDir = path.join(OUT_ROOT, slug, "main");
  const publicDir = path.join(PUBLIC_EPISODES, slug);
  mkdirSync(mainDir, { recursive: true });
  mkdirSync(publicDir, { recursive: true });

  const outThumb = path.join(mainDir, "thumbnail.png");
  const publicThumb = path.join(publicDir, "thumbnail.png");

  runRemotionStill(compositionId, outThumb, {
    slug,
    artPath,
    storyHook,
  });

  copyFileSync(outThumb, publicThumb);
  console.log(`Copied brand thumb → ${publicThumb}`);

  // Keep brief alongside pack outputs.
  const briefSrc = path.join(publicDir, "thumbnail-brief.txt");
  const briefDst = path.join(mainDir, "thumbnail-brief.txt");
  if (existsSync(briefSrc)) {
    copyFileSync(briefSrc, briefDst);
  }

  // Tiny stamp so pack readers know this is the brand compose, not a title still.
  writeFileSync(
    path.join(mainDir, "thumbnail-source.txt"),
    [
      `source: brand-daniel-bold`,
      `composition: ${compositionId}`,
      `art: public/${artPath}`,
      `storyHook: ${storyHook}`,
      `ritual: ${THUMBNAIL_RITUAL_LABEL}`,
      `kidsSubline: ${THUMBNAIL_KIDS_SUBLINE}`,
      `quietMark: icon only (no word, no circle)`,
      "",
    ].join("\n"),
    "utf8",
  );

  console.log(`\nBrand thumbnail ready:`);
  console.log(`  ${outThumb}`);
  console.log(`  ${publicThumb}`);

  return { slug, outThumb, publicThumb };
};

const main = (): void => {
  const args = process.argv.slice(2).filter((a) => a.length > 0);
  if (args.length !== 1) {
    usage();
  }
  composeEpisodeThumbnail(args[0]!);
};

main();
