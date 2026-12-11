import { FPS } from "../constants/timeline";
import {
  hasSpokenMidStory,
  resolveSleepLullabyPath,
  resolveSleepLullabyTitle,
  type EpisodeConfig,
} from "../types/episode";
import type { NarrationClip, NarrationDurations } from "../types/narration";
import { buildYoutubeTitle } from "./youtubeMeta";

export const STORY_FIRST_QUIET_SEC = 30;
export const STORY_FIRST_PRAYER_SEC = 60;
export const STORY_FIRST_SONG_SEC = 120;
export const STORY_FIRST_MIN_SEC = 8 * 60;
export const STORY_FIRST_MAX_SEC = 12 * 60;
const STORY_TARGET_SEC = 7 * 60;

export type StoryFirstBeat = {
  id: string;
  text: string;
  imagePath: string;
  audioPath: string | null;
  audioFrames: number;
  durationInFrames: number;
};

export type StoryFirstPlan = {
  quietFrames: number;
  beats: StoryFirstBeat[];
  prayerFrames: number;
  songFrames: number;
  totalFrames: number;
  storyStartFrame: number;
  watchNextFrame: number;
  watchNextTitle: string;
  songPath: string;
  songTitle: string;
};

const clipSec = (clip: NarrationClip | undefined, fallback: number): number =>
  clip && clip.durationSec > 0.4 ? clip.durationSec : Math.min(fallback, 18);

/**
 * Story-first cut: quiet open, the spoken story, one minute of prayer,
 * two minutes of the night song. QuietHalfHour is not used.
 */
export const planStoryFirst = (
  slug: string,
  episode: EpisodeConfig,
  narration: NarrationDurations | null,
  fps: number = FPS,
): StoryFirstPlan => {
  const rows: Array<{
    id: string;
    text: string;
    imagePath: string;
    clip?: NarrationClip;
    fallback: number;
  }> = [];

  episode.storyPart1.forEach((beat, index) => {
    if (!beat.text.trim()) {
      return;
    }
    rows.push({
      id: `story1-${index + 1}`,
      text: beat.text,
      imagePath: beat.imagePath,
      clip: narration?.storyPart1[index],
      fallback: beat.durationSec,
    });
  });
  if (hasSpokenMidStory(episode)) {
    rows.push({
      id: "mid",
      text: episode.midStoryCue.text,
      imagePath: episode.midStoryCue.imagePath,
      clip: narration?.midStoryCue,
      fallback: episode.midStoryCue.durationSec,
    });
  }
  episode.storyPart2.forEach((beat, index) => {
    if (!beat.text.trim()) {
      return;
    }
    rows.push({
      id: `story2-${index + 1}`,
      text: beat.text,
      imagePath: beat.imagePath,
      clip: narration?.storyPart2[index],
      fallback: beat.durationSec,
    });
  });

  const speechSec = rows.reduce(
    (sum, row) => sum + clipSec(row.clip, row.fallback),
    0,
  );
  const fixed = STORY_FIRST_QUIET_SEC + STORY_FIRST_PRAYER_SEC + STORY_FIRST_SONG_SEC;
  let storySec = Math.max(speechSec + rows.length * 4, STORY_TARGET_SEC);
  if (fixed + storySec > STORY_FIRST_MAX_SEC) {
    storySec = Math.max(speechSec, STORY_FIRST_MAX_SEC - fixed);
  }
  if (fixed + storySec < STORY_FIRST_MIN_SEC) {
    storySec = STORY_FIRST_MIN_SEC - fixed;
  }
  const padSec =
    rows.length > 0 ? Math.max(2, (storySec - speechSec) / rows.length) : 0;

  const beats: StoryFirstBeat[] = rows.map((row) => {
    const spoken = clipSec(row.clip, row.fallback);
    const scene = spoken + padSec;
    return {
      id: row.id,
      text: row.text,
      imagePath: row.imagePath,
      audioPath: row.clip ? `episodes/${slug}/audio/${row.clip.file}` : null,
      audioFrames: Math.round(spoken * fps),
      durationInFrames: Math.max(1, Math.round(scene * fps)),
    };
  });

  const quietFrames = Math.round(STORY_FIRST_QUIET_SEC * fps);
  const prayerFrames = Math.round(STORY_FIRST_PRAYER_SEC * fps);
  const songFrames = Math.round(STORY_FIRST_SONG_SEC * fps);
  const storyFrames = beats.reduce((sum, beat) => sum + beat.durationInFrames, 0);
  const totalFrames = quietFrames + storyFrames + prayerFrames + songFrames;
  return {
    quietFrames,
    beats,
    prayerFrames,
    songFrames,
    totalFrames,
    storyStartFrame: quietFrames,
    watchNextFrame: Math.max(0, totalFrames - Math.round(30 * fps)),
    watchNextTitle: buildYoutubeTitle(episode),
    songPath: resolveSleepLullabyPath(episode),
    songTitle: resolveSleepLullabyTitle(episode),
  };
};
