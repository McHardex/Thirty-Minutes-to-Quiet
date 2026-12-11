/**
 * Write youtube-meta.txt for one episode or every registered episode.
 *
 *   npm run youtube:meta -- ep-01-peace-be-still
 *   npm run youtube:meta
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { EPISODE_MODULES, getEpisodeModuleBySlug } from "../src/episodes";
import { buildYoutubeMeta, buildYoutubeTitle } from "../src/timeline/youtubeMeta";
import { loadNarrationDurations } from "../src/utils/loadNarrationDurations";

const writeOne = (slug: string): void => {
  const mod = getEpisodeModuleBySlug(slug);
  if (!mod) {
    throw new Error(`Unknown episode slug: ${slug}`);
  }
  const narration = loadNarrationDurations(slug);
  const outDir = path.join(process.cwd(), "public", "episodes", slug);
  mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, "youtube-meta.txt");
  writeFileSync(file, buildYoutubeMeta(mod.episode, narration), "utf8");
  const title = buildYoutubeTitle(mod.episode);
  console.log(`${slug} (${title.length} chars)\n${title}\n→ ${file}`);
};

const resolveSlug = (arg: string): string => {
  if (getEpisodeModuleBySlug(arg)) {
    return arg;
  }
  const number = /^ep-?0*(\d+)$/i.exec(arg)?.[1];
  if (number) {
    const match = EPISODE_MODULES.find(
      (mod) => mod.episode.episodeNumber === Number(number),
    );
    if (match) {
      return match.slug;
    }
  }
  throw new Error(`Unknown episode: ${arg}`);
};

const arg = process.argv[2]?.trim();
if (arg && arg !== "all") {
  writeOne(resolveSlug(arg));
} else {
  for (const mod of EPISODE_MODULES) {
    writeOne(mod.slug);
  }
}
