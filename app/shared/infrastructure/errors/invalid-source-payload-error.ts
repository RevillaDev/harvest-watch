export class InvalidSourcePayloadError extends Error {
  readonly source: string;

  constructor(source: string, reason: string) {
    super(`Invalid payload from ${source}: ${reason}`);
    this.name = "InvalidSourcePayloadError";
    this.source = source;
  }
}
