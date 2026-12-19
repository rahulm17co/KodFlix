import { useCallback, useEffect, useState } from "react";
import HeroBanner from "../components/HeroBanner";
import MovieModal from "../components/MovieModal";
import MovieRow from "../components/MovieRow";
import Navbar from "../components/Navbar";
import {
  fetchActionMovies,
  fetchComedyMovies,
  fetchPopular,
  fetchTVShows,
  fetchTopRated,
  fetchTrending,
  fetchUpcoming,
} from "../services/tmdb";
import "../styles/Dashboard.css";

const LIST_KEY = "kodflix_mylist";

function readList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LIST_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function listKey(movie) {
  return `${movie.media_type || "movie"}-${movie.id}`;
}

export default function Dashboard({ user, setUser }) {
  const [catalog, setCatalog] = useState({
    trending: [],
    topRated: [],
    popular: [],
    upcoming: [],
    action: [],
    comedy: [],
    tv: [],
  });
  const [myList, setMyList] = useState(readList);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(LIST_KEY, JSON.stringify(myList));
  }, [myList]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [trending, topRated, popular, upcoming, action, comedy, tv] = await Promise.all([
          fetchTrending(),
          fetchTopRated(),
          fetchPopular(),
          fetchUpcoming(),
          fetchActionMovies(),
          fetchComedyMovies(),
          fetchTVShows(),
        ]);
        if (!active) return;
        setCatalog({ trending, topRated, popular, upcoming, action, comedy, tv });
      } catch {
        if (!active) return;
        setError(
          "Could not load movies. Add a valid REACT_APP_TMDB_KEY in frontend/.env and restart the app."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const closeModal = useCallback(() => setSelected(null), []);

  function isSaved(movie) {
    if (!movie) return false;
    const key = listKey(movie);
    return myList.some((item) => listKey(item) === key);
  }

  function toggleMyList(movie) {
    setMyList((current) => {
      const key = listKey(movie);
      if (current.some((item) => listKey(item) === key)) {
        return current.filter((item) => listKey(item) !== key);
      }
      return [...current, movie];
    });
  }

  const featured = catalog.trending[0];

  return (
    <div className="dashboard" id="home">
      <Navbar user={user} setUser={setUser} />
      {loading ? (
        <div className="hero hero--skeleton" aria-hidden="true" />
      ) : (
        <HeroBanner
          movie={featured}
          inList={isSaved(featured)}
          onPlay={setSelected}
          onToggleList={toggleMyList}
        />
      )}
      <main className="dashboard__main">
        {error && (
          <p className="catalog-error" role="alert">
            {error}
          </p>
        )}
        <MovieRow
          id="mylist"
          title="My List"
          movies={myList}
          onSelect={setSelected}
          emptyLabel="Titles you add with + My List stay in this browser."
        />
        <div id="movies">
          <MovieRow title="Trending Now" movies={catalog.trending} onSelect={setSelected} />
          <MovieRow title="Top Rated" movies={catalog.topRated} onSelect={setSelected} />
          <MovieRow title="Popular" movies={catalog.popular} onSelect={setSelected} />
          <MovieRow title="Upcoming" movies={catalog.upcoming} onSelect={setSelected} />
          <MovieRow title="Action Movies" movies={catalog.action} onSelect={setSelected} />
          <MovieRow title="Comedy" movies={catalog.comedy} onSelect={setSelected} />
        </div>
        <MovieRow id="tv" title="TV Shows" movies={catalog.tv} onSelect={setSelected} />
      </main>
      <footer className="site-footer">
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
          themoviedb.org
        </a>
      </footer>
      {selected && (
        <MovieModal
          movie={selected}
          inList={isSaved(selected)}
          onClose={closeModal}
          onToggleList={toggleMyList}
        />
      )}
    </div>
  );
}
