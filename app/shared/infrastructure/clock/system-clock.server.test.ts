// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";

import { createSystemClock } from "./system-clock.server";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createSystemClock", () => {
  it("gives today's date in Peru, even when it is already tomorrow in UTC", () => {
    vi.setSystemTime(new Date("2026-12-14T03:00:00Z"));

    expect(createSystemClock().today()).toEqual(parseCalendarDate("2026-12-13"));
  });

  it("moves to the next day at midnight in Peru", () => {
    vi.setSystemTime(new Date("2026-12-14T05:00:00Z"));

    expect(createSystemClock().today()).toEqual(parseCalendarDate("2026-12-14"));
  });
});
