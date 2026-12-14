export type ScreenBlock<Data> =
  Readonly<{ status: "available"; data: Data }> | Readonly<{ status: "unavailable" }>;
