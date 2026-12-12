import { scaffoldEpisode } from "./scaffoldEpisode";

/** Scaffold only. Plates and narration come later. */
export default scaffoldEpisode({
  episodeNumber: 10,
  slug: "ep-10-the-lost-sheep",
  title: "The Lost Sheep",
  reference: "Luke 15 (NKJV)",
  verse:
    "What man of you, having a hundred sheep, if he loses one of them, does not leave the ninety-nine in the wilderness, and go after the one which is lost until he finds it?",
  hook: "The shepherd goes out to find the one sheep.",
  nlTitle: "Het verloren schaap",
  part1: [
    "A shepherd had one hundred sheep. He knew every one.",
    "When evening came, one sheep was missing.",
    "He left the ninety-nine in a safe place.",
    "He walked out into the dark hills to look for the one.",
  ],
  part2: [
    "He listened. He called. He did not give up.",
    "Then he heard a small cry. The lost sheep was there.",
    "He lifted it onto his shoulders and carried it home.",
    "He was glad. One sheep was found, and the night was gentle.",
  ],
});
