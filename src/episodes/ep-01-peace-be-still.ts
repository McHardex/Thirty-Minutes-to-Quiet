import type { EpisodeModule } from "../types/episode";

/**
 * Episode 01 — Peace, Be Still
 * Soft bedtime retelling for ages 3–8 (Kokoro breathing punctuation).
 * Asset paths remain under public/episodes/ep01/…
 */
const episodeModule: EpisodeModule = {
  slug: "ep-01-peace-be-still",
  episode: {
    episodeNumber: 1,
    title: "Peace, Be Still",
    lullabyVariation: 1,
    verse: {
      reference: "Mark 4:39 (NKJV)",
      text: 'Then He arose and rebuked the wind, and said to the sea, "Peace, be still!" And the wind ceased and there was a great calm.',
    },
    storyPart1: [
      {
        text: "As evening settled soft and gold over the quiet water... Jesus whispered to His friends, Let us sail to the other side.",
        imagePath: "episodes/ep01/images/01-evening-departure.png",
        durationSec: 14,
      },
      {
        text: "They stepped into the little boat, just as they were. Other tiny boats drifted nearby... like lanterns on a calm lake.",
        imagePath: "episodes/ep01/images/02-boats-on-water.png",
        durationSec: 14,
      },
      {
        text: "A cool night breeze brushed the sails. Waves patted the wood, gentle as a heartbeat... splash, splash, soft.",
        imagePath: "episodes/ep01/images/03-storm-rising.png",
        durationSec: 14,
      },
      {
        text: "Jesus rested in the back of the boat, asleep on a pillow... peaceful under the starry sky, while His friends watched the water shimmer.",
        imagePath: "episodes/ep01/images/04-jesus-asleep.png",
        durationSec: 14,
      },
    ],
    midStoryCue: {
      text: "Take a slow, cozy breath... snuggle deeper under your blanket. God is near. The story is growing quiet... and safe.",
      audioPath: "episodes/ep-01-peace-be-still/audio/mid-story-cue.wav",
      imagePath: "episodes/ep01/images/05-disciples-afraid.png",
      durationSec: 16,
    },
    storyPart2: [
      {
        text: "His friends leaned close, soft voices. Teacher... we feel small. Will You stay with us?",
        imagePath: "episodes/ep01/images/06-disciples-wake-jesus.png",
        durationSec: 12,
      },
      {
        text: 'Jesus stood, kind and calm, and said to the water, "Peace, be still." And the lake grew quiet... a great, gentle calm.',
        imagePath: "episodes/ep01/images/07-peace-be-still.png",
        durationSec: 16,
      },
      {
        text: "Why worry, little hearts? He is with you. His love is stronger than the wind... and softer than sleep.",
        imagePath: "episodes/ep01/images/08-why-fearful.png",
        durationSec: 12,
      },
      {
        text: "They looked at one another in wonder... Who is this, that even the wind and the sea listen to Him? Rest now. You are safe.",
        imagePath: "episodes/ep01/images/09-awe-and-wonder.png",
        durationSec: 14,
      },
    ],
    nl: {
      title: "Vrede, wees stil",
      verse: {
        reference: "Marcus 4:39",
        text: 'Toen stond Hij op en bestrafte de wind, en zei tegen de zee: "Vrede, wees stil!" En de wind ging liggen, en er kwam een grote stilte.',
      },
      storyPart1: [
        "Toen de avond zacht en goud over het stille water kwam... fluisterde Jezus tegen Zijn vrienden: Laten we naar de overkant varen.",
        "Ze stapten in het kleine bootje, precies zoals ze waren. Andere piepkleine bootjes dreven mee... als lantaarns op een kalm meer.",
        "Een koele avondbries aaide de zeilen. Golven klopten zacht tegen het hout... plons, plons, zacht.",
        "Jezus rustte achterin de boot, slapend op een kussen... vredig onder de sterrenhemel, terwijl Zijn vrienden naar het glinsterende water keken.",
      ],
      midStoryCue:
        "Neem een langzame, warme ademhaling... kruip dieper onder je dekentje. God is dichtbij. Het verhaal wordt stil... en veilig.",
      storyPart2: [
        "Zijn vrienden leunden dichterbij, met zachte stemmen. Meester... we voelen ons klein. Blijft U bij ons?",
        'Jezus stond op, vriendelijk en kalm, en zei tegen het water: "Vrede, wees stil." En het meer werd stil... een grote, zachte rust.',
        "Waarom tobben, kleine hartjes? Hij is bij jou. Zijn liefde is sterker dan de wind... en zachter dan slaap.",
        "Ze keken elkaar vol verwondering aan... Wie is Deze, dat zelfs de wind en de zee naar Hem luisteren? Rust nu. Jij bent veilig.",
      ],
    },
  },
};

export default episodeModule;
