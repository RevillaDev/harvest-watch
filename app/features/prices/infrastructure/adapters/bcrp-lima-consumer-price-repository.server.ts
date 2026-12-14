import type { Clock } from "~/shared/domain/ports/clock";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type {
  LimaConsumerPriceRepository,
  MonthlyConsumerPrices,
} from "../../domain/ports/lima-consumer-price-repository";
import { bcrpSeriesResponseSchema } from "../schemas/bcrp-series-response.schema";

const BCRP_SERIES_API = "https://estadisticas.bcrp.gob.pe/estadisticas/series/api";
const BCRP_SOURCE = "BCRP, BCRPData";

const LIMA_CONSUMER_PRICE_SERIES = [
  { code: "PN01273PM", expectedName: "(var% 12 meses) - IPC" },
  { code: "PN39445PM", expectedName: "IPC Alimentos y Bebidas" },
] as const;

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createBcrpLimaConsumerPriceRepository({
  httpClient,
  clock,
}: Dependencies): LimaConsumerPriceRepository {
  return {
    async fetchMonthlyConsumerPrices({ from, until }) {
      const text = await httpClient.getText(seriesUrl(from, until));
      const months = parseSeriesResponse(text);
      const lastMonth = months.at(-1);
      if (!lastMonth) {
        throw new InvalidSourcePayloadError(BCRP_SOURCE, "the series have no month");
      }

      return {
        months,
        provenance: createDataProvenance({
          source: BCRP_SOURCE,
          observedAt: lastDayOf(lastMonth.month),
          retrievedAt: clock.today(),
          kind: "official",
        }),
      };
    },
  };
}

function seriesUrl(from: CalendarMonth, until: CalendarMonth): string {
  const codes = LIMA_CONSUMER_PRICE_SERIES.map(({ code }) => code).join("-");
  return `${BCRP_SERIES_API}/${codes}/json/${from.year}-${from.month}/${until.year}-${until.month}`;
}

function parseSeriesResponse(text: string): MonthlyConsumerPrices[] {
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new InvalidSourcePayloadError(BCRP_SOURCE, "the answer is not JSON");
  }
  const response = bcrpSeriesResponseSchema.safeParse(payload);
  if (!response.success) {
    throw new InvalidSourcePayloadError(BCRP_SOURCE, response.error.message);
  }

  const { config, periods } = response.data;
  const isInRequestedOrder =
    config.series.length === LIMA_CONSUMER_PRICE_SERIES.length &&
    LIMA_CONSUMER_PRICE_SERIES.every(({ expectedName }, index) =>
      config.series[index].name.endsWith(expectedName),
    );
  if (!isInRequestedOrder) {
    throw new InvalidSourcePayloadError(BCRP_SOURCE, "the series are not the requested ones");
  }

  return periods.map(
    ({ name, values: [twelveMonthInflationPercentage, foodAndBeveragesIndex] }) => ({
      month: name,
      twelveMonthInflationPercentage: twelveMonthInflationPercentage ?? null,
      foodAndBeveragesIndex: foodAndBeveragesIndex ?? null,
    }),
  );
}

function lastDayOf({ year, month }: CalendarMonth) {
  return { year, month, day: new Date(Date.UTC(year, month, 0)).getUTCDate() };
}
