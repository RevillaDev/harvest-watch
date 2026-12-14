export type GetTextOptions = Readonly<{
  fallbackCharset?: string;
}>;

export interface HttpClient {
  getText(url: string, options?: GetTextOptions): Promise<string>;
}

export class HttpRequestError extends Error {
  readonly url: string;
  readonly status: number;

  constructor(url: string, status: number) {
    super(`Request to ${url} failed with status ${status}`);
    this.name = "HttpRequestError";
    this.url = url;
    this.status = status;
  }
}
