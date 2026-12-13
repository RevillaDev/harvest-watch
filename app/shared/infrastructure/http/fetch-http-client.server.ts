import { type HttpClient, HttpRequestError } from "./http-client";

const DEFAULT_TIMEOUT_IN_MILLISECONDS = 15_000;

type FetchHttpClientOptions = {
  timeoutInMilliseconds?: number;
};

export function createFetchHttpClient({
  timeoutInMilliseconds = DEFAULT_TIMEOUT_IN_MILLISECONDS,
}: FetchHttpClientOptions = {}): HttpClient {
  return {
    async getText(url) {
      const response = await fetch(url, { signal: AbortSignal.timeout(timeoutInMilliseconds) });
      if (!response.ok) {
        throw new HttpRequestError(url, response.status);
      }
      return response.text();
    },
  };
}
