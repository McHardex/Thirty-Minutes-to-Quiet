import { scaffoldEpisode } from "./scaffoldEpisode";

/** Scaffold only. Plates and narration come later. Not episode 1. */
export default scaffoldEpisode({
  episodeNumber: 8,
  slug: "ep-08-daniel-and-the-lions-den",
  title: "Daniel and the Lions' Den",
  reference: "Daniel 6 (NKJV)",
  verse:
    "So Daniel was taken up out of the den, and no injury whatever was found on him, because he believed in his God.",
  hook: "Daniel prays, and God keeps him safe with the lions.",
  nlTitle: "Daniël en de leeuwenkuil",
  part1: [
    "Daniel loved God. Every day he prayed by his window. He did not hide it.",
    "Some men did not like that. They made a rule. No one could pray to God.",
    "Daniel prayed anyway. He knew God could hear him.",
    "The men told the king. Daniel was put in a den with lions.",
  ],
  part2: [
    "The king could not sleep. He hoped God would keep Daniel safe.",
    "In the morning he called out. Daniel, has your God saved you?",
    "Daniel answered. God sent help. The lions did not hurt him.",
    "The king was glad. Daniel went home. He was safe, and the night was quiet.",
  ],
});
