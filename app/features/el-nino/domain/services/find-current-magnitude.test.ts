import { describe, expect, it } from "vitest";

import type { MagnitudeOutlookPeriod } from "../entities/enfen-communique";
import { findCurrentMagnitude, findExpectedEnd } from "./find-current-magnitude";

const DECEMBER_2026 = { year: 2026, month: 12 };

const OUTLOOK: readonly MagnitudeOutlookPeriod[] = [
  {
    from: { year: 2026, month: 12 },
    until: { year: 2026, month: 12 },
    magnitude: "extraordinaria",
  },
  { from: { year: 2027, month: 1 }, until: { year: 2027, month: 2 }, magnitude: "extraordinaria" },
  { from: { year: 2027, month: 3 }, until: { year: 2027, month: 5 }, magnitude: "fuerte" },
];

describe("findCurrentMagnitude", () => {
  it("gives the magnitude of the period that holds the month", () => {
    expect(findCurrentMagnitude(OUTLOOK, { year: 2027, month: 4 })).toEqual({
      magnitude: "fuerte",
      until: { year: 2027, month: 5 },
    });
  });

  it("runs until the last following period with the same magnitude", () => {
    expect(findCurrentMagnitude(OUTLOOK, DECEMBER_2026)).toEqual({
      magnitude: "extraordinaria",
      until: { year: 2027, month: 2 },
    });
  });

  it("stops at a gap between periods", () => {
    const outlookWithGap: readonly MagnitudeOutlookPeriod[] = [
      OUTLOOK[0],
      {
        from: { year: 2027, month: 2 },
        until: { year: 2027, month: 3 },
        magnitude: "extraordinaria",
      },
    ];

    expect(findCurrentMagnitude(outlookWithGap, DECEMBER_2026)).toEqual({
      magnitude: "extraordinaria",
      until: { year: 2026, month: 12 },
    });
  });

  it("gives nothing when no period holds the month", () => {
    expect(findCurrentMagnitude(OUTLOOK, { year: 2026, month: 11 })).toBeNull();
    expect(findCurrentMagnitude([], DECEMBER_2026)).toBeNull();
  });
});

describe("findExpectedEnd", () => {
  it("gives the last month the outlook covers", () => {
    expect(findExpectedEnd(OUTLOOK)).toEqual({ year: 2027, month: 5 });
  });

  it("gives nothing without an outlook", () => {
    expect(findExpectedEnd([])).toBeNull();
  });
});
