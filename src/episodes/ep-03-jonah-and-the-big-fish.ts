import {
  defaultLullabyVariation,
  interludeBedsForSleep,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 03 — Jonah and the Big Fish
 * Quiet Half-Hour (Thirty Minutes to Quiet) — 30-minute Christian bedtime routine.
 * Soft bedtime retelling for ages 3–8 (Kokoro breathing punctuation).
 * YouTube title: Quiet Half-Hour · Jonah and the Big Fish · Christian bedtime for kids
 * Sleep ending (this episode only): ACE "Kingdom Night — Lullaby 3 Main"
 *   → public/episodes/ep-03-jonah-and-the-big-fish/audio/kingdom-night-lullaby-3-main.mp3
 * Shared assets/master/lullaby-3.mp3 stays Be Still, My Soul for ep-01/02 hush beds.
 * Quiet beats use a different bed and a slower pace. They do not announce themselves.
 * Story heart: God’s mercy — second chances, gentle rescue, calm rest.
 */
const episodeNumber = 3;
const lullabyVariation = defaultLullabyVariation(episodeNumber);
/** Non-sleep hymns for quiet beats (keeps tonight's sleep track fresh). */
const [interludeJesus, interludeLight] = interludeBedsForSleep(lullabyVariation);

/**
 * Episode-scoped sleep file timing — remeasure after the ACE mp3 lands.
 * Placeholders keep the plan compiling; overwrite with ffprobe silencedetect values.
 */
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
      title: "Kingdom Night — Lullaby 3 Main",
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
      // ffprobe 239.359s; leading silence ~0.733s @ -45dB; no usable EOF silence.
      trackDurationSec: 239.359,
      leadSilenceSec: 0.733,
      tailSilenceSec: 0.8,
    },
    atmosphere: {
      twilight: "episodes/ep03/images/atmosphere-twilight.jpg",
      candlelight: "episodes/ep03/images/atmosphere-candlelight.jpg",
      sleep: "episodes/ep03/images/atmosphere-sleep.jpg",
    },
    verse: {
      reference: "Jonah 2:9 (NKJV)",
      text: "But I will sacrifice to You With the voice of thanksgiving; I will pay what I have vowed. Salvation is of the Lord.",
    },
    storyPart1: [
      {
        text: "Long ago, God spoke to a man named Jonah. Go to the great city of Nineveh, God said... and tell them I love them, and I want them to turn back to Me. Soft morning light. A quiet call. A big city far away.",
        imagePath: "episodes/ep03/images/01-god-calls-jonah.jpg",
        durationSec: 28,
      },
      {
        text: "But Jonah felt worried. He did not want to go. So he ran the other way. He found a ship by the sea... and sailed toward a far place called Tarshish. The water was wide. The sky was soft. And Jonah tried to hide.",
        imagePath: "episodes/ep03/images/02-jonah-runs-ship.jpg",
        durationSec: 28,
      },
      {
        kind: "interlude",
        bed: interludeJesus,
        text: "The water is wide... Soft and steady. You are warm. God is near.",
        imagePath: "episodes/ep03/images/atmosphere-twilight.jpg",
        durationSec: 22,
      },
      {
        text: "Then the wind grew stronger. The waves rose higher and tapped the ship. The sailors held on... and began to worry. Jonah knew God had sent the wind. He told them the truth... I am running from the Lord.",
        imagePath: "episodes/ep03/images/03-wind-on-sea.jpg",
        durationSec: 28,
      },
      {
        text: "Jonah said, Put me into the sea... and the water will grow calm for you. So they lowered him gently into the water. The wind grew quiet around the ship. And God was still watching over Jonah.",
        imagePath: "episodes/ep03/images/04-into-the-water.jpg",
        durationSec: 26,
      },
      {
        text: "Then God prepared a great fish. Soft and deep, like a quiet cave in the water. The fish swallowed Jonah... and held him safe inside. Three days. Three nights. Jonah was not alone.",
        imagePath: "episodes/ep03/images/05-inside-the-fish.jpg",
        durationSec: 28,
      },
    ],
    midStoryCue: {
      bed: interludeLight,
      text: "Here in this quiet room... the sea is far away. You are held. You are safe. God is near.",
      audioPath: "episodes/ep-03-jonah-and-the-big-fish/audio/mid-story-cue.wav",
      imagePath: "episodes/ep03/images/atmosphere-candlelight.jpg",
      durationSec: 20,
      trimBeforeSec: 40,
    },
    storyPart2: [
      {
        text: "From inside the fish, Jonah prayed. Lord, he said... You heard me. You are kind. Salvation belongs to You. And God heard Jonah's quiet prayer.",
        imagePath: "episodes/ep03/images/06-jonah-prays.jpg",
        durationSec: 26,
      },
      {
        kind: "interlude",
        bed: interludeJesus,
        trimBeforeSec: 80,
        text: "Still and deep... Quiet all around. Rest here. You are warm. God is near.",
        imagePath: "episodes/ep03/images/atmosphere-candlelight.jpg",
        durationSec: 22,
      },
      {
        text: "Then God spoke to the fish. Softly, gently... the fish brought Jonah to the shore. Jonah stepped onto warm sand. Dry land. Fresh air. A brand-new chance.",
        imagePath: "episodes/ep03/images/07-safe-on-shore.jpg",
        durationSec: 28,
      },
      {
        text: "God spoke to Jonah again. Go to Nineveh, God said... and Jonah went. The people listened. And God showed mercy... soft, wide, and wonderful. That same merciful God watches over you tonight. Rest, little one. You are safe. The Lord is near.",
        imagePath: "episodes/ep03/images/08-mercy-and-rest.jpg",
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
        "Lang geleden sprak God tot een man die Jona heette. Ga naar de grote stad Ninevé, zei God... en zeg hun dat Ik van hen houd, en dat Ik wil dat zij naar Mij terugkeren. Zacht ochtendlicht. Een stille roep. Een grote stad ver weg.",
        "Maar Jona voelde zich ongerust. Hij wilde niet gaan. Dus rende hij de andere kant op. Hij vond een schip bij de zee... en voer naar een verre plaats die Tarsis heette. Het water was wijd. De hemel was zacht. En Jona probeerde zich te verbergen.",
        "Het water is wijd... Stil en rustig. Jij bent warm. God is dichtbij.",
        "Toen werd de wind sterker. De golven werden hoger en tikten tegen het schip. De zeelieden hielden zich vast... en begonnen zich zorgen te maken. Jona wist dat God de wind had gestuurd. Hij vertelde hun de waarheid... Ik ren weg van de Heer.",
        "Jona zei: Leg mij in de zee... en het water zal voor jullie stil worden. Dus lieten ze hem zachtjes in het water zakken. De wind werd stil rond het schip. En God bleef over Jona waken.",
        "Toen bereidde God een grote vis. Zacht en diep, als een stille grot in het water. De vis slikte Jona in... en hield hem veilig binnenin. Drie dagen. Drie nachten. Jona was niet alleen.",
      ],
      midStoryCue:
        "Hier in deze stille kamer... is de zee ver weg. Jij wordt vastgehouden. Jij bent veilig. God is dichtbij.",
      storyPart2: [
        "Vanuit de vis bad Jona. Heer, zei hij... U hebt mij gehoord. U bent goed. Het heil is van U. En God hoorde Jona's stille gebed.",
        "Stil en diep... Rust overal. Rust hier. Jij bent warm. God is dichtbij.",
        "Toen sprak God tot de vis. Zachtjes, voorzichtig... bracht de vis Jona naar de oever. Jona stapte op warm zand. Droog land. Frisse lucht. Een heel nieuwe kans.",
        "God sprak opnieuw tot Jona. Ga naar Ninevé, zei God... en Jona ging. De mensen luisterden. En God toonde barmhartigheid... zacht, wijd, en wonderlijk. Diezelfde barmhartige God waakt vannacht over jou. Rust, kleintje. Jij bent veilig. De Heer is dichtbij.",
      ],
    },
  },
};

export default episodeModule;
