import type { EpisodeModule } from "../types/episode";
import ep01 from "./ep-01-peace-be-still";
import ep02 from "./ep-02-david-and-goliath";
import ep03 from "./ep-03-jonah-and-the-big-fish";
import ep04 from "./ep-04-noah-and-the-big-boat";
import ep05 from "./ep-05-baby-jesus-and-the-three-gifts";
import ep06 from "./ep-06-daniel-and-the-lions-den";
import ep07 from "./ep-07-joseph-and-the-colourful-coat";
import ep08 from "./ep-08-moses-and-the-red-sea";
import ep09 from "./ep-09-the-lost-sheep";

/**
 * Registered episode modules. When adding/updating an episode via the
 * new-episode rule, upsert by `slug` here — never duplicate.
 */
export const EPISODE_MODULES: EpisodeModule[] = [
  ep01,
  ep02,
  ep03,
  ep04,
  ep05,
  ep06,
  ep07,
  ep08,
  ep09,
];

export const getEpisodeModuleBySlug = (
  slug: string,
): EpisodeModule | undefined =>
  EPISODE_MODULES.find((mod) => mod.slug === slug);
