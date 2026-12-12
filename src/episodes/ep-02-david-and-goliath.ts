import {
  defaultLullabyVariation,
  interludeBedsForSleep,
  type EpisodeModule,
} from "../types/episode";

/**
 * Episode 02 — David and Goliath
 * Quiet Half-Hour (Thirty Minutes to Quiet) — 30-minute Christian bedtime routine.
 * Soft bedtime retelling for ages 3–8 (Kokoro breathing punctuation).
 * YouTube title: David and Goliath Sleep Story | Bedtime Prayer for Kids — 30-Minute Christian Bedtime Routine
 * Sleep hymn: This Little Light of Mine (lullabyVariation 2).
 * Story stills under public/episodes/ep-02-david-and-goliath/images/…
 * Quiet beats use a different bed and a slower pace. They do not announce themselves.
 */
const episodeNumber = 2;
const lullabyVariation = defaultLullabyVariation(episodeNumber);
/** Non-sleep hymns for quiet beats (keeps This Little Light fresh for the ending). */
const [interludeJesus, interludeSoul] = interludeBedsForSleep(lullabyVariation);

const episodeModule: EpisodeModule = {
  slug: "ep-02-david-and-goliath",
  episode: {
    episodeNumber,
    title: "David and Goliath",
    lullabyVariation,
    atmosphere: {
      twilight: "episodes/ep-02-david-and-goliath/images/atmosphere-twilight.jpg",
      candlelight: "episodes/ep-02-david-and-goliath/images/atmosphere-candlelight.jpg",
      sleep: "episodes/ep-02-david-and-goliath/images/atmosphere-sleep.jpg",
    },
    verse: {
      reference: "1 Samuel 17:47 (NKJV)",
      text: "Then all this assembly shall know that the Lord does not save with sword and spear; for the battle is the Lord's, and He will give you into our hands.",
    },
    storyPart1: [
      {
        text: "Long ago, in the quiet hills... there lived a boy named David. He watched over his father's sheep. Soft grass under his feet. Warm wind in the grass. And the stars came out one by one.",
        imagePath: "episodes/ep-02-david-and-goliath/images/01-shepherd-fields.jpg",
        durationSec: 28,
      },
      {
        text: "One day David's father sent him to see his brothers. They were with the king's army, in a wide valley. Across the valley stood a very tall man named Goliath. His voice was loud... and many people felt worried.",
        imagePath: "episodes/ep-02-david-and-goliath/images/02-valley-camp.jpg",
        durationSec: 28,
      },
      {
        kind: "interlude",
        bed: interludeSoul,
        text: "Soft grass... Soft sky. You are warm. God is near.",
        imagePath: "episodes/ep-02-david-and-goliath/images/atmosphere-twilight.jpg",
        durationSec: 16,
      },
      {
        text: "David heard Goliath speaking against the Lord. David remembered something gentle and true... When a lion and a bear came near the sheep, the Lord helped him. The Lord would help him now too.",
        imagePath: "episodes/ep-02-david-and-goliath/images/03-david-remembers.jpg",
        durationSec: 28,
      },
      {
        text: "So David went to King Saul. I will go, David said... for the Lord is with me. Saul offered heavy armor. But it was too big and too heavy. David took it off. He would go as a shepherd boy.",
        imagePath: "episodes/ep-02-david-and-goliath/images/04-no-heavy-armor.jpg",
        durationSec: 26,
      },
      {
        text: "David walked to a quiet brook. He chose five smooth stones... cool in his hand. He took his shepherd staff and his simple sling. Then he stepped out into the valley... small, and steady, and trusting God.",
        imagePath: "episodes/ep-02-david-and-goliath/images/05-brook-stones.jpg",
        durationSec: 28,
      },
    ],
    midStoryCue: {
      bed: interludeJesus,
      text: "Here in this quiet room... take a slow, cozy breath. Snuggle deeper. God is near. You are safe.",
      audioPath: "episodes/ep-02-david-and-goliath/audio/mid-story-cue.wav",
      imagePath: "episodes/ep-02-david-and-goliath/images/atmosphere-candlelight.jpg",
      durationSec: 18,
    },
    storyPart2: [
      {
        text: "Goliath looked down at David. But David spoke with a calm heart. You come with a sword and a spear, he said... but I come in the name of the Lord. The battle belongs to God.",
        imagePath: "episodes/ep-02-david-and-goliath/images/06-david-speaks.jpg",
        durationSec: 28,
      },
      {
        kind: "interlude",
        bed: interludeSoul,
        trimBeforeSec: 80,
        text: "Still valley now... Quiet all around. Rest here. You are held.",
        imagePath: "episodes/ep-02-david-and-goliath/images/atmosphere-sleep.jpg",
        durationSec: 16,
      },
      {
        text: "David put one smooth stone in his sling. He swung it gently... and let it go. With the Lord's help, the tall man fell quiet to the ground. The valley grew still. God had kept His promise.",
        imagePath: "episodes/ep-02-david-and-goliath/images/07-lord-helps.jpg",
        durationSec: 28,
      },
      {
        text: "The people were filled with wonder. A shepherd boy... and the living God. That same God watches over you tonight. Rest, little one. You are safe. The Lord is near.",
        imagePath: "episodes/ep-02-david-and-goliath/images/08-wonder-rest.jpg",
        durationSec: 30,
      },
    ],
    nl: {
      title: "David en Goliath",
      verse: {
        reference: "1 Samuel 17:47",
        text: "Dan zal heel deze vergadering weten dat de Heer niet redt met zwaard en speer; want de strijd is van de Heer, en Hij zal u in onze hand geven.",
      },
      storyPart1: [
        "Lang geleden, in de stille heuvels... woonde een jongen die David heette. Hij paste op de schapen van zijn vader. Zacht gras onder zijn voeten. Warme wind in het gras. En de sterren kwamen één voor één tevoorschijn.",
        "Op een dag stuurde Davids vader hem naar zijn broers. Zij waren bij het leger van de koning, in een wijde vallei. Aan de overkant stond een heel lange man die Goliath heette. Zijn stem was hard... en veel mensen voelden zich ongerust.",
        "Zacht gras... Zachte hemel. Jij bent warm. God is dichtbij.",
        "David hoorde Goliath spreken tegen de Heer. David herinnerde zich iets zachts en waars... Toen een leeuw en een beer bij de schapen kwamen, hielp de Heer hem. De Heer zou hem nu ook helpen.",
        "Dus ging David naar koning Saul. Ik zal gaan, zei David... want de Heer is met mij. Saul bood zware wapenrusting aan. Maar die was te groot en te zwaar. David deed hem af. Hij zou gaan als een herdersjongen.",
        "David liep naar een stille beek. Hij koos vijf gladde steentjes... koel in zijn hand. Hij nam zijn herdersstaf en zijn eenvoudige slinger. Toen stapte hij de vallei in... klein, en rustig, en vol vertrouwen op God.",
      ],
      midStoryCue:
        "Hier in deze stille kamer... neem een langzame, warme ademhaling. Krul je dieper in. God is dichtbij. Jij bent veilig.",
      storyPart2: [
        "Goliath keek naar beneden naar David. Maar David sprak met een kalm hart. Jij komt met een zwaard en een speer, zei hij... maar ik kom in de naam van de Heer. De strijd is van God.",
        "Stille vallei nu... Rust overal. Rust hier. Jij wordt vastgehouden.",
        "David deed één glad steentje in zijn slinger. Hij zwaaide hem zacht... en liet los. Met de hulp van de Heer viel de lange man stil op de grond. De vallei werd stil. God had Zijn belofte gehouden.",
        "De mensen waren vol verwondering. Een herdersjongen... en de levende God. Diezelfde God waakt vannacht over jou. Rust, kleintje. Jij bent veilig. De Heer is dichtbij.",
      ],
    },
  },
};

export default episodeModule;
