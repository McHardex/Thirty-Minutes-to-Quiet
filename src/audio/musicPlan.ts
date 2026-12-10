import {
  CROSSFADE_FRAMES,
  FPS,
  INTRO_LEAD_SILENCE_SEC,
  INTRO_TRACK_DURATION_SEC,
  LULLABY_FINAL_DIM_SEC,
  LULLABY_LEAD_SILENCE_SEC,
  LULLABY_LOOP_CROSSFADE_SEC,
  LULLABY_LYRICS_VISIBLE_SEC,
  LULLABY_TAIL_SILENCE_SEC,
  LULLABY_TRACK_DURATION_SEC,
  MUSIC_CROSSFADE_FRAMES,
  MUSIC_FULL,
  MUSIC_INTERLUDE,
  MUSIC_INTERLUDE_LATE,
  MUSIC_LOOP_CROSSFADE_FRAMES,
  MUSIC_LULLABY,
  MUSIC_LULLABY_AFTER_LYRICS,
  MUSIC_LULLABY_LAST_THIRD,
  MUSIC_LULLABY_PRE_FADE,
  MUSIC_PRAYER,
  MUSIC_STORY_BED,
  OPENING_FADE_SEC,
  OPENING_VO_DELAY_SEC,
  PRAYER_MEDIA_DURATION_SEC,
  PRAYER_SOUND_END_SEC,
  VO_LEAD_IN_SEC,
} from "../constants/timeline";
import type { DevotionalSection } from "../timeline/sections";
import {
  interludeBedPublicPath,
  lullabyVariationFromBed,
  MASTER_AUDIO_PATHS,
  resolveSleepLullabyPath,
  type EpisodeConfig,
  type EpisodeSleepTrack,
  type InterludeBedId,
} from "../types/episode";
import type { NarrationDurations } from "../types/narration";
import {
  bedGain,
  equalPowerIn,
  equalPowerOut,
  finalDimGain,
  type DuckWindow,
  type LevelKey,
} from "../utils/audioEnvelope";

export type MusicFileAvailability = {
  intro: boolean;
  prayer: boolean;
  lullaby: boolean;
  interludeBeds: Record<InterludeBedId, boolean>;
  /** Per-file presence for an episode night-song sequence. */
  files?: Readonly<Record<string, boolean>>;
};

export type MusicSegment = {
  key: string;
  name: string;
  src: string;
  available: boolean;
  from: number;
  durationInFrames: number;
  trimBefore: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  levelKeys: readonly LevelKey[];
  duck: boolean;
  finalDimStart: number | null;
  finalDimEnd: number | null;
};

export type MusicPlan = {
  segments: MusicSegment[];
  voWindows: DuckWindow[];
};

type BedKind = "story" | "interlude" | "prayer" | "lullaby";

type BedSpec = {
  mergeKey: string;
  kind: BedKind;
  src: string;
  available: boolean;
  /** Seconds into the file for a non-opening span. */
  trimSec: number;
  fileSec: number;
  leadSilenceSec: number;
  tailSilenceSec: number;
  canLoop: boolean;
  level: number;
};

const floorFrames = (sec: number, fps: number): number =>
  Math.max(0, Math.floor(sec * fps + 1e-6));

const roundFrames = (sec: number, fps: number): number =>
  Math.max(0, Math.round(sec * fps));

const storyBed = (level: number, available: boolean): BedSpec => ({
  mergeKey: "story-bed",
  kind: "story",
  src: MASTER_AUDIO_PATHS.intro,
  available,
  trimSec: 0,
  fileSec: INTRO_TRACK_DURATION_SEC,
  leadSilenceSec: INTRO_LEAD_SILENCE_SEC,
  tailSilenceSec: 0,
  canLoop: true,
  level,
});

const interludeBed = (
  bed: InterludeBedId,
  trimSec: number,
  available: boolean,
): BedSpec => {
  const variation = lullabyVariationFromBed(bed);
  return {
    mergeKey: `interlude:${bed}:${trimSec}`,
    kind: "interlude",
    src: interludeBedPublicPath(bed),
    available,
    trimSec,
    fileSec: LULLABY_TRACK_DURATION_SEC[variation],
    leadSilenceSec: trimSec > 0 ? 0 : LULLABY_LEAD_SILENCE_SEC[variation],
    tailSilenceSec: LULLABY_TAIL_SILENCE_SEC[variation],
    canLoop: true,
    level: MUSIC_INTERLUDE,
  };
};

const prayerBed = (available: boolean): BedSpec => ({
  mergeKey: "prayer",
  kind: "prayer",
  src: MASTER_AUDIO_PATHS.prayer,
  available,
  trimSec: 0,
  fileSec: PRAYER_MEDIA_DURATION_SEC,
  leadSilenceSec: 0,
  tailSilenceSec: 0,
  canLoop: false,
  level: MUSIC_PRAYER,
});

const lullabyBed = (
  episode: EpisodeConfig,
  available: boolean,
): BedSpec => {
  const variation = episode.lullabyVariation;
  const override = episode.sleepLullaby;
  const src = resolveSleepLullabyPath(episode);
  return {
    mergeKey: override
      ? `lullaby:episode:${override.audioPath}`
      : `lullaby:${variation}`,
    kind: "lullaby",
    src,
    available,
    trimSec: 0,
    fileSec: override?.trackDurationSec ?? LULLABY_TRACK_DURATION_SEC[variation],
    leadSilenceSec:
      override?.leadSilenceSec ?? LULLABY_LEAD_SILENCE_SEC[variation],
    tailSilenceSec:
      override?.tailSilenceSec ?? LULLABY_TAIL_SILENCE_SEC[variation],
    canLoop: true,
    level: MUSIC_LULLABY,
  };
};

const bedForSection = (
  section: DevotionalSection,
  episode: EpisodeConfig,
  audio: MusicFileAvailability,
): BedSpec => {
  if (section.kind === "intro") {
    return storyBed(MUSIC_FULL, audio.intro);
  }
  if (section.kind === "prayer") {
    return prayerBed(audio.prayer);
  }
  if (section.kind === "lullaby") {
    return lullabyBed(episode, audio.lullaby);
  }
  if (section.kind === "midStory") {
    return interludeBed(
      episode.midStoryCue.bed,
      episode.midStoryCue.trimBeforeSec ?? 0,
      audio.interludeBeds[episode.midStoryCue.bed],
    );
  }
  const beat =
    section.kind === "story1"
      ? episode.storyPart1[section.beatIndex ?? 0]
      : episode.storyPart2[section.beatIndex ?? 0];
  if (beat?.kind === "interlude") {
    if (!beat.bed) {
      throw new Error(`Interlude section ${section.id} is missing a music bed.`);
    }
    return interludeBed(
      beat.bed,
      beat.trimBeforeSec ?? 0,
      audio.interludeBeds[beat.bed],
    );
  }
  return storyBed(MUSIC_STORY_BED, audio.intro);
};

type Group = {
  spec: BedSpec;
  sections: DevotionalSection[];
};

const groupSections = (
  sections: readonly DevotionalSection[],
  episode: EpisodeConfig,
  audio: MusicFileAvailability,
): Group[] => {
  const groups: Group[] = [];
  for (const section of sections) {
    const spec = bedForSection(section, episode, audio);
    const prev = groups[groups.length - 1];
    if (prev && prev.spec.mergeKey === spec.mergeKey) {
      prev.sections.push(section);
    } else {
      groups.push({ spec, sections: [section] });
    }
  }
  return groups;
};

const bedLevelFor = (group: Group, section: DevotionalSection): number => {
  if (section.kind === "intro") {
    return MUSIC_FULL;
  }
  if (group.spec.kind === "story") {
    return MUSIC_STORY_BED;
  }
  // Late quiet beats (story part 2 interludes / mid-story) sit softer before prayer.
  if (group.spec.kind === "interlude" && section.kind === "story2") {
    return MUSIC_INTERLUDE_LATE;
  }
  if (group.spec.kind === "interlude" && section.kind === "midStory") {
    return MUSIC_INTERLUDE_LATE;
  }
  return group.spec.level;
};

/**
 * Long lullaby fill: gently lower the bed across lyrics → last third → pre-fade,
 * then `finalDimGain` finishes the last 2 minutes to silence. No new attacks.
 */
const lullabyLevelKeys = (
  spanFrom: number,
  lullabyStart: number,
  lullabyDuration: number,
  fps: number,
): LevelKey[] => {
  const lyricsEnd = lullabyStart + roundFrames(LULLABY_LYRICS_VISIBLE_SEC, fps);
  const lastThird = lullabyStart + Math.floor((lullabyDuration * 2) / 3);
  const finalDimStart = Math.max(
    0,
    lullabyStart + lullabyDuration - roundFrames(LULLABY_FINAL_DIM_SEC, fps),
  );
  const keys: LevelKey[] = [
    { frame: spanFrom, level: MUSIC_LULLABY },
    { frame: Math.max(spanFrom, lyricsEnd), level: MUSIC_LULLABY_AFTER_LYRICS },
    {
      frame: Math.max(spanFrom, lastThird),
      level: MUSIC_LULLABY_LAST_THIRD,
    },
    {
      frame: Math.max(spanFrom, finalDimStart),
      level: MUSIC_LULLABY_PRE_FADE,
    },
  ];
  // Drop duplicate / out-of-order frames if the fill is unusually short.
  const deduped: LevelKey[] = [];
  for (const key of keys) {
    const prev = deduped[deduped.length - 1];
    if (prev && key.frame <= prev.frame) {
      prev.level = key.level;
      continue;
    }
    deduped.push({ ...key });
  }
  return deduped;
};

const levelKeysFor = (
  group: Group,
  spanFrom: number,
  fps: number = FPS,
): LevelKey[] => {
  if (group.spec.kind === "lullaby") {
    const lullaby = group.sections[0]!;
    return lullabyLevelKeys(
      spanFrom,
      lullaby.startFrame,
      lullaby.durationInFrames,
      fps,
    );
  }

  const keys: LevelKey[] = [];
  let level = group.sections[0]
    ? bedLevelFor(group, group.sections[0]!)
    : group.spec.level;
  keys.push({ frame: spanFrom, level });
  for (const section of group.sections) {
    const next = bedLevelFor(group, section);
    if (Math.abs(next - level) < 0.001) {
      continue;
    }
    const rampStart = section.startFrame;
    const rampEnd = section.startFrame + MUSIC_CROSSFADE_FRAMES;
    const last = keys[keys.length - 1]!;
    if (last.frame !== rampStart) {
      keys.push({ frame: rampStart, level });
    }
    keys.push({ frame: rampEnd, level: next });
    level = next;
  }
  return keys;
};

type LoopPiece = {
  from: number;
  durationInFrames: number;
  trimBefore: number;
  fadeInFrames: number;
  fadeOutFrames: number;
};

const capFades = (
  duration: number,
  fadeIn: number,
  fadeOut: number,
): { fadeIn: number; fadeOut: number } => {
  const room = Math.max(0, duration - 3);
  let inn = Math.min(Math.max(0, fadeIn), room);
  let out = Math.min(Math.max(0, fadeOut), room);
  if (inn + out > duration - 1 && inn + out > 0) {
    const scale = (duration - 1) / (inn + out);
    inn = Math.floor(inn * scale);
    out = Math.floor(out * scale);
  }
  return { fadeIn: inn, fadeOut: out };
};

/**
 * One shot, or equal-power loop slices when the span is longer than the file.
 * Loop joins skip leading/trailing silence so the seam is music against music.
 */
const sliceBed = (options: {
  from: number;
  end: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  loopFadeFrames: number;
  firstTrim: number;
  firstLength: number;
  loopTrim: number;
  loopLength: number;
  canLoop: boolean;
}): LoopPiece[] => {
  const span = options.end - options.from;
  if (span <= 1) {
    return [];
  }
  const pieces: LoopPiece[] = [];
  let cursor = options.from;
  let index = 0;
  while (cursor < options.end && index < 32) {
    const isFirst = index === 0;
    const mediaLen = Math.max(1, isFirst ? options.firstLength : options.loopLength);
    const remaining = options.end - cursor;
    const dur = Math.max(1, Math.min(mediaLen, remaining));
    const stride = Math.max(1, mediaLen - options.loopFadeFrames);
    const nextFrom = cursor + stride;
    const more =
      options.canLoop &&
      nextFrom < options.end - 4 &&
      dur > options.loopFadeFrames;
    const fades = capFades(
      dur,
      isFirst ? options.fadeInFrames : options.loopFadeFrames,
      more ? options.loopFadeFrames : options.fadeOutFrames,
    );
    pieces.push({
      from: cursor,
      durationInFrames: dur,
      trimBefore: isFirst ? options.firstTrim : options.loopTrim,
      fadeInFrames: fades.fadeIn,
      fadeOutFrames: fades.fadeOut,
    });
    if (!more) {
      break;
    }
    cursor = nextFrom;
    index += 1;
  }
  return pieces;
};

const buildVoWindows = (
  sections: readonly DevotionalSection[],
  narration: NarrationDurations | null,
  fps: number,
  introLeadSec: number,
): DuckWindow[] => {
  if (!narration) {
    return [];
  }
  const lead = roundFrames(VO_LEAD_IN_SEC, fps);
  const opening = roundFrames(introLeadSec, fps);
  const windows: DuckWindow[] = [];
  for (const section of sections) {
    if (section.kind === "intro") {
      windows.push({
        startFrame: section.startFrame + opening,
        durationFrames: narration.verse.durationFrames,
      });
      continue;
    }
    if (section.kind === "midStory") {
      windows.push({
        startFrame: section.startFrame + lead,
        durationFrames: narration.midStoryCue.durationFrames,
      });
      continue;
    }
    if (section.kind === "story1" || section.kind === "story2") {
      const clips =
        section.kind === "story1" ? narration.storyPart1 : narration.storyPart2;
      const clip = clips[section.beatIndex ?? 0];
      if (!clip) {
        continue;
      }
      windows.push({
        startFrame: section.startFrame + lead,
        durationFrames: clip.durationFrames,
      });
    }
  }
  return windows;
};

const displayName = (
  kind: BedKind,
  groupIndex: number,
  pieceIndex: number,
): string => {
  const label =
    kind === "story"
      ? "Story bed"
      : kind === "interlude"
        ? "Interlude bed"
        : kind === "prayer"
          ? "Prayer"
          : "Lullaby";
  const loop = pieceIndex === 0 ? "" : ` loop ${pieceIndex + 1}`;
  return `${label} ${groupIndex + 1}${loop}`;
};

/**
 * Night song made of several ACE tracks, in order, each at its own level.
 * The last track may continue to fill the remainder. Earlier tracks do not return.
 * Tracks with no measured duration are skipped, so a missing file stays silent.
 */
const placeSleepSequence = (args: {
  tracks: readonly EpisodeSleepTrack[];
  from: number;
  end: number;
  fadeIn: number;
  fps: number;
  files?: Readonly<Record<string, boolean>>;
  finalDimStart: number | null;
  finalDimEnd: number | null;
  segments: MusicSegment[];
}): void => {
  const join = MUSIC_LOOP_CROSSFADE_FRAMES;
  const usable = args.tracks.filter((track) => track.trackDurationSec >= 1);
  let cursor = args.from;
  usable.forEach((track, index) => {
    const isLast = index === usable.length - 1;
    const lead = floorFrames(track.leadSilenceSec, args.fps);
    const fileFrames = Math.max(1, floorFrames(track.trackDurationSec, args.fps));
    const playable = Math.max(1, fileFrames - lead);
    const remaining = args.end - cursor;
    if (remaining <= 1) {
      return;
    }
    const available = args.files?.[track.audioPath] === true;
    const dim = {
      finalDimStart: args.finalDimStart,
      finalDimEnd: args.finalDimEnd,
    };
    if (!isLast) {
      const dur = Math.max(1, Math.min(playable, remaining));
      const fades = capFades(dur, index === 0 ? args.fadeIn : join, join);
      args.segments.push({
        key: `sleep-seq-${index}`,
        name: `Night song ${index + 1}`,
        src: track.audioPath,
        available,
        from: cursor,
        durationInFrames: dur,
        trimBefore: lead,
        fadeInFrames: fades.fadeIn,
        fadeOutFrames: fades.fadeOut,
        levelKeys: [{ frame: cursor, level: track.level }],
        duck: false,
        ...dim,
      });
      cursor += Math.max(1, dur - fades.fadeOut);
      return;
    }
    const pieces = sliceBed({
      from: cursor,
      end: args.end,
      fadeInFrames: index === 0 ? args.fadeIn : join,
      fadeOutFrames: 0,
      loopFadeFrames: join,
      firstTrim: lead,
      firstLength: playable,
      loopTrim: lead,
      loopLength: playable,
      canLoop: true,
    });
    pieces.forEach((piece, pieceIndex) => {
      args.segments.push({
        key: `sleep-seq-${index}-${pieceIndex}`,
        name:
          pieceIndex === 0
            ? `Night song ${index + 1}`
            : `Night song ${index + 1} continue`,
        src: track.audioPath,
        available,
        from: piece.from,
        durationInFrames: piece.durationInFrames,
        trimBefore: piece.trimBefore,
        fadeInFrames: piece.fadeInFrames,
        fadeOutFrames: piece.fadeOutFrames,
        levelKeys: [{ frame: piece.from, level: track.level }],
        duck: false,
        ...dim,
      });
    });
  });
};

/**
 * Absolute-timeline music. Consecutive scenes that share a bed are one
 * playback (the file is not restarted on the picture cut). A bed change
 * overlaps by MUSIC_CROSSFADE_FRAMES. Prayer plays the supplied file once
 * (media length only — never past EOF) and equal-power fades across its
 * silence tail only. The lullaby rises at PRAYER_SOUND_END_SEC.
 */
export const buildMusicPlan = (options: {
  episode: EpisodeConfig;
  sections: readonly DevotionalSection[];
  narration: NarrationDurations | null;
  fps?: number;
  audio: MusicFileAvailability;
}): MusicPlan => {
  const fps = options.fps ?? FPS;
  const { episode, sections, audio } = options;
  const groups = groupSections(sections, episode, audio);
  const prayer = sections.find((section) => section.kind === "prayer");
  const lullaby = sections.find((section) => section.kind === "lullaby");
  const totalEnd = lullaby
    ? lullaby.startFrame + lullaby.durationInFrames
    : sections.length > 0
      ? sections[sections.length - 1]!.startFrame +
        sections[sections.length - 1]!.durationInFrames
      : 0;
  const finalDimStart =
    lullaby != null
      ? Math.max(0, totalEnd - roundFrames(LULLABY_FINAL_DIM_SEC, fps))
      : null;

  const segments: MusicSegment[] = [];

  groups.forEach((group, groupIndex) => {
    const next = groups[groupIndex + 1];
    const prev = groups[groupIndex - 1];
    const first = group.sections[0]!;
    const last = group.sections[group.sections.length - 1]!;
    const naturalStart = first.startFrame;
    const naturalEnd = last.startFrame + last.durationInFrames;
    const includesIntro = group.sections.some((section) => section.kind === "intro");

    let from = naturalStart;
    let end = naturalEnd;
    let fadeIn = 0;
    let fadeOut = 0;

    const fileFrames = Math.max(1, floorFrames(group.spec.fileSec, fps));
    const leadFrames = floorFrames(group.spec.leadSilenceSec, fps);
    const tailFrames = floorFrames(group.spec.tailSilenceSec, fps);
    const trimFrames = floorFrames(group.spec.trimSec, fps);
    const soundEndFrames = roundFrames(PRAYER_SOUND_END_SEC, fps);
    const prayerMediaFrames = floorFrames(PRAYER_MEDIA_DURATION_SEC, fps);
    // Silence-only fade on the prayer file so the lullaby can rise without an EOF click.
    const prayerSilenceFade = Math.max(1, prayerMediaFrames - soundEndFrames);

    if (group.spec.kind === "lullaby") {
      const prayerStart = prayer?.startFrame ?? naturalStart;
      from = prayerStart + soundEndFrames;
      end = totalEnd;
      // Long equal-power rise; prayer's silence-tail fade covers the overlap.
      fadeIn = MUSIC_CROSSFADE_FRAMES;
      fadeOut = 0;
      const sequence = episode.sleepLullaby?.sequence;
      if (sequence && sequence.length > 0) {
        placeSleepSequence({
          tracks: sequence,
          from,
          end,
          fadeIn,
          fps,
          files: audio.files,
          finalDimStart,
          finalDimEnd: totalEnd - 1,
          segments,
        });
        return;
      }
    } else if (group.spec.kind === "prayer") {
      from = naturalStart;
      // Stop at the media end — the section pad continues without Audio.
      end = naturalStart + prayerMediaFrames;
      // Short rise. The file already has leading silence; do not fade the words.
      fadeIn = 12;
      fadeOut = prayerSilenceFade;
    } else {
      if (prev && !includesIntro) {
        from = Math.max(0, naturalStart - CROSSFADE_FRAMES);
        fadeIn = MUSIC_CROSSFADE_FRAMES;
      } else if (includesIntro) {
        from = naturalStart;
        fadeIn = roundFrames(OPENING_FADE_SEC, fps);
      }
      if (next?.spec.kind === "prayer") {
        // Finish the bed fade shortly after the prayer words begin.
        end = next.sections[0]!.startFrame + roundFrames(2, fps);
        fadeOut = MUSIC_CROSSFADE_FRAMES;
      } else if (next) {
        end = naturalEnd;
        fadeOut = MUSIC_CROSSFADE_FRAMES;
      }
    }

    if (end - from <= 1) {
      return;
    }

    // Opening also skips the dead pad so the hard intro attack is faded, not slammed.
    const firstTrim = trimFrames > 0 ? trimFrames : leadFrames;
    /**
     * Lullaby masters with a silence tail: play into that tail and crossfade
     * only there, so the outgoing copy is already quiet when the next starts.
     * Other loops keep a short musical equal-power join (not the 8s bed change).
     */
    const fadeThroughTail =
      group.spec.kind === "lullaby" && group.spec.tailSilenceSec >= 0.25;
    const musicalEnd = fadeThroughTail
      ? fileFrames
      : Math.max(1, fileFrames - Math.max(0, tailFrames));
    const firstLength = Math.max(1, musicalEnd - firstTrim);
    const loopTrim = firstTrim;
    const loopLength = Math.max(1, musicalEnd - loopTrim);
    const loopFadeFrames = fadeThroughTail
      ? Math.max(
          12,
          Math.min(
            roundFrames(LULLABY_LOOP_CROSSFADE_SEC, fps),
            roundFrames(group.spec.tailSilenceSec, fps),
            Math.floor(loopLength / 4),
          ),
        )
      : Math.min(MUSIC_LOOP_CROSSFADE_FRAMES, Math.floor(loopLength / 4));

    const pieces = sliceBed({
      from,
      end,
      fadeInFrames: fadeIn,
      fadeOutFrames: fadeOut,
      loopFadeFrames,
      firstTrim,
      firstLength,
      loopTrim,
      loopLength,
      canLoop: group.spec.canLoop && group.spec.kind !== "prayer",
    });

    const keys = levelKeysFor(group, from, fps);
    const duck = group.spec.kind === "story" || group.spec.kind === "interlude";
    pieces.forEach((piece, pieceIndex) => {
      segments.push({
        key: `${group.spec.mergeKey}-${groupIndex}-${pieceIndex}`,
        name: displayName(group.spec.kind, groupIndex, pieceIndex),
        src: group.spec.src,
        available: group.spec.available,
        from: piece.from,
        durationInFrames: piece.durationInFrames,
        trimBefore: piece.trimBefore,
        fadeInFrames: piece.fadeInFrames,
        fadeOutFrames: piece.fadeOutFrames,
        levelKeys: keys,
        duck,
        finalDimStart: group.spec.kind === "lullaby" ? finalDimStart : null,
        finalDimEnd: group.spec.kind === "lullaby" ? totalEnd - 1 : null,
      });
    });
  });

  const prayerFileFrames = floorFrames(PRAYER_MEDIA_DURATION_SEC, fps);
  const prayerSilenceFade = Math.max(
    1,
    prayerFileFrames - roundFrames(PRAYER_SOUND_END_SEC, fps),
  );
  for (const segment of segments) {
    if (segment.src !== MASTER_AUDIO_PATHS.prayer) {
      continue;
    }
    if (segment.trimBefore !== 0) {
      throw new Error("Prayer playback must not be trimmed.");
    }
    if (segment.durationInFrames !== prayerFileFrames) {
      throw new Error(
        `Prayer segment is ${segment.durationInFrames} frames but the media is ${prayerFileFrames} frames.`,
      );
    }
    if (segment.fadeOutFrames !== prayerSilenceFade) {
      throw new Error(
        `Prayer fade-out must cover only the silence tail (${prayerSilenceFade} frames), got ${segment.fadeOutFrames}.`,
      );
    }
  }

  return {
    segments,
    voWindows: buildVoWindows(
      sections,
      options.narration,
      fps,
      // Episode 5 speaks the verse at the caption lead. The bed dips with
      // that line, not ahead of it. Other episodes keep the short opening.
      episode.episodeNumber === 5 ? VO_LEAD_IN_SEC : OPENING_VO_DELAY_SEC,
    ),
  };
};

/** Local-frame envelope for one placed segment. `localFrame` is 0 at `from`. */
export const segmentEdgeGain = (
  segment: MusicSegment,
  localFrame: number,
): number => {
  let gain = 1;
  if (segment.fadeInFrames > 0) {
    gain *= equalPowerIn(localFrame / segment.fadeInFrames);
  }
  if (segment.fadeOutFrames > 0) {
    const hold = Math.min(
      2,
      Math.max(0, segment.durationInFrames - segment.fadeOutFrames - 1),
    );
    const start = segment.durationInFrames - segment.fadeOutFrames - hold;
    gain *= equalPowerOut((localFrame - start) / Math.max(1, segment.fadeOutFrames));
  }
  return gain;
};

export const segmentGainAt = (
  segment: MusicSegment,
  absoluteFrame: number,
  windows: readonly DuckWindow[],
): number => {
  const local = absoluteFrame - segment.from;
  if (local < 0 || local >= segment.durationInFrames) {
    return 0;
  }
  return bedGain(absoluteFrame, {
    keys: segment.levelKeys,
    edge: segmentEdgeGain(segment, local),
    windows,
    duck: segment.duck,
    finalDim: finalDimGain(
      absoluteFrame,
      segment.finalDimStart,
      segment.finalDimEnd,
    ),
  });
};

export type PlanAudit = {
  ok: boolean;
  notes: string[];
};

/**
 * Flags double full-level playback of one file, a restarted intro at the
 * story join, a trimmed prayer, and lullaby seams where two layers are both
 * clearly audible (the old 8s equal-power loop join).
 */
export const auditMusicPlan = (
  plan: MusicPlan,
  sections: readonly DevotionalSection[],
  fps: number = FPS,
): PlanAudit => {
  const notes: string[] = [];
  const story = sections.find((section) => section.kind === "story1");
  if (story) {
    const frame = story.startFrame + 2;
    const covers = plan.segments.filter((segment) => {
      const local = frame - segment.from;
      return (
        segment.src === MASTER_AUDIO_PATHS.intro &&
        local >= 0 &&
        local < segment.durationInFrames
      );
    });
    if (covers.length !== 1) {
      notes.push(
        `Intro→story at frame ${frame} is covered by ${covers.length} intro-bed segments.`,
      );
    } else {
      const sourceSec =
        (covers[0]!.trimBefore + (frame - covers[0]!.from)) / fps;
      if (sourceSec < 60) {
        notes.push(
          `Intro→story restarts the bed (source ${sourceSec.toFixed(2)}s, expected the continuing intro).`,
        );
      }
    }
  }

  const end = sections.length
    ? sections[sections.length - 1]!.startFrame +
      sections[sections.length - 1]!.durationInFrames
    : 0;
  let worst = 0;
  let worstFrame = 0;
  for (let frame = 0; frame < end; frame += 10) {
    const bySrc = new Map<string, number>();
    for (const segment of plan.segments) {
      const gain = segmentGainAt(segment, frame, plan.voWindows);
      if (gain <= 0) {
        continue;
      }
      const level = Math.max(
        0.05,
        segment.levelKeys.reduce((max, key) => Math.max(max, key.level), 0),
      );
      const power = (gain / level) ** 2;
      bySrc.set(segment.src, (bySrc.get(segment.src) ?? 0) + power);
    }
    for (const power of bySrc.values()) {
      if (power > worst) {
        worst = power;
        worstFrame = frame;
      }
    }
  }
  if (worst > 1.35) {
    notes.push(
      `Same-file overlap power ${worst.toFixed(2)} at frame ${worstFrame} (double audio).`,
    );
  }

  // Two lullaby copies both musically present = audible double-bed.
  // Silence-tail seams (short fadeOut near EOF) are excluded: gain is high but
  // the outgoing samples are already quiet.
  const lullabySegs = plan.segments.filter((segment) =>
    segment.src.includes("lullaby-"),
  );
  let doubleLullabyFrames = 0;
  let doubleLullabyAt = 0;
  for (let i = 0; i < lullabySegs.length - 1; i++) {
    const a = lullabySegs[i]!;
    const b = lullabySegs[i + 1]!;
    if (a.src !== b.src) {
      continue;
    }
    const silenceAligned =
      a.fadeOutFrames > 0 && a.fadeOutFrames <= fps; /* ≤1s, into tail */
    const seamStart = b.from;
    const seamEnd = a.from + a.durationInFrames;
    for (let frame = seamStart; frame < seamEnd; frame += 1) {
      const ga = segmentGainAt(a, frame, plan.voWindows);
      const gb = segmentGainAt(b, frame, plan.voWindows);
      if (ga <= 0.25 || gb <= 0.25) {
        continue;
      }
      const aLocal = frame - a.from;
      if (
        silenceAligned &&
        aLocal >= a.durationInFrames - a.fadeOutFrames - 2
      ) {
        continue;
      }
      doubleLullabyFrames += 1;
      if (!doubleLullabyAt) {
        doubleLullabyAt = frame;
      }
    }
  }
  if (doubleLullabyFrames > fps) {
    notes.push(
      `Lullaby double-bed: ${doubleLullabyFrames} frames with both layers >0.25 (first at ${doubleLullabyAt}).`,
    );
  }

  return { ok: notes.length === 0, notes };
};
