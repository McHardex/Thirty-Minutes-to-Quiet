/** Fixed timeline blocks (seconds), independent of episode story length. */
export const INTRO_DURATION_SEC = 90; // twilight 0:00–1:30
/**
 * afinfo duration of public/assets/master/prayer.mp3
 * (user-supplied ACE Music prayer narration; do not regenerate).
 * ffprobe reads 169.438667s; afinfo's 169.464s is the longer estimate,
 * so the section covers the whole vocal and does not cut it off.
 */
export const PRAYER_TRACK_DURATION_SEC = 169.464;
/**
 * Hold after the hymn ends so the 1.5s section-edge crossfade
 * does not fade the last phrase of the prayer.
 */
export const PRAYER_END_PAD_SEC = 4;
export const PRAYER_DURATION_SEC =
  PRAYER_TRACK_DURATION_SEC + PRAYER_END_PAD_SEC;
/**
 * Every NightDevotional composition is exactly this long (template length).
 * Intro + story + prayer take what they need; lullaby fills the remainder and
 * fades out over LULLABY_FINAL_DIM_SEC at the end.
 */
export const TOTAL_DURATION_SEC = 30 * 60;
/** @deprecated Prefer resolveLullabyDurationInFrames — lullaby is the TOTAL remainder. */
export const LULLABY_DURATION_SEC = TOTAL_DURATION_SEC;
export const CROSSFADE_FRAMES = 45;
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/**
 * Full-length ACE Music masters are live under public/assets/master/.
 * Intro / story / prayer beds do not loop (tracks cover scene length).
 * Lullaby ~4min masters crossfade-loop across the lullaby remainder of TOTAL.
 */
export const MASTER_AUDIO_DEMO_MODE = false;

/** Sleep-mode lyric visibility and final blackout (within lullaby). */
export const LULLABY_LYRICS_VISIBLE_SEC = 10 * 60;
/** Last lullaby fades to silence over this window (synced with sleep blackout). */
export const LULLABY_FINAL_DIM_SEC = 2 * 60;

/**
 * Bedtime audio mix (linear gains 0–1). Soft under VO; no sudden jumps.
 * Section edge fades match visual TransitionSeries overlap (CROSSFADE_FRAMES).
 */
export const MUSIC_FULL = 0.78;
export const MUSIC_STORY_BED = 0.42;
export const MUSIC_DUCKED = 0.2;
export const MUSIC_PRAYER = 0.72;
export const MUSIC_LULLABY = 0.88;
export const VO_VOLUME = 1;
/** Soft duck / unduck ramp when narration is active over a bed. */
export const VO_DUCK_RAMP_FRAMES = 30; // 1.0s @ 30fps
/**
 * Overlap when crossfade-looping ~4min lullaby masters through the TOTAL remainder.
 * Longer than section fades so loop joins stay calm.
 */
export const LULLABY_LOOP_CROSSFADE_SEC = 5;
/**
 * Measured durations (ffprobe) for public/assets/master/lullaby-*.mp3.
 * Used to place overlapping loop segments; keep in sync if masters change.
 */
export const LULLABY_TRACK_DURATION_SEC: Record<1 | 2 | 3, number> = {
  1: 239.038667,
  2: 239.278667,
  3: 239.998667,
};

export const CREAM_TEXT = "#F5EFE6";
