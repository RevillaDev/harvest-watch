import type { HttpClient } from "./http-client";

type CachedHttpClientOptions = {
  httpClient: HttpClient;
  timeToLiveInMilliseconds: number;
  now: () => number;
};

export interface CachedHttpClient extends HttpClient {
  oldestFreshDownloadTime(): number | null;
}

type CachedText = {
  text: Promise<string>;
  storedAt: number;
  downloadedAt: number | null;
};

export function createCachedHttpClient({
  httpClient,
  timeToLiveInMilliseconds,
  now,
}: CachedHttpClientOptions): CachedHttpClient {
  const cachedTextsByUrl = new Map<string, CachedText>();

  function isFresh(cachedText: CachedText): boolean {
    return now() - cachedText.storedAt < timeToLiveInMilliseconds;
  }

  return {
    getText(url, options) {
      const cachedText = cachedTextsByUrl.get(url);
      if (cachedText && isFresh(cachedText)) {
        return cachedText.text;
      }

      const text = httpClient.getText(url, options);
      const entry: CachedText = { text, storedAt: now(), downloadedAt: null };
      cachedTextsByUrl.set(url, entry);
      text.then(
        () => {
          entry.downloadedAt = now();
        },
        () => {
          if (cachedTextsByUrl.get(url) === entry) {
            cachedTextsByUrl.delete(url);
          }
        },
      );
      return text;
    },

    oldestFreshDownloadTime() {
      const downloadTimes = [...cachedTextsByUrl.values()]
        .filter((cachedText) => isFresh(cachedText))
        .flatMap((cachedText) =>
          cachedText.downloadedAt === null ? [] : [cachedText.downloadedAt],
        );
      return downloadTimes.length === 0 ? null : Math.min(...downloadTimes);
    },
  };
}
