import {
  defaultLullabyVariation,
  interludeBedsForSleep,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 01 — Peace, Be Still
 * Soft bedtime retelling for ages 3–8 (Kokoro breathing punctuation).
 * Story stills stay on the photographic 01–09 plates.
 * Quiet beats use a different bed and a slower pace. They do not announce themselves.
 * Asset paths remain under public/episodes/ep01/…
 */
const episodeNumber = 1;
const lullabyVariation = defaultLullabyVariation(episodeNumber);
/** Non-sleep hymns for quiet beats (keeps Jesus Loves Me fresh for the ending). */
const [interludeLight, interludeSoul] = interludeBedsForSleep(lullabyVariation);

const episodeModule: EpisodeModule = {
  slug: "ep-01-peace-be-still",
  episode: {
    episodeNumber,
    title: "Peace, Be Still",
    lullabyVariation,
    atmosphere: {
      twilight: "episodes/ep01/images/atmosphere-twilight.jpg",
      candlelight: "episodes/ep01/images/atmosphere-candlelight.jpg",
      sleep: "episodes/ep01/images/atmosphere-sleep.jpg",
    },
    verse: {
      reference: "Mark 4:39 (NKJV)",
      text: 'Then He arose and rebuked the wind, and said to the sea, "Peace, be still!" And the wind ceased and there was a great calm.',
    },
    storyPart1: [
      {
        text: "Little one, come sit close. The day was ending, and the lake wore a soft gold blanket. Jesus looked at His friends, the ones who had walked with Him all day, and He smiled. Let us go over to the other side, He said. No rush. Just a wooden boat, an evening breeze, and a journey they would take together.",
        imagePath: "episodes/ep01/images/01-evening-departure.jpg",
        durationSec: 28,
      },
      {
        text: "They left the busy shore and stepped into the little boat, just as they were... no extra coats, no big bags, just themselves. Other tiny boats came along, bobbing beside them like floating lanterns. The wood said tap, tap, tap, as the water patted the sides. Off they went, toward the other side.",
        imagePath: "episodes/ep01/images/02-boats-on-water.jpg",
        durationSec: 28,
      },
      {
        kind: "interlude",
        bed: interludeSoul,
        text: "Snuggle deeper, little one. Take one slow breath with me... in, and out. The little boat rests on soft water. You are warm. You are held.",
        imagePath: "episodes/ep01/images/atmosphere-twilight.jpg",
        durationSec: 20,
      },
      {
        text: "Then the wind changed its song. Whoosh... it pushed at the sail, and the little waves grew taller. Splash... splash... water tipped over the edge and wet their feet. The friends held on. Rock, rock. A great wind was on the lake, and the boat grew heavy with water.",
        imagePath: "episodes/ep01/images/03-storm-rising.jpg",
        durationSec: 30,
      },
      {
        text: "And where was Jesus? In the back of the boat, asleep on a pillow. The wind was loud, the boat was rocking... and He rested, peaceful as a bedtime hush. His friends watched with wide eyes. How can He sleep, they wondered, when the water is coming in?",
        imagePath: "episodes/ep01/images/04-jesus-asleep.jpg",
        durationSec: 26,
      },
      {
        text: "Their hearts felt wobbly. They reached for Jesus and woke Him, voices soft and shaky. Teacher, they said... do You not care that we are going under? The waves are in the boat. Lord, help us. Please be with us now.",
        imagePath: "episodes/ep01/images/06-disciples-wake-jesus.jpg",
        durationSec: 28,
      },
    ],
    midStoryCue: {
      bed: interludeLight,
      text: "You can close your eyes. Breathe in... and breathe out. The wind is far from this room. You are in your own bed, held and warm. Jesus is near.",
      audioPath: "episodes/ep-01-peace-be-still/audio/mid-story-cue.wav",
      imagePath: "episodes/ep01/images/05-disciples-afraid.jpg",
      durationSec: 22,
    },
    storyPart2: [
      {
        text: "Jesus stood up in the boat, kind and steady. He looked at the loud wind. He looked at the wild sea. Then He said, Peace, be still. And the wind ceased. It obeyed Him. The waves sat down, one by one, until there was a great calm... smooth as a blanket pulled up to your chin.",
        imagePath: "episodes/ep01/images/07-peace-be-still.jpg",
        durationSec: 32,
      },
      {
        kind: "interlude",
        bed: interludeSoul,
        trimBeforeSec: 80,
        text: "Listen. No more whoosh. No more splash. Only still water, and a quiet room. Let the calm sink in... slow and soft. You are safe here.",
        imagePath: "episodes/ep01/images/atmosphere-sleep.jpg",
        durationSec: 20,
      },
      {
        text: "Jesus turned to His friends. His voice was warm, not angry. Why are you so fearful? He asked. How is it that you have no faith? I was here in the boat the whole time. You do not have to carry the wind alone. I am with you.",
        imagePath: "episodes/ep01/images/08-why-fearful.jpg",
        durationSec: 26,
      },
      {
        text: "The friends looked at Jesus, then at the quiet lake, then at each other. Who is this, they whispered, that even the wind and the sea obey Him? Wonder filled them like a soft light. The great calm stayed on the water. And now, little one, that same peace can stay with you. Rest. You are safe.",
        imagePath: "episodes/ep01/images/09-awe-and-wonder.jpg",
        durationSec: 30,
      },
    ],
    nl: {
      title: "Vrede, wees stil",
      verse: {
        reference: "Marcus 4:39",
        text: 'Toen stond Hij op en bestrafte de wind, en zei tegen de zee: "Vrede, wees stil!" En de wind ging liggen, en er kwam een grote stilte.',
      },
      storyPart1: [
        "Kleintje, kom maar dichtbij. De dag liep ten einde, en het meer droeg een zachte gouden deken. Jezus keek naar Zijn vrienden, die de hele dag met Hem hadden gelopen, en Hij glimlachte. Laten we naar de overkant gaan, zei Hij. Geen haast. Alleen een houten boot, een avondbries, en een reis die ze samen zouden maken.",
        "Ze verlieten de drukke oever en stapten in het kleine bootje, precies zoals ze waren... geen extra jassen, geen grote tassen, alleen zichzelf. Andere piepkleine bootjes kwamen mee, deinend ernaast als drijvende lantaarns. Het hout zei tik, tik, tik, terwijl het water tegen de zijkanten klopte. Daar gingen ze, naar de overkant.",
        "Kruip dieper weg, kleintje. Haal één langzame adem met mij... in, en uit. Het kleine bootje rust op zacht water. Jij bent warm. Jij wordt vastgehouden.",
        "Toen veranderde de wind van lied. Woesh... hij duwde tegen het zeil, en de kleine golven werden wat hoger. Plons... plons... water tipte over de rand en maakte hun voeten nat. De vrienden hielden zich vast. Schommel, schommel. Er stond een grote wind op het meer, en de boot werd zwaar van het water.",
        "En waar was Jezus? Achter in de boot, in slaap op een kussen. De wind was luid, de boot schommelde... en Hij rustte, vredig als een fluistering voor het slapengaan. Zijn vrienden keken met grote ogen. Hoe kan Hij slapen, vroegen ze zich af, terwijl het water naar binnen komt?",
        "Hun hartjes voelden wiebelig. Ze reikten naar Jezus en wekten Hem, met stemmen die zacht en trillerig waren. Meester, zeiden ze... geeft U er niet om dat we ondergaan? De golven staan in de boot. Heer, help ons. Wees nu alstublieft bij ons.",
      ],
      midStoryCue:
        "Je mag je ogen dichtdoen. Adem in... en adem uit. De wind is ver van deze kamer. Je ligt in je eigen bed, vastgehouden en warm. Jezus is dichtbij.",
      storyPart2: [
        "Jezus stond op in de boot, vriendelijk en vast. Hij keek naar de luide wind. Hij keek naar de wilde zee. Toen zei Hij: Vrede, wees stil. En de wind ging liggen. Hij gehoorzaamde Hem. De golven gingen zitten, een voor een, tot er een grote stilte kwam... glad als een deken tot aan je kin.",
        "Luister. Geen woesh meer. Geen plons meer. Alleen stil water, en een stille kamer. Laat de rust langzaam en zacht zakken... Jij bent hier veilig.",
        "Jezus keerde Zich naar Zijn vrienden. Zijn stem was warm, niet boos. Waarom zijn jullie zo bang? vroeg Hij. Hoe komt het dat jullie geen geloof hebben? Ik was de hele tijd hier in de boot. Je hoeft de wind niet alleen te dragen. Ik ben bij je.",
        "De vrienden keken naar Jezus, toen naar het stille meer, en toen naar elkaar. Wie is Deze, fluisterden ze, dat zelfs de wind en de zee Hem gehoorzamen? Verwondering vulde hen als een zacht licht. De grote stilte bleef op het water. En nu, kleintje, mag diezelfde vrede bij jou blijven. Rust. Jij bent veilig.",
      ],
    },
  },
};

export default episodeModule;
