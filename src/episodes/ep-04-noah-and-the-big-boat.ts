import {
  GOD_VOICE,
  defaultLullabyVariation,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 04 — Noah and the Big Boat
 * Quiet Half-Hour (Thirty Minutes to Quiet) — 30-minute Christian bedtime routine.
 * Longer, more detailed Genesis retelling (exception to shorter episode stories).
 * Multi-reader: narrator (af_heart) + God lines (am_fenrir, bold masculine).
 * YouTube title: Noah's Ark | Christian Bedtime Stories for Kids — 30-Minute Bedtime Prayer & Lullaby
 * alsoSearchedAs: Noah's Ark (description only; title stays the child name)
 * Sleep hymn: Jesus Loves Me (lullabyVariation 1).
 * No asides. Silent mid cue. One goodnight at the very end only.
 * Soft drama for ages 3–8 — wonder and safety, not flood terror.
 * Arc still lands in rest before prayer and the night song.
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
      twilight: "episodes/ep-04-noah-and-the-big-boat/images/atmosphere-twilight.jpg",
      candlelight: "episodes/ep-04-noah-and-the-big-boat/images/atmosphere-candlelight.jpg",
      sleep: "episodes/ep-04-noah-and-the-big-boat/images/atmosphere-sleep.jpg",
    },
    verse: {
      reference: "Genesis 9:13 (NKJV)",
      text: "I set My rainbow in the cloud, and it shall be for the sign of the covenant between Me and the earth.",
    },
    storyPart1: [
      {
        text: "Long ago, there lived a kind man named Noah. Noah walked with God. He listened. He trusted. And God knew Noah's heart.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/01-god-calls-noah.jpg",
        durationSec: 28,
      },
      {
        text: "One day, God spoke to Noah.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/01-god-calls-noah.jpg",
        durationSec: 12,
      },
      {
        voice: GOD_VOICE,
        text: "Noah... the earth is full of trouble. But I will keep you. Make a very big boat of wood. Make rooms inside it. Cover it well, inside and out.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/01-god-calls-noah.jpg",
        durationSec: 36,
      },
      {
        voice: GOD_VOICE,
        text: "You will go into the boat... you, your wife, your sons, and their wives. Bring animals with you, two by two... of the birds, of the animals that walk, of every kind. And take food for all of you.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/01-god-calls-noah.jpg",
        durationSec: 40,
      },
      {
        text: "Noah listened to every word. He did not run. He did not hide. He began to build.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/02-noah-builds.jpg",
        durationSec: 22,
      },
      {
        text: "He cut long beams of wood. He hammered. He measured. Day after day, and night after night, the boat rose from the ground... taller, longer, stronger. A big wooden home, waiting for the rain.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/02-noah-builds.jpg",
        durationSec: 36,
      },
      {
        text: "Inside, Noah made rooms. He made a window high up. He made a wide door in the side. At last the big boat was ready.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/02-noah-builds.jpg",
        durationSec: 28,
      },
      {
        text: "Then the animals came. Soft feet on the path. Elephants walking slowly. Giraffes with quiet steps. Lions side by side, gentle and calm. Sheep. Deer. Rabbits. Birds with soft wings. Two by two... they walked up to the big boat, and stepped inside.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/03-animals-board.jpg",
        durationSec: 42,
      },
      {
        text: "Noah and his family went in too. They carried food. They settled in the rooms. And God shut the door... soft, and sure, and safe.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/04-door-shut.jpg",
        durationSec: 28,
      },
      {
        text: "Then the rain began. First soft drops on the wood... tip, tip, tip. Then more rain. Then the streams rose. The water lifted the big boat from the ground. Slow. Steady. The boat floated on the wide water, while Noah's family and all the animals rested inside.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/05-boat-floats.jpg",
        durationSec: 42,
      },
    ],
    midStoryCue: {
      bed: "lullaby-2",
      text: "",
      audioPath: "episodes/ep-04-noah-and-the-big-boat/audio/mid-story-cue.wav",
      imagePath: "episodes/ep-04-noah-and-the-big-boat/images/atmosphere-candlelight.jpg",
      durationSec: 0,
    },
    storyPart2: [
      {
        text: "For many days the boat floated. Outside, the water was deep and wide. Inside, it was quiet. Noah cared for the animals. His family stayed close. God had not forgotten them.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/09-waiting-on-water.jpg",
        durationSec: 34,
      },
      {
        text: "At last God sent a wind over the earth. The rain grew quiet. The water began to go down... little by little... day by day.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/10-waters-go-down.jpg",
        durationSec: 28,
      },
      {
        text: "Noah opened the window. He sent out a raven. It flew here and there. Then Noah sent out a dove. The dove found no place to rest, and came back to him.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/06-dove-leaf.jpg",
        durationSec: 32,
      },
      {
        text: "Noah waited seven more days. He sent the dove again. This time the dove came back with a soft green leaf in its beak... a little sign that dry land was near. Noah waited once more. He sent the dove again... and this time the dove did not return.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/06-dove-leaf.jpg",
        durationSec: 40,
      },
      {
        text: "Then God spoke to Noah again.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/07-rainbow-land.jpg",
        durationSec: 12,
      },
      {
        voice: GOD_VOICE,
        text: "Come out of the boat, Noah... you, and your family, and every living thing with you. Go out onto the dry ground.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/07-rainbow-land.jpg",
        durationSec: 28,
      },
      {
        text: "So Noah opened the door. Fresh air poured in. The animals stepped out onto dry land. Soft light shone on the hills. And a rainbow stretched across the sky.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/07-rainbow-land.jpg",
        durationSec: 34,
      },
      {
        voice: GOD_VOICE,
        text: "I set My rainbow in the cloud. It is My promise... for you, and for every living thing. I will remember.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/11-rainbow-promise.jpg",
        durationSec: 28,
      },
      {
        text: "God kept His promise. He kept Noah safe. He kept the animals safe. Rest well, little one.",
        imagePath: "episodes/ep-04-noah-and-the-big-boat/images/08-promise-rest.jpg",
        durationSec: 28,
      },
    ],
    nl: {
      title: "Noach en de grote boot",
      verse: {
        reference: "Genesis 9:13",
        text: "Ik zet Mijn regenboog in de wolk, en die zal tot een teken zijn van het verbond tussen Mij en de aarde.",
      },
      storyPart1: [
        "Lang geleden woonde er een vriendelijke man die Noach heette. Noach wandelde met God. Hij luisterde. Hij vertrouwde. En God kende Noachs hart.",
        "Op een dag sprak God tot Noach.",
        "Noach... de aarde is vol moeite. Maar Ik zal jou bewaren. Maak een heel grote boot van hout. Maak kamers erin. Bekleed hem goed, van binnen en van buiten.",
        "Jij zult de boot ingaan... jij, je vrouw, je zonen, en hun vrouwen. Neem dieren mee, twee aan twee... van de vogels, van de dieren die lopen, van elke soort. En neem voedsel mee voor jullie allemaal.",
        "Noach luisterde naar elk woord. Hij rende niet. Hij verborg zich niet. Hij begon te bouwen.",
        "Hij zaagde lange balken van hout. Hij hamerde. Hij mat. Dag na dag, en nacht na nacht, rees de boot van de grond... hoger, langer, sterker. Een groot huis van hout, wachtend op de regen.",
        "Binnen maakte Noach kamers. Hij maakte een raam hoog boven. Hij maakte een brede deur in de zijkant. Eindelijk was de grote boot klaar.",
        "Toen kwamen de dieren. Zachte poten op het pad. Olifanten die langzaam liepen. Giraffen met stille stappen. Leeuwen naast elkaar, zacht en rustig. Schapen. Herten. Konijnen. Vogels met zachte vleugels. Twee aan twee... liepen zij naar de grote boot, en stapten naar binnen.",
        "Noach en zijn gezin gingen ook naar binnen. Zij droegen voedsel. Zij gingen in de kamers. En God deed de deur dicht... zacht, en zeker, en veilig.",
        "Toen begon de regen. Eerst zachte druppels op het hout... tik, tik, tik. Toen meer regen. Toen stegen de stromen. Het water tilde de grote boot van de grond. Langzaam. Rustig. De boot dreef op het wijde water, terwijl Noachs gezin en alle dieren binnen rustten.",
      ],
      midStoryCue: "",
      storyPart2: [
        "Vele dagen dreef de boot. Buiten was het water diep en wijd. Binnen was het stil. Noach zorgde voor de dieren. Zijn gezin bleef dicht bij elkaar. God had hen niet vergeten.",
        "Eindelijk stuurde God een wind over de aarde. De regen werd stil. Het water begon te zakken... beetje bij beetje... dag na dag.",
        "Noach opende het raam. Hij stuurde een raaf uit. Die vloog heen en weer. Toen stuurde Noach een duif uit. De duif vond geen plek om te rusten, en kwam bij hem terug.",
        "Noach wachtte nog zeven dagen. Hij stuurde de duif opnieuw. Deze keer kwam de duif terug met een zacht groen blaadje in haar bek... een klein teken dat droog land dichtbij was. Noach wachtte nog eens. Hij stuurde de duif opnieuw... en deze keer kwam de duif niet terug.",
        "Toen sprak God opnieuw tot Noach.",
        "Kom uit de boot, Noach... jij, en je gezin, en al wat leeft bij jou. Ga uit op het droge land.",
        "Dus opende Noach de deur. Frisse lucht stroomde binnen. De dieren stapten op droog land. Zacht licht scheen op de heuvels. En een regenboog strekte zich over de hemel.",
        "Ik zet Mijn regenboog in de wolk. Het is Mijn belofte... voor jou, en voor al wat leeft. Ik zal gedenken.",
        "God hield Zijn belofte. Hij hield Noach veilig. Hij hield de dieren veilig. Rust goed, kleintje.",
      ],
    },
  },
};

export default episodeModule;
