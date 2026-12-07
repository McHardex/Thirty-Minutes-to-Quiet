import {
  defaultLullabyVariation,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 04 — Noah and the Big Boat
 * Quiet Half-Hour (Thirty Minutes to Quiet) — 30-minute Christian bedtime routine.
 * Soft bedtime retelling for ages 3–8 (Kokoro breathing punctuation).
 * YouTube title: Noah and the Big Boat · Christian bedtime for kids
 * alsoSearchedAs: Noah's Ark (description only; title stays the child name)
 * Sleep hymn: Jesus Loves Me (lullabyVariation 1).
 * No asides in the story. Silent mid cue. One goodnight at the end.
 * Story heart: God keeps His family and the animals safe in the big boat.
 */
const episodeNumber = 4;
const lullabyVariation = defaultLullabyVariation(episodeNumber);

const episodeModule: EpisodeModule = {
  slug: "ep-04-noah-and-the-big-boat",
  episode: {
    episodeNumber,
    title: "Noah and the Big Boat",
    alsoSearchedAs: "Noah's Ark",
    lullabyVariation,
    atmosphere: {
      twilight: "episodes/ep04/images/atmosphere-twilight.jpg",
      candlelight: "episodes/ep04/images/atmosphere-candlelight.jpg",
      sleep: "episodes/ep04/images/atmosphere-sleep.jpg",
    },
    verse: {
      reference: "Genesis 9:13 (NKJV)",
      text: "I set My rainbow in the cloud, and it shall be for the sign of the covenant between Me and the earth.",
    },
    storyPart1: [
      {
        text: "Long ago, God spoke to a kind man named Noah. Make a very big boat, God said... I will keep you safe. I will keep your family safe. And I will keep the animals safe too.",
        imagePath: "episodes/ep04/images/01-god-calls-noah.jpg",
        durationSec: 28,
      },
      {
        text: "So Noah began to build. He cut wood. He hammered. Day after day, the boat grew taller and longer... a big wooden home, ready for the rain.",
        imagePath: "episodes/ep04/images/02-noah-builds.jpg",
        durationSec: 28,
      },
      {
        text: "Then the animals came. Soft feet on the path. Elephants. Giraffes. Lions walking gently. Birds with quiet wings. Two by two... they stepped into the big boat.",
        imagePath: "episodes/ep04/images/03-animals-board.jpg",
        durationSec: 28,
      },
      {
        text: "Noah and his family went inside. God shut the door. Soft and sure. Everyone was held. Everyone was safe.",
        imagePath: "episodes/ep04/images/04-door-shut.jpg",
        durationSec: 26,
      },
      {
        text: "Then the rain began. Soft drops at first... then more. The water rose around the boat. And the big boat floated, slow and steady, on the wide water.",
        imagePath: "episodes/ep04/images/05-boat-floats.jpg",
        durationSec: 28,
      },
    ],
    midStoryCue: {
      bed: "lullaby-2",
      text: "",
      audioPath: "episodes/ep-04-noah-and-the-big-boat/audio/mid-story-cue.wav",
      imagePath: "episodes/ep04/images/atmosphere-candlelight.jpg",
      durationSec: 0,
    },
    storyPart2: [
      {
        text: "At last the rain grew quiet. Noah opened a window. He sent out a dove. The dove came back with a soft green leaf... a little sign that dry land was near.",
        imagePath: "episodes/ep04/images/06-dove-leaf.jpg",
        durationSec: 28,
      },
      {
        text: "Then the boat rested on dry ground. The door opened. The animals stepped out into fresh air. Soft light shone. And a rainbow stretched across the sky.",
        imagePath: "episodes/ep04/images/07-rainbow-land.jpg",
        durationSec: 28,
      },
      {
        text: "God kept His promise. He kept Noah safe. He kept the animals safe. That same God watches over you tonight. Rest well, little one.",
        imagePath: "episodes/ep04/images/08-promise-rest.jpg",
        durationSec: 30,
      },
    ],
    nl: {
      title: "Noach en de grote boot",
      verse: {
        reference: "Genesis 9:13",
        text: "Ik zet Mijn regenboog in de wolk, en die zal tot een teken zijn van het verbond tussen Mij en de aarde.",
      },
      storyPart1: [
        "Lang geleden sprak God tot een vriendelijke man die Noach heette. Maak een heel grote boot, zei God... Ik zal je veilig houden. Ik zal je gezin veilig houden. En Ik zal de dieren ook veilig houden.",
        "Dus begon Noach te bouwen. Hij zaagde hout. Hij hamerde. Dag na dag werd de boot hoger en langer... een groot huis van hout, klaar voor de regen.",
        "Toen kwamen de dieren. Zachte poten op het pad. Olifanten. Giraffen. Leeuwen die rustig liepen. Vogels met stille vleugels. Twee aan twee... stapten zij de grote boot in.",
        "Noach en zijn gezin gingen naar binnen. God deed de deur dicht. Zacht en zeker. Iedereen was veilig. Iedereen was geborgen.",
        "Toen begon de regen. Eerst zachte druppels... toen meer. Het water steeg rond de boot. En de grote boot dreef, langzaam en rustig, op het wijde water.",
      ],
      midStoryCue: "",
      storyPart2: [
        "Eindelijk werd de regen stil. Noach opende een raam. Hij stuurde een duif uit. De duif kwam terug met een zacht groen blaadje... een klein teken dat droog land dichtbij was.",
        "Toen kwam de boot op droog land. De deur ging open. De dieren stapten de frisse lucht in. Zacht licht scheen. En een regenboog strekte zich over de hemel.",
        "God hield Zijn belofte. Hij hield Noach veilig. Hij hield de dieren veilig. Diezelfde God waakt vannacht over jou. Rust goed, kleintje.",
      ],
    },
  },
};

export default episodeModule;
