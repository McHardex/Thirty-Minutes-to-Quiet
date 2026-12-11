import assert from "node:assert/strict";
import test from "node:test";
import {
  CROSSFADE_FRAMES,
  FPS,
  HEIGHT,
  TOTAL_DURATION_SEC,
  WIDTH,
} from "../constants/timeline";
import ep01 from "../episodes/ep-01-peace-be-still";
import { getQuietHalfHourSections } from "../timeline/sections";

test("Quiet Half-Hour stays 1,800 seconds", () => {
  assert.equal(TOTAL_DURATION_SEC, 1800);
  assert.equal(FPS, 30);
  assert.equal(WIDTH, 1920);
  assert.equal(HEIGHT, 1080);
  assert.equal(CROSSFADE_FRAMES, 4 * FPS);

  const sections = getQuietHalfHourSections(ep01.episode, null);
  const span =
    sections.reduce((sum, section) => sum + section.durationInFrames, 0) -
    (sections.length - 1) * CROSSFADE_FRAMES;
  assert.equal(span, TOTAL_DURATION_SEC * FPS);
});
