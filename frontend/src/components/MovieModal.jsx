import { useEffect, useRef } from "react";
import { backdropUrl } from "../services/tmdb";

export default function MovieModal({ movie, inList, onClose, onToggleList }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  if (!movie) return null;

  const image = backdropUrl(movie.backdrop_path || movie.poster_path);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "Unknown";

  return (
    <div className="modal" role="presentation" onClick={onClose}>
      <div
        className="modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="modal__close" onClick={onClose} ref={closeRef} aria-label="Close details">
          ×
        </button>
        <div
          className={`modal__backdrop${image ? "" : " modal__backdrop--empty"}`}
          style={image ? { backgroundImage: `url(${image})` } : undefined}
        />
        <div className="modal__body">
          <p className="modal__eyebrow">{movie.media_type === "tv" ? "Series" : "Film"}</p>
          <h2 id="modal-title">{movie.title}</h2>
          <div className="modal__meta">
            {movie.vote_average > 0 && <span>{movie.vote_average.toFixed(1)} rating</span>}
            <span>{year}</span>
          </div>
          <p className="modal__overview">{movie.overview}</p>
          <p className="modal__note">
            Kodflix shows catalog details from TMDB. It does not stream the title.
          </p>
          <button type="button" className="hero-btn hero-btn--play" onClick={() => onToggleList(movie)}>
            {inList ? "✓ Remove from My List" : "+ My List"}
          </button>
        </div>
      </div>
    </div>
  );
}
