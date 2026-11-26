import type { EpisodeModule } from "../types/episode";
import ep01 from "./ep-01-peace-be-still";

/**
 * Registered episode modules. When adding/updating an episode via the
 * new-episode rule, upsert by `slug` here — never duplicate.
 */
export const EPISODE_MODULES: EpisodeModule[] = [ep01];

export const getEpisodeModuleBySlug = (
  slug: string,
): EpisodeModule | undefined =>
  EPISODE_MODULES.find((mod) => mod.slug === slug);
