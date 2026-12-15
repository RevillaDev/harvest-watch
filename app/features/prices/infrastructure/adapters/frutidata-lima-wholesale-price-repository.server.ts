import type { Clock } from "~/shared/domain/ports/clock";
import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type {
  LimaWholesaleCrop,
  LimaWholesaleDailyPriceRepository,
  VarietyDailyPrices,
} from "../../domain/ports/lima-wholesale-daily-price-repository";
import {
  frutidataCropResponseSchema,
  frutidataDailyPointsSchema,
} from "../schemas/frutidata-crop-response.schema";

const FRUTIDATA_CROP_URL = "https://frutidata.agromercado.gob.pe/api/public/cultivos";
const FRUTIDATA_CROP_SLUGS: Record<LimaWholesaleCrop, string> = {
  potato: "papa",
  lemon: "limon",
};
const FRUTIDATA_SOURCE = "MIDAGRI, FrutiData (con datos de SISAP)";
const LIMA_WHOLESALE_CHART_TITLE = /mercados mayoristas de Lima Metropolitana \(S\/ kg\)/;

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createFrutidataLimaWholesalePriceRepository({
  httpClient,
  clock,
}: Dependencies): LimaWholesaleDailyPriceRepository {
  return {
    async fetchDailyPrices(crop) {
      const varieties = parseCropResponse(
        await httpClient.getText(`${FRUTIDATA_CROP_URL}/${FRUTIDATA_CROP_SLUGS[crop]}`),
      );
      const lastPricedDay = latestPricedDay(varieties);
      if (!lastPricedDay) {
        throw new InvalidSourcePayloadError(FRUTIDATA_SOURCE, "the chart has no price");
      }

      return {
        varieties,
        provenance: createDataProvenance({
          source: FRUTIDATA_SOURCE,
          observedAt: lastPricedDay,
          retrievedAt: clock.today(),
          kind: "official",
        }),
      };
    },
  };
}

function parseCropResponse(text: string): VarietyDailyPrices[] {
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new InvalidSourcePayloadError(FRUTIDATA_SOURCE, "the answer is not JSON");
  }
  const response = frutidataCropResponseSchema.safeParse(payload);
  if (!response.success) {
    throw new InvalidSourcePayloadError(FRUTIDATA_SOURCE, response.error.message);
  }

  const chart = Object.values(response.data.graficosPorCategoria)
    .flat()
    .find((candidate) => LIMA_WHOLESALE_CHART_TITLE.test(candidate.txt_titulo));
  if (!chart) {
    throw new InvalidSourcePayloadError(
      FRUTIDATA_SOURCE,
      "no chart of wholesale prices per kg in Lima",
    );
  }

  const points = frutidataDailyPointsSchema.safeParse(chart.data);
  if (!points.success) {
    throw new InvalidSourcePayloadError(FRUTIDATA_SOURCE, points.error.message);
  }

  const daysByVariety = new Map<string, VarietyDailyPrices["days"][number][]>();
  for (const point of points.data) {
    const days = daysByVariety.get(point.txt_nombre_serie) ?? [];
    days.push({ date: point.txt_etiqueta_valor, pricePerKilogram: point.can_valor });
    daysByVariety.set(point.txt_nombre_serie, days);
  }
  return [...daysByVariety].map(([varietyName, days]) => ({
    varietyName,
    days: withoutMisplacedRepeatedDates(days).sort(
      (first, second) => dayNumber(first.date) - dayNumber(second.date),
    ),
  }));
}

// FrutiData published 12 Feb 2026 as "12/12/26" between 11 and 13 Feb (2026-12-14), so the date
// appears twice. The copy that is not between its neighbours is dropped rather than guessed.
function withoutMisplacedRepeatedDates(
  days: readonly VarietyDailyPrices["days"][number][],
): VarietyDailyPrices["days"][number][] {
  const timesSeen = new Map<number, number>();
  for (const { date } of days) {
    timesSeen.set(dayNumber(date), (timesSeen.get(dayNumber(date)) ?? 0) + 1);
  }
  return days.filter((day, index) => {
    const current = dayNumber(day.date);
    if ((timesSeen.get(current) ?? 0) < 2) {
      return true;
    }
    const previous = days[index - 1];
    const next = days[index + 1];
    return (
      (!previous || dayNumber(previous.date) < current) && (!next || current < dayNumber(next.date))
    );
  });
}

function latestPricedDay(varieties: readonly VarietyDailyPrices[]): CalendarDate | null {
  return varieties
    .flatMap((variety) => variety.days)
    .filter((day) => day.pricePerKilogram !== null)
    .reduce<CalendarDate | null>(
      (latest, { date }) =>
        latest === null || dayNumber(date) > dayNumber(latest) ? date : latest,
      null,
    );
}

function dayNumber({ year, month, day }: CalendarDate): number {
  return year * 10_000 + month * 100 + day;
}
