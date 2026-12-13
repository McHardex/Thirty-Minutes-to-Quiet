/**
 * Render Instagram carousel source stills (1080×1350) for an episode.
 *
 * Writes:
 *   out/<slug>/instagram/carousel/carousel-01.jpg … carousel-04.jpg
 *   (separate from verse-short stills in out/<slug>/instagram/*.jpg)
 *
 * Usage:
 *   npx tsx scripts/render-instagram-carousel.ts ep-05-baby-jesus-and-the-three-gifts
 *   npx tsx scripts/render-instagram-carousel.ts InstagramCarousel-ep-05-baby-jesus-and-the-three-gifts
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import {
  INSTAGRAM_CAROUSEL_SLIDE_COUNT,
  instagramCarouselCompositionId,
} from "../src/constants/instagramCarousel";
import { THUMBNAIL_ART_BASENAMES } from "../src/constants/thumbnail";
import { EPISODE_MODULES, getEpisodeModuleBySlug } from "../src/episodes";
import {
  COMPOSITION_ID_PREFIX,
  type EpisodeModule,
} from "../src/types/episode";
import type { InstagramCarouselProps } from "../src/compositions/InstagramCarousel";

const ROOT = process.cwd();
const PUBLIC_EPISODES = path.join(ROOT, "public", "episodes");
const OUT_ROOT = path.join(ROOT, "out");

const stripPrefixes = (raw: string): string => {
  for (const prefix of [
    `${COMPOSITION_ID_PREFIX}-`,
    "InstagramCarousel-",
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
      "Usage: npx tsx scripts/render-instagram-carousel.ts <slug|CompositionId>",
      "",
      "Examples:",
      "  npx tsx scripts/render-instagram-carousel.ts ep-05-baby-jesus-and-the-three-gifts",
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
  const withoutPrefix = stripPrefixes(raw);
  const exact = getEpisodeModuleBySlug(withoutPrefix);
  if (exact) {
    return exact;
  }
  console.error(`Unknown episode "${raw}".`);
  return usage();
};

const resolveCoverArtPublicPath = (slug: string): string => {
  for (const name of THUMBNAIL_ART_BASENAMES) {
    const abs = path.join(PUBLIC_EPISODES, slug, name);
    if (existsSync(abs)) {
      return `episodes/${slug}/${name}`;
    }
  }
  console.error(`Missing thumbnail art under public/episodes/${slug}/`);
  process.exit(1);
};

const carouselPropsForSlug = (mod: EpisodeModule): InstagramCarouselProps => {
  if (mod.slug === "ep-05-baby-jesus-and-the-three-gifts") {
    const slug = mod.slug;
    return {
      slug,
      slide: 1,
      coverArtPath: resolveCoverArtPublicPath(slug),
      storyImagePath:
        "episodes/ep-05-baby-jesus-and-the-three-gifts/images/07-three-gifts.jpg",
      storyCaption:
        "Gold, frankincense, and myrrh — three gifts for the child in the manger.",
      episodeTitle: mod.episode.title,
      parentHook: "A gentle Christmas bedtime story for little ones.",
      verseReference: mod.episode.verse.reference,
      verseText: mod.episode.verse.text,
    };
  }
  const slug = mod.slug;
  const firstStory =
    mod.episode.storyPart1[0]?.imagePath ??
    mod.episode.storyPart2[0]?.imagePath ??
    "";
  const storyLine =
    mod.episode.storyPart1[0]?.text ??
    mod.episode.storyPart2[0]?.text ??
    mod.episode.title;
  return {
    slug,
    slide: 1,
    coverArtPath: resolveCoverArtPublicPath(slug),
    storyImagePath: firstStory,
    storyCaption:
      storyLine.length > 160 ? `${storyLine.slice(0, 157)}…` : storyLine,
    episodeTitle: mod.episode.title,
    parentHook: "A calm Christian bedtime story for little ones.",
    verseReference: mod.episode.verse.reference,
    verseText: mod.episode.verse.text,
  };
};

const runRemotionStill = (
  compositionId: string,
  outPath: string,
  props: InstagramCarouselProps,
): void => {
  const args = [
    "still",
    compositionId,
    outPath,
    "--frame=0",
    `--props=${JSON.stringify(props)}`,
  ];
  console.log(`\n> npx remotion still ${compositionId} ${outPath}\n`);
  const result = spawnSync("npx", ["remotion", ...args], {
    cwd: ROOT,
    stdio: "inherit",
    env: process.env,
    shell: false,
  });
  if (result.status !== 0) {
    throw new Error(`remotion still exited with code ${result.status ?? "unknown"}`);
  }
};

const renderCarousel = (slugInput: string): void => {
  const mod = resolveModule(slugInput);
  const slug = mod.slug;
  const compositionId = instagramCarouselCompositionId(slug);

  if (slug !== "ep-05-baby-jesus-and-the-three-gifts") {
    console.error(
      `No InstagramCarousel composition registered for ${slug}. Add one in Root.tsx first.`,
    );
    process.exit(1);
  }

  const baseProps = carouselPropsForSlug(mod);
  const outDir = path.join(OUT_ROOT, slug, "instagram", "carousel");
  mkdirSync(outDir, { recursive: true });

  for (let slide = 1; slide <= INSTAGRAM_CAROUSEL_SLIDE_COUNT; slide++) {
    const padded = String(slide).padStart(2, "0");
    const outPath = path.join(outDir, `carousel-${padded}.jpg`);
    const props: InstagramCarouselProps = {
      ...baseProps,
      slide: slide as InstagramCarouselProps["slide"],
    };
    runRemotionStill(compositionId, outPath, props);
  }

  console.log(`\nCarousel stills written under ${outDir}/`);
};

const args = process.argv.slice(2);
if (args.length !== 1) {
  usage();
}
renderCarousel(args[0]!);