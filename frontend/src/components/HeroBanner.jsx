import { backdropUrl } from "../services/tmdb";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      <path fill="currentColor" d="M8 5v14l11-7z" />
    </svg>
  );
}

export default function HeroBanner({ movie, inList, onPlay, onToggleList }) {
  if (!movie) return null;

  const image = backdropUrl(movie.backdrop_path);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "";

  return (
    <section
      className={`hero${image ? "" : " hero--fallback"}`}
      style={image ? { backgroundImage: `url(${image})` } : undefined}
    >
      <div className="hero__shade" />
      <div className="hero__content">
        <p className="hero__kicker">Trending now{year ? ` · ${year}` : ""}</p>
        <h1>{movie.title}</h1>
        <p className="hero__overview">{movie.overview}</p>
        <div className="hero__actions">
          <button type="button" className="hero-btn hero-btn--play" onClick={() => onPlay(movie)}>
            <PlayIcon />
            Play
          </button>
          <button type="button" className="hero-btn" onClick={() => onPlay(movie)}>
            Details
          </button>
          <button type="button" className="hero-btn" onClick={() => onToggleList(movie)}>
            {inList ? "✓ In My List" : "+ My List"}
          </button>
        </div>
      </div>
    </section>
  );
}
