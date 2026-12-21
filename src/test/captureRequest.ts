import { http, HttpResponse, type JsonBodyType } from "msw";
import { BASE } from "./handlers";
import { server } from "./server";

/**
 * Overrides GET `${BASE}${path}` for the current test and records each request.
 * Must be called inside a test (handlers are reset after each one).
 * @param path - The backend path, e.g. "/api/movies" or "/api/movie/:movieId".
 * @param body - The JSON body to respond with.
 * @returns A getter for the last request's URL, or undefined if none was made.
 */
export function captureRequest(
  path: string,
  body: JsonBodyType,
): () => URL | undefined {
  let captured: URL | undefined;
  server.use(
    http.get(`${BASE}${path}`, ({ request }) => {
      captured = new URL(request.url);
      return HttpResponse.json(body);
    }),
  );
  return () => captured;
}
