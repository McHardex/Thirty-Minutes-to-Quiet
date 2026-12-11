export type LullabyVariation = 1 | 2 | 3;

/** How many sleep-ending hymn masters we ship (`lullaby-1` … `lullaby-3`). */
export const LULLABY_VARIATION_COUNT = 3;

/** Display names for the three public-domain hymn masters. */
export const LULLABY_NAMES: Record<LullabyVariation, string> = {
  1: "Jesus Loves Me",
  2: "This Little Light of Mine",
  3: "Be Still, My Soul",
};

/**
 * Default sleep-ending hymn for an episode number.
 * Rotates 1 → 2 → 3 → 1… via `((episodeNumber - 1) % 3) + 1`.
 * Override with an explicit `EpisodeConfig.lullabyVariation` when a story
 * needs a specific hymn; prayer stays shared/fixed and never rotates.
 */
export const defaultLullabyVariation = (
  episodeNumber: number,
): LullabyVariation => {
  const n = Math.max(1, Math.floor(episodeNumber));
  return (((n - 1) % LULLABY_VARIATION_COUNT) + 1) as LullabyVariation;
};

/**
 * Master beds that are not the story bed (`intro.mp3`).
 * Prayer stays reserved for the prayer section so that hymn is not sliced.
 * Story interludes may use any lullaby master except tonight's sleep ending
 * (see `interludeBedsForSleep`).
 */
export type InterludeBedId = `lullaby-${LullabyVariation}`;

export const INTERLUDE_BED_PATHS: Record<InterludeBedId, string> = {
  "lullaby-1": "assets/master/lullaby-1.mp3",
  "lullaby-2": "assets/master/lullaby-2.mp3",
  "lullaby-3": "assets/master/lullaby-3.mp3",
};

export const interludeBedId = (variation: LullabyVariation): InterludeBedId =>
  `lullaby-${variation}`;

export const lullabyVariationFromBed = (
  bed: InterludeBedId,
): LullabyVariation =>
  Number(bed.slice("lullaby-".length)) as LullabyVariation;

/**
 * The two lullaby masters that are not tonight's sleep ending.
 * Use these for mid-story / quiet beats so the sleep hymn stays fresh.
 */
export const interludeBedsForSleep = (
  sleep: LullabyVariation,
): [InterludeBedId, InterludeBedId] => {
  const others = ([1, 2, 3] as const)
    .filter((v) => v !== sleep)
    .map(interludeBedId);
  return [others[0]!, others[1]!];
};

/** Default bedtime narrator (Kokoro). */
export const NARRATOR_VOICE = "af_heart";
/**
 * Bold masculine voice for spoken lines of God (Kokoro).
 * Use on dedicated beats so God is not the same timbre as the narrator.
 */
export const GOD_VOICE = "am_fenrir";

export type StoryBeat = {
  text: string;
  imagePath: string;
  durationSec: number;
  /** Quiet beat: slower narration and a different bed. It does not name itself. */
  kind?: "story" | "interlude";
  /** Required when kind is "interlude". */
  bed?: InterludeBedId;
  /** Start later in a reused hymn so two pauses are not the same phrase. */
  trimBeforeSec?: number;
  /**
   * Kokoro voice for this beat. Omit for the narrator (`af_heart`).
   * God speech beats should set `GOD_VOICE` (`am_fenrir`).
   */
  voice?: string;
};

export type MidStoryCue = {
  /** Spoken English mid-story line (Kokoro / on-screen). */
  text: string;
  audioPath: string;
  imagePath: string;
  durationSec: number;
  /** Distinct from the story intro bed. */
  bed: InterludeBedId;
  trimBeforeSec?: number;
};

export const interludeBedPublicPath = (bed: InterludeBedId): string =>
  INTERLUDE_BED_PATHS[bed];

export type Verse = {
  reference: string;
  text: string;
};

/**
 * Child-friendly Dutch (`nl`) translations for every spoken/on-screen line
 * in the episode. Arrays must match English beat counts 1:1.
 */
export type EpisodeNlContent = {
  title: string;
  verse: Verse;
  storyPart1: string[];
  midStoryCue: string;
  storyPart2: string[];
};

/**
 * Ken Burns stills for non-story scenes (intro / prayer / lullaby).
 * Paths are episode-scoped under public/; prayer audio stays master-shared.
 */
export type EpisodeAtmosphere = {
  twilight: string;
  candlelight: string;
  sleep: string;
};

/**
 * Optional Shorts cut override (seconds on the long-form timeline).
 * When omitted, render uses last ~40s of Story (see shortsMeta.defaultStoryShortWindow).
 */
export type EpisodeShortsConfig = {
  startSec?: number;
  endSec?: number;
  /** Story-part-2 indexes to play, in order. Skips the default “start at part 2” pick. */
  part2BeatIndexes?: number[];
  /**
   * public/ path for the Short’s bed only.
   * Never used under the long video’s story or night song.
   */
  bedPath?: string;
};

/** One pass of an episode night song. Played in array order, each quieter than the last. */
export type EpisodeSleepTrack = {
  audioPath: string;
  trackDurationSec: number;
  leadSilenceSec: number;
  tailSilenceSec: number;
  /** Linear bed gain for this pass. */
  level: number;
};

/**
 * Episode-only sleep ending (does not replace shared `lullaby-N.mp3` masters).
 * Use when tonight's ACE track must not mutate the rotation masters that other
 * episodes use for interlude beds.
 */
export type EpisodeSleepLullaby = {
  /** public/ relative path to the episode-scoped mp3. */
  audioPath: string;
  /** Night-song display name (YouTube chapters / on-screen title). */
  title: string;
  /** Sing-along lines for LullabyLyrics (empty → no overlay). */
  lines: string[];
  linesNl?: string[];
  /** Usable loop length in seconds (may be shorter than file EOF). */
  trackDurationSec: number;
  leadSilenceSec: number;
  tailSilenceSec: number;
  /**
   * When set, the night song plays these files in order and does not return
   * to the first. The last track may continue, at its own quieter level, to
   * fill the remainder. This is not the story bed and not the Short’s bed.
   */
  sequence?: EpisodeSleepTrack[];
};

export type EpisodeConfig = {
  episodeNumber: number;
  title: string;
  /**
   * Familiar name parents type, when it is not the child title.
   * One description sentence. Example: "Noah's Ark" for "Noah and the Big Boat".
   */
  alsoSearchedAs?: string;
  /** Extra YouTube tags for this story. Joseph includes the "Colorful" spelling. */
  youtubeTags?: string[];
  lullabyVariation: LullabyVariation;
  /**
   * Optional sleep-ending override for this episode only.
   * When set, music + lyrics + Night song meta use these fields instead of
   * `assets/master/lullaby-${lullabyVariation}.mp3` / LULLABY_NAMES / shared lyrics.
   * Interlude beds still follow `lullabyVariation` via `interludeBedsForSleep`.
   */
  sleepLullaby?: EpisodeSleepLullaby;
  /** Atmosphere stills for intro (twilight), prayer (candlelight), lullaby (sleep). */
  atmosphere: EpisodeAtmosphere;
  verse: Verse;
  storyPart1: StoryBeat[];
  midStoryCue: MidStoryCue;
  storyPart2: StoryBeat[];
  nl: EpisodeNlContent;
  /** Optional story-resolve Shorts window override. */
  shorts?: EpisodeShortsConfig;
};

/**
 * Module shape for `src/episodes/ep-XX-<slug>.ts`.
 * `slug` must match the filename without extension (e.g. `ep-01-peace-be-still`).
 */
export type EpisodeModule = {
  slug: string;
  episode: EpisodeConfig;
};

/** Composition id used in Root.tsx — stable and idempotent per slug. */
export const COMPOSITION_ID_PREFIX = "QuietHalfHour";

export const episodeCompositionId = (slug: string): string =>
  `${COMPOSITION_ID_PREFIX}-${slug}`;

export type StorySegment =
  | {
      name: string;
      kind: "story1" | "story2";
      beatIndex: number;
      beat: StoryBeat;
    }
  | {
      name: string;
      kind: "midStory";
    };

/** A blank mid cue is not a scene. Ep-03 uses that so the story does not stop. */
export const hasSpokenMidStory = (episode: EpisodeConfig): boolean =>
  episode.midStoryCue.text.trim().length > 0;

/**
 * Story / pause order shared by QuietHalfHour and the section timeline.
 * Interludes are named Interlude-1, Interlude-2, … in playback order.
 * An unspoken mid cue is omitted so it cannot open a second music bed.
 */
export const listStorySegments = (episode: EpisodeConfig): StorySegment[] => {
  const segments: StorySegment[] = [];
  let interludeNumber = 0;
  let story1Number = 0;
  let story2Number = 0;
  const interludeName = (): string => {
    interludeNumber += 1;
    return `Interlude-${interludeNumber}`;
  };

  episode.storyPart1.forEach((beat, beatIndex) => {
    const isPause = beat.kind === "interlude";
    segments.push({
      name: isPause ? interludeName() : `Story1-${++story1Number}`,
      kind: "story1",
      beatIndex,
      beat,
    });
  });

  if (hasSpokenMidStory(episode)) {
    segments.push({ name: interludeName(), kind: "midStory" });
  }

  episode.storyPart2.forEach((beat, beatIndex) => {
    const isPause = beat.kind === "interlude";
    segments.push({
      name: isPause ? interludeName() : `Story2-${++story2Number}`,
      kind: "story2",
      beatIndex,
      beat,
    });
  });

  return segments;
};

/** public/ relative paths for locked master audio. */
export const MASTER_AUDIO_PATHS = {
  intro: "assets/master/intro.mp3",
  prayer: "assets/master/prayer.mp3",
  lullaby: (variation: LullabyVariation): string =>
    `assets/master/lullaby-${variation}.mp3`,
} as const;

/** public/ path for tonight's sleep bed (episode override or shared master). */
export const resolveSleepLullabyPath = (episode: EpisodeConfig): string =>
  episode.sleepLullaby?.audioPath ??
  MASTER_AUDIO_PATHS.lullaby(episode.lullabyVariation);

/** Display name for Night song chapters / lyrics title. */
export const resolveSleepLullabyTitle = (episode: EpisodeConfig): string =>
  episode.sleepLullaby?.title ?? LULLABY_NAMES[episode.lullabyVariation];

export const getStoryContentDurationSec = (episode: EpisodeConfig): number => {
  const part1 = episode.storyPart1.reduce(
    (sum, beat) => sum + beat.durationSec,
    0,
  );
  const part2 = episode.storyPart2.reduce(
    (sum, beat) => sum + beat.durationSec,
    0,
  );
  return part1 + (hasSpokenMidStory(episode) ? episode.midStoryCue.durationSec : 0) + part2;
};

/** @deprecated Prefer getStoryContentDurationSec — story beats only. */
export const getEpisodeDurationSec = getStoryContentDurationSec;

/**
 * Count of TransitionSeries sequences in QuietHalfHour for a given episode.
 * intro + storyPart1 beats + spoken midStory + storyPart2 beats + prayer + lullaby
 */
export const getQuietHalfHourSequenceCount = (
  episode: EpisodeConfig,
): number => {
  return (
    1 +
    episode.storyPart1.length +
    (hasSpokenMidStory(episode) ? 1 : 0) +
    episode.storyPart2.length +
    1 +
    1
  );
};

/**
 * Lullaby sequence frames so the whole composition equals TOTAL_DURATION_SEC.
 * Content (intro/story/prayer) is fixed by VO; lullaby fills the remainder.
 */
export const resolveLullabyDurationInFrames = (
  episode: EpisodeConfig,
  options: {
    fps: number;
    introSec: number;
    prayerSec: number;
    crossfadeFrames: number;
    totalDurationSec: number;
    minLullabySec: number;
    storyPart1Sec?: number[];
    midStoryCueSec?: number;
    storyPart2Sec?: number[];
  },
): number => {
  const {
    fps,
    introSec,
    prayerSec,
    crossfadeFrames,
    totalDurationSec,
    minLullabySec,
    storyPart1Sec,
    midStoryCueSec,
    storyPart2Sec,
  } = options;

  const part1 =
    storyPart1Sec ?? episode.storyPart1.map((beat) => beat.durationSec);
  const part2 =
    storyPart2Sec ?? episode.storyPart2.map((beat) => beat.durationSec);
  const mid = hasSpokenMidStory(episode)
    ? (midStoryCueSec ?? episode.midStoryCue.durationSec)
    : 0;

  const otherFrames =
    Math.round(introSec * fps) +
    part1.reduce((sum, sec) => sum + Math.round(sec * fps), 0) +
    Math.round(mid * fps) +
    part2.reduce((sum, sec) => sum + Math.round(sec * fps), 0) +
    Math.round(prayerSec * fps);

  const transitionCount = getQuietHalfHourSequenceCount(episode) - 1;
  const totalFrames = Math.round(totalDurationSec * fps);
  // total = other + lullaby − transitions×crossfade  →  lullaby = total − other + …
  const lullabyFrames =
    totalFrames - otherFrames + transitionCount * crossfadeFrames;
  const minFrames = Math.round(minLullabySec * fps);

  if (lullabyFrames < minFrames) {
    throw new Error(
      `Episode content leaves ${lullabyFrames} frames for lullaby; need ≥ ${minFrames} to keep a ${totalDurationSec}s template with fade-out.`,
    );
  }

  return lullabyFrames;
};

/**
 * Total composition frames = sum(sequence frames) − (sequences − 1) × crossfade.
 * Prefer resolved scene seconds (narration-aware) when provided.
 * When building the fixed template, pass lullabySec from resolveLullabyDurationInFrames / fps.
 */
export const getQuietHalfHourDurationInFrames = (
  episode: EpisodeConfig,
  options: {
    fps: number;
    introSec: number;
    prayerSec: number;
    /** Prefer lullabyFrames when filling the fixed TOTAL template. */
    lullabySec?: number;
    lullabyFrames?: number;
    crossfadeFrames: number;
    storyPart1Sec?: number[];
    midStoryCueSec?: number;
    storyPart2Sec?: number[];
  },
): number => {
  const {
    fps,
    introSec,
    prayerSec,
    lullabySec,
    lullabyFrames,
    crossfadeFrames,
    storyPart1Sec,
    midStoryCueSec,
    storyPart2Sec,
  } = options;

  const part1 =
    storyPart1Sec ?? episode.storyPart1.map((beat) => beat.durationSec);
  const part2 =
    storyPart2Sec ?? episode.storyPart2.map((beat) => beat.durationSec);
  const mid = hasSpokenMidStory(episode)
    ? (midStoryCueSec ?? episode.midStoryCue.durationSec)
    : 0;

  const lullaby =
    lullabyFrames ??
    Math.round((lullabySec ?? 0) * fps);

  const sequenceFrames =
    Math.round(introSec * fps) +
    part1.reduce((sum, sec) => sum + Math.round(sec * fps), 0) +
    Math.round(mid * fps) +
    part2.reduce((sum, sec) => sum + Math.round(sec * fps), 0) +
    Math.round(prayerSec * fps) +
    lullaby;

  const transitionCount = getQuietHalfHourSequenceCount(episode) - 1;

  return Math.max(1, sequenceFrames - transitionCount * crossfadeFrames);
};

/** Validate nl arrays match English beat counts. */
export const assertEpisodeNlAligned = (episode: EpisodeConfig): void => {
  if (episode.nl.storyPart1.length !== episode.storyPart1.length) {
    throw new Error(
      `nl.storyPart1 length (${episode.nl.storyPart1.length}) !== storyPart1 (${episode.storyPart1.length})`,
    );
  }
  if (episode.nl.storyPart2.length !== episode.storyPart2.length) {
    throw new Error(
      `nl.storyPart2 length (${episode.nl.storyPart2.length}) !== storyPart2 (${episode.storyPart2.length})`,
    );
  }
};
