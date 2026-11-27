import type { Caption } from "@remotion/captions";

/**
 * Scene-local karaoke timings written by scripts/build-captions.ts.
 * Keys: introVerse | storyPart1-NN | midStoryCue | storyPart2-NN | prayer
 */
export type WordCaptionBundle = {
  fps: number;
  mode:
    | "whisper-words"
    | "speech-aligned-words"
    | "char-weighted-words"
    | "char-weighted-lines";
  note: string;
  scenes: Record<string, Caption[]>;
};

export const wordCaptionsPublicPath = (slug: string): string =>
  `episodes/${slug}/word-captions.json`;

export const storyPartCaptionKey = (
  part: 1 | 2,
  beatIndex: number,
): string =>
  `storyPart${part}-${String(beatIndex + 1).padStart(2, "0")}`;
