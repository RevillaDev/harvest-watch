// @vitest-environment node
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { createFetchHttpClient } from "./fetch-http-client.server";
import { HttpRequestError } from "./http-client";

const SOURCE_URL = "https://data.example.org/indices/weekly.txt";

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("createFetchHttpClient", () => {
  it("returns the body of a successful response as text", async () => {
    server.use(http.get(SOURCE_URL, () => HttpResponse.text(" 02DEC2026     28.7 6.4")));

    const httpClient = createFetchHttpClient();

    await expect(httpClient.getText(SOURCE_URL)).resolves.toBe(" 02DEC2026     28.7 6.4");
  });

  it("fails with the status and address when the source answers with an error", async () => {
    server.use(http.get(SOURCE_URL, () => new HttpResponse(null, { status: 503 })));

    const httpClient = createFetchHttpClient();

    const request = httpClient.getText(SOURCE_URL);
    await expect(request).rejects.toBeInstanceOf(HttpRequestError);
    await expect(request).rejects.toMatchObject({ status: 503, url: SOURCE_URL });
  });
});
