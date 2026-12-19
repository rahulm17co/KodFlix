import { useEffect, useRef, useState } from "react";
import { posterUrl } from "../services/tmdb";

function Chevron({ direction }) {
  const path =
    direction === "left"
      ? "M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"
      : "M8.6 7.4 10 6l6 6-6 6-1.4-1.4L13.2 12z";
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      <path fill="currentColor" d={path} />
    </svg>
  );
}

function ratingClass(score) {
  if (score >= 7) return "poster-card__rating poster-card__rating--high";
  if (score >= 5) return "poster-card__rating poster-card__rating--mid";
  return "poster-card__rating";
}

export default function MovieRow({ id, title, movies, onSelect, emptyLabel }) {
  const scrollerRef = useRef(null);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;

    const update = () => setCanScroll(el.scrollWidth > el.clientWidth + 8);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [movies]);

  function scroll(direction) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.75, 280), behavior: "smooth" });
  }

  return (
    <section className="movie-row" id={id} aria-label={title}>
      <div className="movie-row__heading">
        <h2>{title}</h2>
        <span>{movies.length}</span>
      </div>
      {movies.length === 0 ? (
        <p className="movie-row__empty">{emptyLabel || "Nothing in this row yet."}</p>
      ) : (
        <div className="movie-row__frame">
          {canScroll && (
            <button
              type="button"
              className="movie-row__nav movie-row__nav--left"
              onClick={() => scroll(-1)}
              aria-label={`Scroll ${title} left`}
            >
              <Chevron direction="left" />
            </button>
          )}
          <div className="movie-row__scroller" ref={scrollerRef}>
            {movies.map((movie) => {
              const image = posterUrl(movie.poster_path);
              return (
                <button
                  type="button"
                  className="poster-card"
                  key={`${movie.media_type || "movie"}-${movie.id}`}
                  onClick={() => onSelect(movie)}
                >
                  {image ? (
                    <img src={image} alt="" />
                  ) : (
                    <span className="poster-card__fallback">{movie.title}</span>
                  )}
                  {movie.vote_average > 0 && (
                    <span className={ratingClass(movie.vote_average)}>
                      {movie.vote_average.toFixed(1)}
                    </span>
                  )}
                  <span className="poster-card__title">{movie.title}</span>
                </button>
              );
            })}
          </div>
          {canScroll && (
            <button
              type="button"
              className="movie-row__nav movie-row__nav--right"
              onClick={() => scroll(1)}
              aria-label={`Scroll ${title} right`}
            >
              <Chevron direction="right" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
