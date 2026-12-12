import {
  defaultLullabyVariation,
  interludeBedsForSleep,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 05 — Baby Jesus and the Three Gifts
 * Quiet Half-Hour Christmas edition. One parent voice. No asides.
 * Long-video night song: Mary Did You Know tracks 1, then 2, then 3.
 * Track 4 is the Short’s bed only. The branded intro stays the story bed.
 * YouTube title: The Birth of Jesus | Baby Jesus and the Three Wise Men — Christmas Bedtime Story for Kids
 */
const episodeNumber = 5;
const lullabyVariation = defaultLullabyVariation(episodeNumber);
const [midBed] = interludeBedsForSleep(lullabyVariation);

const audioDir = "episodes/ep-05-baby-jesus-and-the-three-gifts/audio";
const track = (n: 1 | 2 | 3 | 4): string =>
  `${audioDir}/mary-did-you-know-${n}.mp3`;

/**
 * ffprobe durations. Lead/tail silence via silencedetect noise=-45dB.
 * Track 1 has no lead; the last 2.05s is quiet.
 * Tracks 2 and 3 have no leading or trailing silence at that threshold.
 * A track with no duration is not played.
 */
const measured = {
  1: { trackDurationSec: 198.239, leadSilenceSec: 0, tailSilenceSec: 2.05 },
  2: { trackDurationSec: 178.799, leadSilenceSec: 0, tailSilenceSec: 0 },
  3: { trackDurationSec: 213.999, leadSilenceSec: 0, tailSilenceSec: 0 },
} as const;

const sleepTrack = (n: 1 | 2 | 3, level: number) => ({
  audioPath: track(n),
  ...measured[n],
  level,
});

const episodeModule: EpisodeModule = {
  slug: "ep-05-baby-jesus-and-the-three-gifts",
  episode: {
    episodeNumber,
    title: "Baby Jesus and the Three Gifts",
    alsoSearchedAs: "Christmas, the Nativity",
    lullabyVariation,
    sleepLullaby: {
      audioPath: track(1),
      title: "Mary Did You Know",
      lines: [],
      trackDurationSec: measured[1].trackDurationSec,
      leadSilenceSec: measured[1].leadSilenceSec,
      tailSilenceSec: measured[1].tailSilenceSec,
      sequence: [sleepTrack(1, 0.88), sleepTrack(2, 0.62), sleepTrack(3, 0.4)],
    },
    shorts: {
      part2BeatIndexes: [2, 3],
      bedPath: track(4),
    },
    atmosphere: {
      twilight: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/atmosphere-twilight.jpg",
      candlelight: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/atmosphere-candlelight.jpg",
      sleep: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/atmosphere-sleep.jpg",
    },
    verse: {
      reference: "Luke 2:7 (NKJV)",
      text: "And she brought forth her firstborn Son, and wrapped Him in swaddling cloths, and laid Him in a manger, because there was no room for them in the inn.",
    },
    storyPart1: [
      {
        text: "Long ago, Mary and Joseph traveled to Bethlehem. The town was full. There was no room for them at the inn. So they stayed in a quiet stable.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/01-bethlehem-stable.jpg",
        durationSec: 24,
      },
      {
        text: "That night, Mary's baby was born. She wrapped Him in soft cloths. She laid Him in a manger. His name was Jesus.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/02-baby-in-manger.jpg",
        durationSec: 22,
      },
      {
        text: "Out in the fields, shepherds kept watch over their sheep. An angel came near and said, Do not be afraid... I bring you good news. Tonight a Savior is born.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/03-shepherds-angel.jpg",
        durationSec: 26,
      },
      {
        text: "The shepherds went to the stable. They found the baby lying in the manger, and Mary beside Him. They looked for a long quiet moment. Then they walked back to their sheep.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/04-shepherds-see-jesus.jpg",
        durationSec: 26,
      },
    ],
    midStoryCue: {
      bed: midBed,
      text: "",
      audioPath: `${audioDir}/mid-story-cue.wav`,
      imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/atmosphere-candlelight.jpg",
      durationSec: 0,
    },
    storyPart2: [
      {
        text: "Far away, wise men saw a bright new star. They followed it, night after night, across the dark land.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/05-wise-men-star.jpg",
        durationSec: 20,
      },
      {
        text: "The star stopped over the place where the child was. The wise men came in slowly. They knelt before Jesus. Mary stayed beside Him.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/06-wise-men-kneel.jpg",
        durationSec: 22,
      },
      {
        text: "They opened three gifts. Gold... a gift for a king. Frankincense... a sweet smell for prayer. Myrrh... a precious oil. They set them near the manger.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/07-three-gifts.jpg",
        durationSec: 24,
      },
      {
        text: "Then the wise men left by another road. The star kept watch over the stable. Rest well, little one.",
        imagePath: "episodes/ep-05-baby-jesus-and-the-three-gifts/images/08-quiet-night.jpg",
        durationSec: 18,
      },
    ],
    nl: {
      title: "Baby Jezus en de drie geschenken",
      verse: {
        reference: "Lukas 2:7",
        text: "En zij bracht haar eerstgeboren Zoon voort, wikkelde Hem in doeken en legde Hem in een kribbe, omdat er voor hen geen plaats was in de herberg.",
      },
      storyPart1: [
        "Lang geleden reisden Maria en Jozef naar Bethlehem. De stad was vol. Er was geen plaats voor hen in de herberg. Dus bleven zij in een stille stal.",
        "Die nacht werd Maria’s baby geboren. Zij wikkelde Hem in zachte doeken. Zij legde Hem in een kribbe. Zijn naam was Jezus.",
        "Buiten in de velden hielden herders de wacht bij hun schapen. Een engel kwam dichtbij en zei: Wees niet bang... Ik breng jullie goed nieuws. Vannacht is een Redder geboren.",
        "De herders gingen naar de stal. Zij vonden de baby in de kribbe, en Maria naast Hem. Zij keken een lange stille tijd. Toen liepen zij terug naar hun schapen.",
      ],
      midStoryCue: "",
      storyPart2: [
        "Ver weg zagen wijze mannen een heldere nieuwe ster. Zij volgden haar, nacht na nacht, over het donkere land.",
        "De ster bleef staan boven de plaats waar het kind was. De wijze mannen kwamen langzaam binnen. Zij knielden voor Jezus. Maria bleef naast Hem.",
        "Zij openden drie geschenken. Goud... een geschenk voor een koning. Wierook... een zoete geur voor gebed. Mirre... een kostbare olie. Zij zetten ze bij de kribbe.",
        "Toen gingen de wijze mannen weg langs een andere weg. De ster waakte over de stal. Rust goed, kleintje.",
      ],
    },
  },
};

export default episodeModule;
