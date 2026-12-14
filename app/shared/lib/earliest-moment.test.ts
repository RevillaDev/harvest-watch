import { describe, expect, it } from "vitest";

import { findEarliestMoment } from "./earliest-moment";

describe("findEarliestMoment", () => {
  it("gives the earliest of the known moments", () => {
    expect(findEarliestMoment([3_000, null, 1_000, 2_000])).toBe(1_000);
  });

  it("gives null when no moment is known", () => {
    expect(findEarliestMoment([null, null])).toBeNull();
    expect(findEarliestMoment([])).toBeNull();
  });
});
