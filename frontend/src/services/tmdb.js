import axios from "axios";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
export const BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/original";

const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  timeout: 15000,
  params: {
    api_key: process.env.REACT_APP_TMDB_KEY,
    language: "en-US",
  },
});

function normalize(item, mediaType) {
  const type = item.media_type || mediaType;
  return {
    id: item.id,
    media_type: type,
    title: item.title || item.name || "Untitled",
    overview: item.overview || "No overview available.",
    poster_path: item.poster_path || "",
    backdrop_path: item.backdrop_path || "",
    vote_average: typeof item.vote_average === "number" ? item.vote_average : 0,
    release_date: item.release_date || item.first_air_date || "",
  };
}

async function get(path, params, mediaType) {
  const { data } = await tmdb.get(path, {
    params: {
      api_key: process.env.REACT_APP_TMDB_KEY,
      language: "en-US",
      ...(params || {}),
    },
  });
  return (data.results || []).map((item) => normalize(item, mediaType));
}

export function fetchTrending() {
  return get("/trending/movie/week", null, "movie");
}

export function fetchTopRated() {
  return get("/movie/top_rated", null, "movie");
}

export function fetchPopular() {
  return get("/movie/popular", null, "movie");
}

export function fetchUpcoming() {
  return get("/movie/upcoming", null, "movie");
}

export function fetchActionMovies() {
  return get("/discover/movie", { with_genres: 28, sort_by: "popularity.desc" }, "movie");
}

export function fetchComedyMovies() {
  return get("/discover/movie", { with_genres: 35, sort_by: "popularity.desc" }, "movie");
}

export function fetchTVShows() {
  return get("/tv/popular", null, "tv");
}

export function posterUrl(path) {
  return path ? `${IMAGE_BASE_URL}${path}` : "";
}

export function backdropUrl(path) {
  return path ? `${BACKDROP_BASE_URL}${path}` : "";
}
