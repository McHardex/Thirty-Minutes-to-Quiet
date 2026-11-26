import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { NarrationDurations } from "../types/narration";

/** Node-side loader for calculateMetadata / scripts (not for client components). */
export const loadNarrationDurations = (
  slug: string,
): NarrationDurations | null => {
  const filePath = path.join(
    process.cwd(),
    "public",
    "episodes",
    slug,
    "audio",
    "durations.json",
  );
  if (!existsSync(filePath)) {
    return null;
  }
  try {
    return JSON.parse(readFileSync(filePath, "utf8")) as NarrationDurations;
  } catch {
    return null;
  }
};
