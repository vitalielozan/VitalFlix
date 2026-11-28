import axios from "axios";

const API_KEY = import.meta.env.VITE_API_KEY || "";
const FAVORITES_API_URL = import.meta.env.VITE_FAVORITES_API_URL || "";

const BASE_URL = "https://api.themoviedb.org/3";

const favoritesApi = axios.create({ baseURL: FAVORITES_API_URL });

const authorizedRequest = async (getToken, config) => {
  if (!FAVORITES_API_URL) throw new Error("VITE_FAVORITES_API_URL is not configured");
  if (new URL(FAVORITES_API_URL).hostname.includes(".apirest.")) {
    throw new Error("VITE_FAVORITES_API_URL must be the Neon favorites Function URL, not the Data API URL");
  }
  const token = await getToken();
  if (!token) throw new Error("Sign in to manage favorites");
  const { data } = await favoritesApi.request({
    ...config,
    url: "/favorites",
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

const get = (path, extra = {}) =>
  axios
    .get(`${BASE_URL}${path}`, { params: { api_key: API_KEY, ...extra } })
    .then((r) => r.data)
    .catch((e) => {
      console.error(e);
      return {};
    });

export const getPopularMovies = () => get("/movie/popular");
export const searchMovies = (query) => get("/search/movie", { query });
export const getTopRated = () => get("/movie/top_rated");
export const getNowPlaying = () => get("/movie/now_playing");
export const getUpcoming = () => get("/movie/upcoming");
export const getMoviesByGenre = (genreId) =>
  get("/discover/movie", {
    with_genres: genreId,
    sort_by: "popularity.desc",
  });
export const getMovieDetails = (id) => get(`/movie/${id}`);
export const getMovieVideos = (id) => get(`/movie/${id}/videos`);
export const getMovieCredits = (id) => get(`/movie/${id}/credits`);

export const getUserFavorites = (getToken) => authorizedRequest(getToken, { method: "GET" });

export const addFavorite = (getToken, movie) =>
  authorizedRequest(getToken, {
    method: "POST",
    data: { movie_id: movie.id, movie_data: movie },
  });

export const removeFavorite = (getToken, movieId) =>
  authorizedRequest(getToken, { method: "DELETE", params: { movie_id: movieId } });
