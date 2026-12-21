import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "./test/server";
import { captureRequest } from "./test/captureRequest";
import { api } from "./API";
import {
  BASE,
  INVALID_MOVIE_IDS,
  mockCredits,
  mockMovie,
  mockMoviesPage1,
} from "./test/handlers";

describe("api.fetchMovies", () => {
  it("fetches without a search term using only page param", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchMovies("", 1);
    expect(request()?.href).toBe(`${BASE}/api/movies?page=1`);
  });

  it("fetches with a search term including searchTerm param", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchMovies("batman", 2);
    expect(request()?.href).toBe(`${BASE}/api/movies?searchTerm=batman&page=2`);
  });

  it("encodes special characters in the search term", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchMovies("Fast & Furious #7 + 100% Amélie", 1);
    expect(request()?.href).toBe(
      `${BASE}/api/movies?searchTerm=Fast%20%26%20Furious%20%237%20%2B%20100%25%20Am%C3%A9lie&page=1`,
    );
  });

  it("does not throw on a search term with an unpaired surrogate", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchMovies("star\uD83C", 1);
    expect(request()?.searchParams.get("searchTerm")).toBe("star\uFFFD");
  });

  it("returns the parsed movies response", async () => {
    const result = await api.fetchMovies("", 1);
    expect(result).toEqual(mockMoviesPage1);
  });

  it("throws on a non-ok response", async () => {
    server.use(
      http.get(`${BASE}/api/movies`, () => {
        return HttpResponse.json({ message: "Not Found" }, { status: 404 });
      }),
    );

    await expect(api.fetchMovies("", 1)).rejects.toThrow("API error: 404");
  });
});

describe("api.fetchMovie", () => {
  it("fetches the correct movie endpoint", async () => {
    const request = captureRequest("/api/movie/:movieId", mockMovie);

    await api.fetchMovie("123");
    expect(request()?.href).toBe(`${BASE}/api/movie/123`);
  });

  it("returns the parsed movie", async () => {
    const result = await api.fetchMovie("123");
    expect(result).toEqual(mockMovie);
  });

  it("throws on a non-ok response", async () => {
    server.use(
      http.get(`${BASE}/api/movie/:movieId`, () => {
        return HttpResponse.json({ message: "Not Found" }, { status: 404 });
      }),
    );

    await expect(api.fetchMovie("999")).rejects.toThrow("API error: 404");
  });
});

describe("api.fetchCredits", () => {
  it("fetches the correct credits endpoint", async () => {
    const request = captureRequest("/api/credits/:movieId", mockCredits);

    await api.fetchCredits("123");
    expect(request()?.href).toBe(`${BASE}/api/credits/123`);
  });

  it("returns the parsed credits", async () => {
    const result = await api.fetchCredits("123");
    expect(result).toEqual(mockCredits);
  });

  it("throws on a non-ok response", async () => {
    server.use(
      http.get(`${BASE}/api/credits/:movieId`, () => {
        return HttpResponse.json({ message: "Server Error" }, { status: 500 });
      }),
    );

    await expect(api.fetchCredits("123")).rejects.toThrow("API error: 500");
  });
});

describe.each([
  ["fetchMovie", api.fetchMovie],
  ["fetchCredits", api.fetchCredits],
])("api.%s with an invalid id", (_name, fetchById) => {
  it.each(INVALID_MOVIE_IDS)(
    "rejects %j without sending a request",
    async (movieId) => {
      const fetchSpy = vi.spyOn(globalThis, "fetch");

      await expect(fetchById(movieId)).rejects.toThrow("Invalid movie id");
      expect(fetchSpy).not.toHaveBeenCalled();
    },
  );
});

describe("api.fetchTopRatedMovies", () => {
  it("fetches the correct top_rated endpoint with page param", async () => {
    const request = captureRequest("/api/movies/top_rated", mockMoviesPage1);

    await api.fetchTopRatedMovies(1);
    expect(request()?.href).toBe(`${BASE}/api/movies/top_rated?page=1`);
  });

  it("returns the parsed movies response", async () => {
    const result = await api.fetchTopRatedMovies(1);
    expect(result).toEqual(mockMoviesPage1);
  });
});

describe("api.fetchUpcomingMovies", () => {
  it("fetches the upcoming endpoint without search term", async () => {
    const request = captureRequest("/api/movies/upcoming", mockMoviesPage1);

    await api.fetchUpcomingMovies(1);
    expect(request()?.href).toBe(`${BASE}/api/movies/upcoming?page=1`);
  });

  it("falls back to /api/movies with searchTerm when provided", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchUpcomingMovies(1, "marvel");
    expect(request()?.href).toBe(`${BASE}/api/movies?searchTerm=marvel&page=1`);
  });

  it("encodes special characters in the search term", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchUpcomingMovies(1, "R&D #2");
    expect(request()?.searchParams.get("searchTerm")).toBe("R&D #2");
  });
});

describe("api.fetchNowPlayingMovies", () => {
  it("fetches the now_playing endpoint without search term", async () => {
    const request = captureRequest("/api/movies/now_playing", mockMoviesPage1);

    await api.fetchNowPlayingMovies(1);
    expect(request()?.href).toBe(`${BASE}/api/movies/now_playing?page=1`);
  });

  it("falls back to /api/movies with searchTerm when provided", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchNowPlayingMovies(1, "nolan");
    expect(request()?.href).toBe(`${BASE}/api/movies?searchTerm=nolan&page=1`);
  });

  it("encodes special characters in the search term", async () => {
    const request = captureRequest("/api/movies", mockMoviesPage1);

    await api.fetchNowPlayingMovies(1, "R&D #2");
    expect(request()?.searchParams.get("searchTerm")).toBe("R&D #2");
  });
});
