import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
} from "remotion";
import type { EpisodeConfig } from "./types/episode";
import { getEpisodeDurationSec } from "./types/episode";
import episode01 from "../episodes/ep01/episode.json";

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;

const episode = episode01 as EpisodeConfig;

type EpisodeProps = {
  episode: EpisodeConfig;
};

const calculateMetadata: CalculateMetadataFunction<EpisodeProps> = ({
  props,
}) => {
  const durationSec = getEpisodeDurationSec(props.episode);
  return {
    durationInFrames: Math.max(1, Math.round(durationSec * FPS)),
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
  };
};

export const KingdomNightDevotional: React.FC = () => {
  return (
    <Composition
      id="KingdomNightDevotional"
      component={EpisodePreview}
      durationInFrames={Math.round(getEpisodeDurationSec(episode) * FPS)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{
        episode,
      }}
      calculateMetadata={calculateMetadata}
    />
  );
};

const EpisodePreview: React.FC<EpisodeProps> = ({ episode: ep }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0b1220",
        color: "#f4efe6",
        fontFamily: "Georgia, 'Times New Roman', serif",
        justifyContent: "center",
        alignItems: "center",
        padding: 96,
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 1400 }}>
        <p
          style={{
            margin: 0,
            fontSize: 28,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            opacity: 0.7,
          }}
        >
          Episode {String(ep.episodeNumber).padStart(2, "0")}
        </p>
        <h1
          style={{
            margin: "24px 0 40px",
            fontSize: 84,
            fontWeight: 400,
            lineHeight: 1.1,
          }}
        >
          {ep.title}
        </h1>
        <p style={{ margin: "0 0 16px", fontSize: 28, opacity: 0.8 }}>
          {ep.verse.reference}
        </p>
        <p style={{ margin: 0, fontSize: 40, lineHeight: 1.45 }}>
          {ep.verse.text}
        </p>
      </div>
    </AbsoluteFill>
  );
};
