/** Fixed timeline blocks (seconds), independent of episode story length. */
export const INTRO_DURATION_SEC = 90; // twilight 0:00–1:30
/**
 * afinfo duration of public/assets/master/prayer.mp3
 * (user-supplied ACE Music prayer narration; do not regenerate).
 * Used for the prayer *section* length so the scene outlasts the file.
 */
export const PRAYER_TRACK_DURATION_SEC = 169.464;
/**
 * ffprobe duration of the same file — the decodable media length.
 * Prayer <Audio> must not run past this (EOF at non-zero volume clicks).
 */
export const PRAYER_MEDIA_DURATION_SEC = 169.438667;
/**
 * ffprobe silencedetect (noise=-45dB): the prayer waveform is silent from here
 * through the end of the file. The lullaby rises through that tail.
 * Do not start the lullaby earlier — the vocal is still present before this.
 */
export const PRAYER_SOUND_END_SEC = 167.11;
/**
 * Hold after the file ends so the lullaby can keep rising after prayer Audio
 * has stopped. Prayer volume equal-power fades across the silence tail only
 * (never across the vocal); the file content is not edited.
 */
export const PRAYER_END_PAD_SEC = 8;
export const PRAYER_DURATION_SEC =
  PRAYER_TRACK_DURATION_SEC + PRAYER_END_PAD_SEC;
/**
 * Every QuietHalfHour composition is exactly this long (template length).
 * Intro + story + prayer take what they need; lullaby fills the remainder and
 * fades out over LULLABY_FINAL_DIM_SEC at the end.
 */
export const TOTAL_DURATION_SEC = 30 * 60;
/** @deprecated Prefer resolveLullabyDurationInFrames — lullaby is the TOTAL remainder. */
export const LULLABY_DURATION_SEC = TOTAL_DURATION_SEC;
export const FPS = 30;
/** Picture dissolve between scenes. */
export const CROSSFADE_SEC = 4;
export const CROSSFADE_FRAMES = CROSSFADE_SEC * FPS;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/**
 * Full-length ACE Music masters live under public/assets/master/.
 * Story beds continue across picture cuts (they are not restarted per scene).
 * When a bed is shorter than the span, it equal-power loop-crossfades.
 * Lullaby masters loop the same way across the remainder of TOTAL.
 */
export const MASTER_AUDIO_DEMO_MODE = false;

/** Sleep-mode lyric visibility and final blackout (within lullaby). */
export const LULLABY_LYRICS_VISIBLE_SEC = 10 * 60;
/** Last lullaby fades to silence over this window (synced with sleep blackout). */
export const LULLABY_FINAL_DIM_SEC = 2 * 60;

/**
 * Bedtime audio mix (linear gains 0–1). Soft under VO; no sudden jumps.
 * Picture fades are CROSSFADE_FRAMES. Music-bed handoffs are longer and live
 * outside TransitionSeries so overlapping scenes cannot double the same file.
 */
export const MUSIC_FULL = 0.78;
export const MUSIC_STORY_BED = 0.42;
/** Interlude ambience, distinct from the story bed but still under the voice. */
export const MUSIC_INTERLUDE = 0.5;
/**
 * Bed level under spoken VO. Keep low enough that hard piano attacks in
 * intro.mp3 (peaks ~0.9 in ~10ms) cannot punch through a word — at 0.2 the
 * attack under “sea” (~7.5s / media ~9.23s) was still competing with the VO.
 */
export const MUSIC_DUCKED = 0.06;
export const MUSIC_PRAYER = 0.72;
/**
 * Lullaby bed levels — gentle “dim the room” taper across the long fill.
 * Final 2-min silence is still `finalDimGain` × the level at `LULLABY_FINAL_DIM_SEC`.
 */
export const MUSIC_LULLABY = 0.88;
/** After sing-along lyrics (~10 min into lullaby). */
export const MUSIC_LULLABY_AFTER_LYRICS = 0.7;
/** Start of the last third of the lullaby fill. */
export const MUSIC_LULLABY_LAST_THIRD = 0.48;
/** Level at the start of the final 2-min fade (then × finalDim → 0). */
export const MUSIC_LULLABY_PRE_FADE = 0.32;
/** Late quiet beats just before prayer (story bed under VO stays ducked). */
export const MUSIC_INTERLUDE_LATE = 0.38;
export const VO_VOLUME = 1;
/**
 * Aside playback only. Same Kokoro voice as the story, quieter so the
 * line is a whisper to the child. Story, verse, and prayer stay at VO_VOLUME.
 */
export const ASIDE_VO_VOLUME = 0.4;
/** Soft duck / unduck ramp when narration is active over a bed. */
export const VO_DUCK_RAMP_FRAMES = 36; // 1.2s @ 30fps
/**
 * Overlap when the music bed *changes* (story ↔ interlude, story → prayer).
 * Twice the picture dissolve so the join is a breath, not a cut.
 */
export const MUSIC_CROSSFADE_SEC = 8;
export const MUSIC_CROSSFADE_FRAMES = MUSIC_CROSSFADE_SEC * FPS;
/**
 * Same-file loop joins (intro bed restart, non-silent lullaby). Short so two
 * copies of the melody are not audible together for seconds.
 */
export const MUSIC_LOOP_CROSSFADE_SEC = 1.2;
export const MUSIC_LOOP_CROSSFADE_FRAMES = MUSIC_LOOP_CROSSFADE_SEC * FPS;
/**
 * Lullaby loop seam when the master has a measured silence tail. Fade through
 * that tail so only one musical layer is audible (not an 8s double-bed).
 */
export const LULLABY_LOOP_CROSSFADE_SEC = 0.8;
/**
 * Spoken lines wait this long after a new scene mounts so they do not begin
 * on the picture cut. The tail keeps the next line from colliding.
 */
export const VO_LEAD_IN_SEC = 2.5;
export const VO_TAIL_SEC = 4.5;
/** Clickless speech edges. Short so words are not swallowed. */
export const VO_EDGE_FADE_FRAMES = 8;
/** Opening of the episode (not a join): music and verse ease in from silence. */
export const OPENING_FADE_SEC = 2;
export const OPENING_VO_DELAY_SEC = 0.8;
/**
 * ffprobe duration of public/assets/master/intro.mp3.
 * The intro scene is 90s; the file is longer and must keep playing into the story.
 */
export const INTRO_TRACK_DURATION_SEC = 119.918667;
/**
 * Skip dead pad before the musical attack in intro.mp3.
 * -45dB silence ends ~0.87s, but the real attack is a hard slam at ~1.55s
 * (peak jumps ~0.02→0.59 in 10ms). Opening and loops trim to just before
 * that attack so the equal-power fade-in softens it instead of playing it
 * at near-full envelope.
 */
export const INTRO_LEAD_SILENCE_SEC = 1.52;
/**
 * Leading silence (ffprobe silencedetect, noise=-45dB) skipped on lullaby
 * starts and loop seams so the fade-in begins on tone, not a hole.
 */
export const LULLABY_LEAD_SILENCE_SEC: Record<1 | 2 | 3, number> = {
  1: 0.1,
  2: 0.1,
  3: 0.1,
};
/**
 * Trailing silence (ffprobe silencedetect, noise=-45dB).
 * Lullaby loops with a usable tail (≥0.25s) play into it and crossfade there
 * so only one musical layer is heard. Masters without a tail keep a short
 * musical loop join instead.
 */
export const LULLABY_TAIL_SILENCE_SEC: Record<1 | 2 | 3, number> = {
  1: 0.833,
  2: 2.224,
  /**
   * lullaby-3 (Be Still, My Soul) has no EOF silence — the usable seam is the
   * mid-track breath (~188.55–192.58s). Loop only through that gap so the
   * hard vocal restart after ~192.6s never mid-phrase overlaps the next loop.
   */
  3: 4.021,
};
/**
 * Measured durations (ffprobe) for public/assets/master/lullaby-*.mp3.
 * Used to place overlapping loop segments; keep in sync if masters change.
 *
 * Variation 3 is intentionally shorter than the file: stop at the mid-track
 * silence end so loop joins fade through quiet instead of singing-into-singing.
 * The mp3 on disk remains full-length; playback simply never enters the coda.
 */
export const LULLABY_TRACK_DURATION_SEC: Record<1 | 2 | 3, number> = {
  1: 239.038667,
  2: 239.278667,
  3: 192.576,
};

export const CREAM_TEXT = "#F5EFE6";
