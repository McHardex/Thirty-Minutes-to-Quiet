/**
 * Render the channel trailer (native 9:16 Remotion — not an episode cut).
 *
 * Writes:
 *   out/channel-trailer/channel-trailer.mp4
 *   out/channel-trailer/youtube-meta.txt
 *
 * Usage:
 *   npm run trailer:render
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  CHANNEL_TRAILER_ID,
  buildChannelTrailerMeta,
} from "../src/timeline/channelTrailer";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out", "channel-trailer");
const OUT_VIDEO = path.join(OUT_DIR, "channel-trailer.mp4");
const OUT_META = path.join(OUT_DIR, "youtube-meta.txt");

const runRemotion = (args: string[]): void => {
  console.log(`\n> npx remotion ${args.join(" ")}\n`);
  const result = spawnSync("npx", ["remotion", ...args], {
    cwd: ROOT,
    stdio: "inherit",
    env: process.env,
    shell: false,
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`remotion exited with code ${result.status ?? "unknown"}`);
  }
};

const main = (): void => {
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_META, buildChannelTrailerMeta(), "utf8");

  runRemotion([
    "render",
    "src/index.ts",
    CHANNEL_TRAILER_ID,
    OUT_VIDEO,
    "--overwrite",
  ]);

  console.log("\nChannel trailer ready:");
  console.log(`  ${OUT_VIDEO}`);
  console.log(`  ${OUT_META}`);
  console.log(
    "  scrub: 0s brand · 4s prayer taste · 12s ritual · 22s CTA · ~32s end",
  );
};

main();
