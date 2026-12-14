import { type HttpClient, HttpRequestError } from "./http-client";

const DEFAULT_TIMEOUT_IN_MILLISECONDS = 15_000;
const DEFAULT_CHARSET = "utf-8";
const CHARSET_PATTERN = /charset=["']?([\w-]+)/i;

type FetchHttpClientOptions = {
  timeoutInMilliseconds?: number;
  clientName?: string;
};

export function createFetchHttpClient({
  timeoutInMilliseconds = DEFAULT_TIMEOUT_IN_MILLISECONDS,
  clientName,
}: FetchHttpClientOptions = {}): HttpClient {
  const headers = clientName ? { "User-Agent": clientName } : undefined;

  return {
    async getText(url, { fallbackCharset = DEFAULT_CHARSET } = {}) {
      const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(timeoutInMilliseconds),
      });
      if (!response.ok) {
        throw new HttpRequestError(url, response.status);
      }
      const charset = declaredCharset(response.headers.get("Content-Type")) ?? fallbackCharset;
      return new TextDecoder(charset).decode(await response.arrayBuffer());
    },
  };
}

function declaredCharset(contentType: string | null): string | null {
  return CHARSET_PATTERN.exec(contentType ?? "")?.[1] ?? null;
}
