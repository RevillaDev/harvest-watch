import type { HttpClient } from "./http-client";

type CachedHttpClientOptions = {
  httpClient: HttpClient;
  timeToLiveInMilliseconds: number;
  now: () => number;
};

type CachedText = {
  text: Promise<string>;
  storedAt: number;
};

export function createCachedHttpClient({
  httpClient,
  timeToLiveInMilliseconds,
  now,
}: CachedHttpClientOptions): HttpClient {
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
      const entry = { text, storedAt: now() };
      cachedTextsByUrl.set(url, entry);
      text.catch(() => {
        if (cachedTextsByUrl.get(url) === entry) {
          cachedTextsByUrl.delete(url);
        }
      });
      return text;
    },
  };
}
