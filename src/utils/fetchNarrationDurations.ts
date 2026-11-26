import { staticFile } from "remotion";
import type { NarrationDurations } from "../types/narration";
import { narrationDurationsPublicPath } from "../types/narration";

/**
 * Browser-safe loader for calculateMetadata / Studio.
 * Reads public/episodes/<slug>/audio/durations.json via staticFile + fetch.
 * Keep Node sync loader (loadNarrationDurations) for scripts only.
 */
export const fetchNarrationDurations = async (
  slug: string,
): Promise<NarrationDurations | null> => {
  try {
    const res = await fetch(staticFile(narrationDurationsPublicPath(slug)));
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as NarrationDurations;
  } catch {
    return null;
  }
};
