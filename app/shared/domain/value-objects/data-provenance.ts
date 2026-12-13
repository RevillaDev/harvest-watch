import { type CalendarDate, countDaysBetween } from "./calendar-date";

export const DATA_KINDS = ["official", "model", "calculated"] as const;

export type DataKind = (typeof DATA_KINDS)[number];

export type DataProvenance = Readonly<{
  source: string;
  observedAt: CalendarDate;
  retrievedAt: CalendarDate;
  kind: DataKind;
}>;

export class InvalidDataProvenanceError extends Error {
  constructor(reason: string) {
    super(`Invalid data provenance: ${reason}`);
    this.name = "InvalidDataProvenanceError";
  }
}

export function createDataProvenance(input: DataProvenance): DataProvenance {
  const source = input.source.trim();
  if (source === "") {
    throw new InvalidDataProvenanceError("the source is empty");
  }
  return {
    source,
    observedAt: input.observedAt,
    retrievedAt: input.retrievedAt,
    kind: input.kind,
  };
}

type StalenessCheck = {
  today: CalendarDate;
  maxAgeInDays: number;
};

export function isDataStale(
  provenance: DataProvenance,
  { today, maxAgeInDays }: StalenessCheck,
): boolean {
  return countDaysBetween(provenance.observedAt, today) > maxAgeInDays;
}
