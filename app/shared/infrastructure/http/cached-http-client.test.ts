import { describe, expect, it } from "vitest";

import { createCachedHttpClient } from "./cached-http-client";
import { type HttpClient, HttpRequestError } from "./http-client";

const WEEKLY_FILE_URL = "https://www.cpc.ncep.noaa.gov/data/indices/wksst9120.for";
const ONI_FILE_URL = "https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt";
const SIX_HOURS_IN_MILLISECONDS = 6 * 60 * 60 * 1000;

function createCountingSource(responses: Record<string, () => Promise<string>>) {
  const requestedUrls: string[] = [];
  const requestOptions: unknown[] = [];
  const httpClient: HttpClient = {
    getText(url, options) {
      requestedUrls.push(url);
      requestOptions.push(options);
      return responses[url]();
    },
  };
  return { httpClient, requestedUrls, requestOptions };
}

function createManualClock() {
  let currentTime = 0;
  return {
    now: () => currentTime,
    advanceBy: (milliseconds: number) => {
      currentTime += milliseconds;
    },
  };
}

describe("createCachedHttpClient", () => {
  it("reuses the downloaded text of a URL while it is younger than the time to live", async () => {
    const source = createCountingSource({ [WEEKLY_FILE_URL]: async () => "weekly file" });
    const clock = createManualClock();
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: clock.now,
    });

    expect(await cachedClient.getText(WEEKLY_FILE_URL)).toBe("weekly file");
    clock.advanceBy(SIX_HOURS_IN_MILLISECONDS - 1);
    expect(await cachedClient.getText(WEEKLY_FILE_URL)).toBe("weekly file");

    expect(source.requestedUrls).toEqual([WEEKLY_FILE_URL]);
  });

  it("downloads the URL again once the time to live has passed", async () => {
    let version = 0;
    const source = createCountingSource({
      [WEEKLY_FILE_URL]: async () => `weekly file v${++version}`,
    });
    const clock = createManualClock();
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: clock.now,
    });

    await cachedClient.getText(WEEKLY_FILE_URL);
    clock.advanceBy(SIX_HOURS_IN_MILLISECONDS);

    expect(await cachedClient.getText(WEEKLY_FILE_URL)).toBe("weekly file v2");
  });

  it("shares one download between requests for the same URL made at the same time", async () => {
    const source = createCountingSource({ [WEEKLY_FILE_URL]: async () => "weekly file" });
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: createManualClock().now,
    });

    const texts = await Promise.all([
      cachedClient.getText(WEEKLY_FILE_URL),
      cachedClient.getText(WEEKLY_FILE_URL),
    ]);

    expect(texts).toEqual(["weekly file", "weekly file"]);
    expect(source.requestedUrls).toEqual([WEEKLY_FILE_URL]);
  });

  it("passes the fallback charset on to the source", async () => {
    const source = createCountingSource({ [WEEKLY_FILE_URL]: async () => "weekly file" });
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: createManualClock().now,
    });

    await cachedClient.getText(WEEKLY_FILE_URL, { fallbackCharset: "iso-8859-1" });

    expect(source.requestOptions).toEqual([{ fallbackCharset: "iso-8859-1" }]);
  });

  it("keeps each URL apart", async () => {
    const source = createCountingSource({
      [WEEKLY_FILE_URL]: async () => "weekly file",
      [ONI_FILE_URL]: async () => "oni file",
    });
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: createManualClock().now,
    });

    expect(await cachedClient.getText(WEEKLY_FILE_URL)).toBe("weekly file");
    expect(await cachedClient.getText(ONI_FILE_URL)).toBe("oni file");
  });

  it("does not keep a failed download, so the next request tries the source again", async () => {
    let attempt = 0;
    const source = createCountingSource({
      [WEEKLY_FILE_URL]: async () => {
        attempt += 1;
        if (attempt === 1) {
          throw new HttpRequestError(WEEKLY_FILE_URL, 503);
        }
        return "weekly file";
      },
    });
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: createManualClock().now,
    });

    await expect(cachedClient.getText(WEEKLY_FILE_URL)).rejects.toBeInstanceOf(HttpRequestError);
    expect(await cachedClient.getText(WEEKLY_FILE_URL)).toBe("weekly file");
  });

  it("tells when the oldest text still in use was downloaded", async () => {
    const source = createCountingSource({
      [WEEKLY_FILE_URL]: async () => "weekly file",
      [ONI_FILE_URL]: async () => "oni file",
    });
    const clock = createManualClock();
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: clock.now,
    });
    expect(cachedClient.oldestFreshDownloadTime()).toBeNull();

    clock.advanceBy(1_000);
    await cachedClient.getText(WEEKLY_FILE_URL);
    clock.advanceBy(60_000);
    await cachedClient.getText(ONI_FILE_URL);
    expect(cachedClient.oldestFreshDownloadTime()).toBe(1_000);

    clock.advanceBy(SIX_HOURS_IN_MILLISECONDS - 30_000);
    expect(cachedClient.oldestFreshDownloadTime()).toBe(61_000);
  });

  it("does not count a download that failed", async () => {
    const source = createCountingSource({
      [WEEKLY_FILE_URL]: async () => {
        throw new HttpRequestError(WEEKLY_FILE_URL, 503);
      },
    });
    const cachedClient = createCachedHttpClient({
      httpClient: source.httpClient,
      timeToLiveInMilliseconds: SIX_HOURS_IN_MILLISECONDS,
      now: createManualClock().now,
    });

    await expect(cachedClient.getText(WEEKLY_FILE_URL)).rejects.toThrow(HttpRequestError);

    expect(cachedClient.oldestFreshDownloadTime()).toBeNull();
  });
});
