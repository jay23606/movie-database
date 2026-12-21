import { BACKEND_API_URL } from "./config";
import type { Cast, Crew, MoviePropTypes } from "./Global.props";
import { encodeSearchTerm, isValidMovieId } from "./helpers";

/**
 * Represents a collection of movies.
 */
interface Movies {
  page: number;
  results: MoviePropTypes[];
  total_pages: number;
  total_results: number;
}

/**
 * Represents the credits for a movie or TV show.
 */
interface Credits {
  cast: Cast[];
  crew: Crew[];
  id: number;
}

async function fetchJSON<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  return (await response.json()) as unknown as T;
}

/**
 * Builds the search endpoint URL, encoding the search term so characters
 * like `&`, `#`, `+` and `%` can't break the query string.
 * @param searchTerm - The raw search term entered by the user.
 * @param page - The page number of the movie list.
 * @returns The full search endpoint URL.
 */
function searchEndpoint(searchTerm: string, page: number): string {
  return `${BACKEND_API_URL}/api/movies?searchTerm=${encodeSearchTerm(searchTerm)}&page=${page}`;
}

/**
 * Builds a per-movie endpoint URL. Only numeric IDs are allowed: encoding
 * alone isn't enough, because `.` and `..` are left as-is and the URL parser
 * would resolve them to a different path.
 * @param resource - The endpoint name, e.g. "movie" or "credits".
 * @param movieId - The movie ID.
 * @returns The full endpoint URL.
 * @throws Error if the movie ID is not numeric.
 */
function movieEndpoint(resource: string, movieId: string): string {
  if (!isValidMovieId(movieId))
    throw new Error(`Invalid movie id: ${JSON.stringify(movieId)}`);
  return `${BACKEND_API_URL}/api/${resource}/${movieId}`;
}

/**
 * The API object provides methods for fetching movies, movie details, credits, and more.
 */
const api = {
  /**
   * Fetches a list of movies based on the search term and page number.
   * @param searchTerm - The search term to filter movies.
   * @param page - The page number of the movie list.
   * @returns A promise that resolves to a Movies object.
   */
  fetchMovies: async (searchTerm: string, page: number): Promise<Movies> => {
    const endpoint = searchTerm
      ? searchEndpoint(searchTerm, page)
      : `${BACKEND_API_URL}/api/movies?page=${page}`;
    return fetchJSON<Movies>(endpoint);
  },
  /**
   * Fetches details of a specific movie.
   * @param movieId - The ID of the movie.
   * @returns A promise that resolves to a MoviePropTypes object.
   */
  fetchMovie: async (movieId: string): Promise<MoviePropTypes> =>
    fetchJSON<MoviePropTypes>(movieEndpoint("movie", movieId)),
  /**
   * Fetches the credits for a specific movie.
   * @param movieId - The ID of the movie.
   * @returns A promise that resolves to a Credits object.
   */
  fetchCredits: async (movieId: string): Promise<Credits> =>
    fetchJSON<Credits>(movieEndpoint("credits", movieId)),
  /**
   * Fetches a list of top rated movies based on the page number.
   * @param page - The page number of the movie list.
   * @returns A promise that resolves to a Movies object.
   */
  fetchTopRatedMovies: async (page: number): Promise<Movies> =>
    fetchJSON<Movies>(`${BACKEND_API_URL}/api/movies/top_rated?page=${page}`),
  /**
   * Fetches a list of upcoming movies based on the page number.
   * @param page - The page number of the movie list.
   * @returns A promise that resolves to a Movies object.
   */
  fetchUpcomingMovies: async (
    page: number,
    searchTerm?: string,
  ): Promise<Movies> => {
    const endpoint = searchTerm
      ? searchEndpoint(searchTerm, page)
      : `${BACKEND_API_URL}/api/movies/upcoming?page=${page}`;
    return fetchJSON<Movies>(endpoint);
  },
  /**
   * Fetches a list of now playing movies based on the page number.
   * @param page - The page number of the movie list.
   * @returns A promise that resolves to a Movies object.
   */
  fetchNowPlayingMovies: async (
    page: number,
    searchTerm?: string,
  ): Promise<Movies> => {
    const endpoint = searchTerm
      ? searchEndpoint(searchTerm, page)
      : `${BACKEND_API_URL}/api/movies/now_playing?page=${page}`;
    return fetchJSON<Movies>(endpoint);
  },
};

export { api };
export type { Credits, Movies };
