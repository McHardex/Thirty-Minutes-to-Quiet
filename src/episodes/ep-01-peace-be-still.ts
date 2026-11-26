import type { EpisodeModule } from "../types/episode";

/**
 * Episode 01 — Peace, Be Still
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
        text: 'As evening fell over the sea of Galilee, Jesus said to His disciples, "Let us cross over to the other side."',
        imagePath: "episodes/ep01/images/01-evening-departure.png",
        durationSec: 12,
      },
      {
        text: "They left the crowds behind and took Him in the boat just as He was. Other little boats followed nearby.",
        imagePath: "episodes/ep01/images/02-boats-on-water.png",
        durationSec: 12,
      },
      {
        text: "Then a great windstorm arose. Waves beat into the boat until it was already filling with water.",
        imagePath: "episodes/ep01/images/03-storm-rising.png",
        durationSec: 14,
      },
      {
        text: "But Jesus was in the stern, asleep on a pillow, while the disciples grew afraid.",
        imagePath: "episodes/ep01/images/04-jesus-asleep.png",
        durationSec: 12,
      },
    ],
    midStoryCue: {
      audioPath: "episodes/ep01/audio/mid-story-cue.mp3",
      imagePath: "episodes/ep01/images/05-disciples-afraid.png",
      durationSec: 20,
    },
    storyPart2: [
      {
        text: 'They woke Him and said, "Teacher, do You not care that we are perishing?"',
        imagePath: "episodes/ep01/images/06-disciples-wake-jesus.png",
        durationSec: 12,
      },
      {
        text: 'Then He arose and rebuked the wind, and said to the sea, "Peace, be still!" And the wind ceased and there was a great calm.',
        imagePath: "episodes/ep01/images/07-peace-be-still.png",
        durationSec: 16,
      },
      {
        text: 'He asked them, "Why are you so fearful? How is it that you have no faith?"',
        imagePath: "episodes/ep01/images/08-why-fearful.png",
        durationSec: 12,
      },
      {
        text: 'And they feared exceedingly, saying to one another, "Who can this be, that even the wind and the sea obey Him!"',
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
        'Toen de avond viel over het meer van Galilea, zei Jezus tegen Zijn discipelen: "Laten we naar de overkant varen."',
        "Ze lieten de menigte achter en namen Hem mee in de boot, precies zoals Hij was. Andere kleine bootjes voeren mee.",
        "Toen kwam er een grote storm. Golven sloegen in de boot tot die al vol water liep.",
        "Maar Jezus lag achterin, te slapen op een kussen, terwijl de discipelen bang werden.",
      ],
      midStoryCue: "Een stil moment in het verhaal…",
      storyPart2: [
        'Ze wekten Hem en zeiden: "Meester, geeft U er niet om dat wij vergaan?"',
        'Toen stond Hij op en bestrafte de wind, en zei tegen de zee: "Vrede, wees stil!" En de wind ging liggen, en er kwam een grote stilte.',
        'Hij vroeg hun: "Waarom zijn jullie zo bang? Hoe komt het dat jullie geen geloof hebben?"',
        'En ze werden heel bang, en zeiden tegen elkaar: "Wie is Deze toch, dat zelfs de wind en de zee Hem gehoorzamen!"',
      ],
    },
  },
};

export default episodeModule;
