/** Fixed timeline blocks (seconds), independent of episode story length. */
export const INTRO_DURATION_SEC = 90; // twilight 0:00–1:30
export const PRAYER_DURATION_SEC = 60; // candlelight prayer block
export const LULLABY_DURATION_SEC = 30 * 60; // sleep / lullaby block
export const CROSSFADE_FRAMES = 45;
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/**
 * Full-length ACE Music masters are live under public/assets/master/.
 * Intro / story / prayer beds do not loop (tracks cover scene length).
 * LullabyAudio still loops ~4min hymn masters across the 30min sleep block
 * until crossfade beds land — that is not short-demo mode.
 */
export const MASTER_AUDIO_DEMO_MODE = false;

/** Sleep-mode lyric visibility and final blackout (within lullaby). */
export const LULLABY_LYRICS_VISIBLE_SEC = 10 * 60;
export const LULLABY_FINAL_DIM_SEC = 2 * 60;

export const CREAM_TEXT = "#F5EFE6";
