// @vitest-environment node
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { createFetchHttpClient } from "./fetch-http-client.server";
import { HttpRequestError } from "./http-client";

const SOURCE_URL = "https://data.example.org/indices/weekly.txt";

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("createFetchHttpClient", () => {
  it("returns the body of a successful response as text", async () => {
    server.use(http.get(SOURCE_URL, () => HttpResponse.text(" 02DEC2026     28.7 6.4")));

    const httpClient = createFetchHttpClient();

    await expect(httpClient.getText(SOURCE_URL)).resolves.toBe(" 02DEC2026     28.7 6.4");
  });

  it("names itself with the client name it is given", async () => {
    const userAgents: (string | null)[] = [];
    server.use(
      http.get(SOURCE_URL, ({ request }) => {
        userAgents.push(request.headers.get("User-Agent"));
        return HttpResponse.text("ok");
      }),
    );

    await createFetchHttpClient({ clientName: "HarvestWatch/1.0" }).getText(SOURCE_URL);

    expect(userAgents).toEqual(["HarvestWatch/1.0"]);
  });

  it("decodes the body with the charset the source declares", async () => {
    const latin1Body = Uint8Array.from([
      0x45, 0x6c, 0x61, 0x62, 0x6f, 0x72, 0x61, 0x63, 0x69, 0xf3, 0x6e,
    ]);
    server.use(
      http.get(
        SOURCE_URL,
        () =>
          new HttpResponse(latin1Body, {
            headers: { "Content-Type": "text/html; charset=iso-8859-1" },
          }),
      ),
    );

    const httpClient = createFetchHttpClient();

    await expect(httpClient.getText(SOURCE_URL)).resolves.toBe("Elaboración");
  });

  it("decodes as UTF-8 when the source declares no charset", async () => {
    server.use(
      http.get(
        SOURCE_URL,
        () =>
          new HttpResponse(new TextEncoder().encode("Niño"), {
            headers: { "Content-Type": "text/plain" },
          }),
      ),
    );

    const httpClient = createFetchHttpClient();

    await expect(httpClient.getText(SOURCE_URL)).resolves.toBe("Niño");
  });

  it("decodes with the fallback charset the caller gives when the source declares none", async () => {
    const latin1Body = Uint8Array.from([
      0x41, 0xd1, 0x4f, 0x3b, 0xc1, 0x4e, 0x43, 0x41, 0x53, 0x48,
    ]);
    server.use(
      http.get(
        SOURCE_URL,
        () =>
          new HttpResponse(latin1Body, {
            headers: { "Content-Type": "application/octet-stream" },
          }),
      ),
    );

    const httpClient = createFetchHttpClient();

    await expect(httpClient.getText(SOURCE_URL, { fallbackCharset: "iso-8859-1" })).resolves.toBe(
      "AÑO;ÁNCASH",
    );
  });

  it("prefers the declared charset over the fallback", async () => {
    server.use(
      http.get(
        SOURCE_URL,
        () =>
          new HttpResponse(new TextEncoder().encode("Niño"), {
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          }),
      ),
    );

    const httpClient = createFetchHttpClient();

    await expect(httpClient.getText(SOURCE_URL, { fallbackCharset: "iso-8859-1" })).resolves.toBe(
      "Niño",
    );
  });

  it("fails with the status and address when the source answers with an error", async () => {
    server.use(http.get(SOURCE_URL, () => new HttpResponse(null, { status: 503 })));

    const httpClient = createFetchHttpClient();

    const request = httpClient.getText(SOURCE_URL);
    await expect(request).rejects.toBeInstanceOf(HttpRequestError);
    await expect(request).rejects.toMatchObject({ status: 503, url: SOURCE_URL });
  });
});
