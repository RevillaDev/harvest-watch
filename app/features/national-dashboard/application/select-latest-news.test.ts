import { describe, expect, it } from "vitest";

import { type NewsItem, selectLatestNews } from "./select-latest-news";

const TODAY = { year: 2026, month: 12, day: 15 };
const PROVENANCE = {
  source: "MIDAGRI, FrutiData (con datos de SISAP)",
  observedAt: TODAY,
  retrievedAt: TODAY,
  kind: "calculated" as const,
};

function priceItem(id: string, month: number, day: number): NewsItem {
  return {
    type: "lima-yearly-high",
    id,
    date: { year: 2026, month, day },
    foodName: id,
    pricePerKilogram: 1,
    provenance: PROVENANCE,
  };
}

describe("selectLatestNews", () => {
  it("keeps the items of the last 14 days and later ones, newest first, up to the maximum", () => {
    const latestNews = selectLatestNews({
      sources: [
        {
          status: "available",
          sourceName: "MIDAGRI (FrutiData)",
          items: [
            priceItem("1 dic", 12, 1),
            priceItem("2 dic", 12, 2),
            priceItem("11 dic", 12, 11),
            priceItem("14 abr", 4, 14),
          ],
        },
        {
          status: "available",
          sourceName: "CENEPRED",
          items: [priceItem("18 dic", 12, 18), priceItem("15 dic", 12, 15)],
        },
      ],
      today: TODAY,
      windowInDays: 14,
      maximumItems: 3,
    });

    expect(latestNews).toEqual({
      windowInDays: 14,
      items: [
        expect.objectContaining({ id: "18 dic" }),
        expect.objectContaining({ id: "15 dic" }),
        expect.objectContaining({ id: "11 dic" }),
      ],
      unavailableSourceNames: [],
    });
  });

  it("names the sources that could not be read", () => {
    const latestNews = selectLatestNews({
      sources: [
        { status: "unavailable", sourceName: "CENEPRED" },
        { status: "available", sourceName: "MIDAGRI (FrutiData)", items: [] },
      ],
      today: TODAY,
      windowInDays: 14,
      maximumItems: 8,
    });

    expect(latestNews).toEqual({
      windowInDays: 14,
      items: [],
      unavailableSourceNames: ["CENEPRED"],
    });
  });
});
