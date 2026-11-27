import { staticFile } from "remotion";
import type { WordCaptionBundle } from "../types/wordCaptions";
import { wordCaptionsPublicPath } from "../types/wordCaptions";

/**
 * Browser-safe loader for calculateMetadata / Studio.
 * Reads public/episodes/<slug>/word-captions.json via staticFile + fetch.
 */
export const fetchWordCaptions = async (
  slug: string,
): Promise<WordCaptionBundle | null> => {
  try {
    const res = await fetch(staticFile(wordCaptionsPublicPath(slug)));
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as WordCaptionBundle;
  } catch {
    return null;
  }
};
