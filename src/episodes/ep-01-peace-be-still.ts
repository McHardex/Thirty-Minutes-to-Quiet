import {
  defaultLullabyVariation,
  interludeBedsForSleep,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 01 — Peace, Be Still
 * Quiet Half-Hour (Thirty Minutes to Quiet) — 30-minute Christian bedtime routine.
 * Soft bedtime retelling for ages 3–8 (Kokoro breathing punctuation).
 * YouTube title: Peace, Be Still | 30-Minute Christian Bedtime Routine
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
    /**
     * Story Short: “Peace, be still” → great calm (not storm peak / not wonder only).
     * Starts a few seconds into the resolve beat so the open is the calm Jesus
     * plate (not the midStory crossfade). ~40s of story before CTA.
     */
    shorts: {
      startSec: 196,
      endSec: 236,
    },
    storyPart1: [
      {
        text: "It was evening by the water. Jesus had been with the people all day. Now He said to His friends... Let us go over to the other side. So they got ready to cross the lake in a boat.",
        imagePath: "episodes/ep01/images/01-evening-departure.jpg",
        durationSec: 28,
      },
      {
        text: "They left the crowd behind and took Jesus into the boat, just as He was. Other little boats came along with them. Off they went across the water... toward the other side.",
        imagePath: "episodes/ep01/images/02-boats-on-water.jpg",
        durationSec: 26,
      },
      {
        kind: "interlude",
        bed: interludeSoul,
        text: "The boat moves gently on the water... Soft and steady. You are warm. Jesus is near.",
        imagePath: "episodes/ep01/images/atmosphere-twilight.jpg",
        durationSec: 18,
      },
      {
        text: "Then a strong wind rose up. The waves grew bigger and beat against the boat. Water came in over the sides. The boat was filling... and His friends began to worry.",
        imagePath: "episodes/ep01/images/03-storm-rising.jpg",
        durationSec: 28,
      },
      {
        text: "But Jesus was in the back of the boat... asleep on a pillow. The wind blew. The boat rocked. And still He slept. His friends looked at Him and wondered... How can He sleep through this?",
        imagePath: "episodes/ep01/images/04-jesus-asleep.jpg",
        durationSec: 28,
      },
      {
        text: "So they woke Him. Teacher, they said... do You not care that we are going under? The water is coming in. We need You.",
        imagePath: "episodes/ep01/images/06-disciples-wake-jesus.jpg",
        durationSec: 22,
      },
    ],
    midStoryCue: {
      bed: interludeLight,
      text: "Here in this quiet room... the wind is far away. You are held. You are safe. Jesus is with you.",
      audioPath: "episodes/ep-01-peace-be-still/audio/mid-story-cue.wav",
      imagePath: "episodes/ep01/images/05-disciples-afraid.jpg",
      durationSec: 18,
    },
    storyPart2: [
      {
        text: "Then Jesus stood up. He spoke to the wind. He said to the sea... Peace, be still. And the wind stopped. The water grew quiet. There was a great calm.",
        imagePath: "episodes/ep01/images/07-peace-be-still.jpg",
        durationSec: 28,
      },
      {
        kind: "interlude",
        bed: interludeSoul,
        trimBeforeSec: 80,
        text: "Still water now... Quiet all around. Rest here. You are safe.",
        imagePath: "episodes/ep01/images/atmosphere-sleep.jpg",
        durationSec: 16,
      },
      {
        text: "Jesus turned to His friends. Why are you so fearful? He asked. How is it that you have no faith? He had been with them in the boat the whole time.",
        imagePath: "episodes/ep01/images/08-why-fearful.jpg",
        durationSec: 26,
      },
      {
        text: "His friends were filled with wonder. Who is this, they said to one another... that even the wind and the sea obey Him? The lake stayed calm. And that same peace can stay with you tonight. Rest, little one. You are safe.",
        imagePath: "episodes/ep01/images/09-awe-and-wonder.jpg",
        durationSec: 32,
      },
    ],
    nl: {
      title: "Vrede, wees stil",
      verse: {
        reference: "Marcus 4:39",
        text: 'Toen stond Hij op en bestrafte de wind, en zei tegen de zee: "Vrede, wees stil!" En de wind ging liggen, en er kwam een grote stilte.',
      },
      storyPart1: [
        "Het was avond bij het water. Jezus was de hele dag bij de mensen geweest. Nu zei Hij tegen Zijn vrienden... Laten we naar de overkant gaan. Dus maakten ze zich klaar om het meer over te steken in een boot.",
        "Ze lieten de menigte achter en namen Jezus mee in de boot, precies zoals Hij was. Andere kleine bootjes gingen mee. Daar gingen ze over het water... naar de overkant.",
        "De boot beweegt zacht over het water... Stil en rustig. Jij bent warm. Jezus is dichtbij.",
        "Toen stak er een harde wind op. De golven werden groter en sloegen tegen de boot. Water kwam over de zijkanten naar binnen. De boot liep vol... en Zijn vrienden begonnen zich zorgen te maken.",
        "Maar Jezus was achter in de boot... in slaap op een kussen. De wind waaide. De boot schommelde. En toch sliep Hij. Zijn vrienden keken naar Hem en vroegen zich af... Hoe kan Hij hierdoorheen slapen?",
        "Dus wekten ze Hem. Meester, zeiden ze... geeft U er niet om dat we ondergaan? Het water komt naar binnen. We hebben U nodig.",
      ],
      midStoryCue:
        "Hier in deze stille kamer... is de wind ver weg. Jij wordt vastgehouden. Jij bent veilig. Jezus is bij jou.",
      storyPart2: [
        "Toen stond Jezus op. Hij sprak tot de wind. Hij zei tegen de zee... Vrede, wees stil. En de wind ging liggen. Het water werd stil. Er kwam een grote stilte.",
        "Stil water nu... Rust overal. Rust hier. Jij bent veilig.",
        "Jezus keerde Zich naar Zijn vrienden. Waarom zijn jullie zo bang? vroeg Hij. Hoe komt het dat jullie geen geloof hebben? Hij was de hele tijd bij hen in de boot geweest.",
        "Zijn vrienden waren vol verwondering. Wie is Deze, zeiden ze tegen elkaar... dat zelfs de wind en de zee Hem gehoorzamen? Het meer bleef stil. En diezelfde vrede mag vannacht bij jou blijven. Rust, kleintje. Jij bent veilig.",
      ],
    },
  },
};

export default episodeModule;
