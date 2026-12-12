import {
  defaultLullabyVariation,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 03 — Jonah and the Big Fish
 * Quiet Half-Hour (Thirty Minutes to Quiet) — 30-minute Christian bedtime routine.
 * Soft bedtime retelling for ages 3–8 (Kokoro breathing punctuation).
 * YouTube title: Jonah and the Big Fish | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine
 * Sleep audio (this episode only): public/episodes/ep-03-jonah-and-the-big-fish/audio/kingdom-night-lullaby-3-main.mp3
 * The hymn name on YouTube and in the lyrics is “Be still, my soul”.
 * Shared assets/master/lullaby-3.mp3 stays Be Still, My Soul for ep-01/02 hush beds.
 * This episode has no asides. The story stays on one bed until prayer, so a
 * second hymn never plays over the reading.
 * Story heart: God’s mercy — second chances, gentle rescue, calm rest.
 */
const episodeNumber = 3;
const lullabyVariation = defaultLullabyVariation(episodeNumber);

/** Episode-scoped ACE sleep file. Shared lullaby-3.mp3 stays Be Still. */
const sleepLullabyPath =
  "episodes/ep-03-jonah-and-the-big-fish/audio/kingdom-night-lullaby-3-main.mp3";

const episodeModule: EpisodeModule = {
  slug: "ep-03-jonah-and-the-big-fish",
  episode: {
    episodeNumber,
    title: "Jonah and the Big Fish",
    lullabyVariation,
    sleepLullaby: {
      audioPath: sleepLullabyPath,
      title: "Be still, my soul",
      // ACE take so_7f2909f006254bd480ec6cd3 — Be Still, My Soul Finlandia melody.
      // Episode-scoped so shared LULLABY_LYRICS[3] / lullaby-3.mp3 stay for other eps.
      lines: [
        "Be still, my soul: the Lord is on thy side;",
        "Bear patiently the cross of grief or pain;",
        "Leave to thy God to order and provide;",
        "In every change He faithful will remain.",
        "Be still, my soul: thy best, thy heavenly Friend",
        "Through thorny ways leads to a joyful end.",
      ],
      // ffprobe 239.359s. Lead silence 0.733s @ -45dB.
      // Only the last ~0.4s is actually quiet (RMS below -45dB from ~238.96s).
      trackDurationSec: 239.359,
      leadSilenceSec: 0.733,
      tailSilenceSec: 0.4,
    },
    atmosphere: {
      twilight: "episodes/ep-03-jonah-and-the-big-fish/images/atmosphere-twilight.jpg",
      candlelight: "episodes/ep-03-jonah-and-the-big-fish/images/atmosphere-candlelight.jpg",
      sleep: "episodes/ep-03-jonah-and-the-big-fish/images/atmosphere-sleep-window.jpg",
    },
    verse: {
      reference: "Jonah 2:9 (NKJV)",
      text: "But I will sacrifice to You With the voice of thanksgiving; I will pay what I have vowed. Salvation is of the Lord.",
    },
    storyPart1: [
      {
        text: "Long ago, God spoke to a man named Jonah. Go to the great city of Nineveh, God said... and tell them I love them, and I want them to turn back to Me.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/01-god-calls-jonah.jpg",
        durationSec: 28,
      },
      {
        text: "But Jonah felt worried. He did not want to go. So he ran the other way. He found a ship by the sea... and sailed toward a far place called Tarshish, trying to hide.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/02-jonah-runs-ship.jpg",
        durationSec: 28,
      },
      {
        text: "Then the wind grew stronger. The waves rose higher and tapped the ship. The sailors held on... and began to worry. Jonah knew God had sent the wind. He told them the truth... I am running from the Lord.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/03-wind-on-sea.jpg",
        durationSec: 28,
      },
      {
        text: "Jonah said, Put me into the sea... and the water will grow calm for you. So they lowered him into the water. The wind grew quiet around the ship.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/04-into-the-water.jpg",
        durationSec: 26,
      },
      {
        text: "Then God prepared a great fish. The fish swallowed Jonah. Three days. Three nights.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/05-inside-the-fish.jpg",
        durationSec: 28,
      },
    ],
    midStoryCue: {
      bed: "lullaby-2",
      text: "",
      audioPath: "episodes/ep-03-jonah-and-the-big-fish/audio/mid-story-cue.wav",
      imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/atmosphere-candlelight.jpg",
      durationSec: 0,
    },
    storyPart2: [
      {
        text: "From inside the fish, Jonah prayed. Lord, he said... You heard me. You are kind. Salvation belongs to You. And God heard Jonah's quiet prayer.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/06-jonah-prays.jpg",
        durationSec: 26,
      },
      {
        text: "Then God spoke to the fish. The fish brought Jonah to the shore. Jonah stepped onto dry land.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/07-safe-on-shore.jpg",
        durationSec: 28,
      },
      {
        text: "God spoke to Jonah again. Go to Nineveh, God said... and Jonah went. The people listened. And God showed mercy. Rest well, little one.",
        imagePath: "episodes/ep-03-jonah-and-the-big-fish/images/08-mercy-and-rest.jpg",
        durationSec: 32,
      },
    ],
    nl: {
      title: "Jona en de grote vis",
      verse: {
        reference: "Jona 2:9",
        text: "Maar ik zal U offeren met de stem van dankzegging; wat ik heb beloofd, zal ik betalen. Het heil is van de Heer.",
      },
      storyPart1: [
        "Lang geleden sprak God tot een man die Jona heette. Ga naar de grote stad Ninevé, zei God... en zeg hun dat Ik van hen houd, en dat Ik wil dat zij naar Mij terugkeren.",
        "Maar Jona voelde zich ongerust. Hij wilde niet gaan. Dus rende hij de andere kant op. Hij vond een schip bij de zee... en voer naar een verre plaats die Tarsis heette, om zich te verbergen.",
        "Toen werd de wind sterker. De golven werden hoger en tikten tegen het schip. De zeelieden hielden zich vast... en begonnen zich zorgen te maken. Jona wist dat God de wind had gestuurd. Hij vertelde hun de waarheid... Ik ren weg van de Heer.",
        "Jona zei: Leg mij in de zee... en het water zal voor jullie stil worden. Dus lieten ze hem in het water zakken. De wind werd stil rond het schip.",
        "Toen bereidde God een grote vis. De vis slikte Jona in. Drie dagen. Drie nachten.",
      ],
      midStoryCue: "",
      storyPart2: [
        "Vanuit de vis bad Jona. Heer, zei hij... U hebt mij gehoord. U bent goed. Het heil is van U. En God hoorde Jona's stille gebed.",
        "Toen sprak God tot de vis. De vis bracht Jona naar de oever. Jona stapte op droog land.",
        "God sprak opnieuw tot Jona. Ga naar Ninevé, zei God... en Jona ging. De mensen luisterden. En God toonde barmhartigheid. Rust goed, kleintje.",
      ],
    },
  },
};

export default episodeModule;
