import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type {
  MonthlyPriceQuery,
  RegionalPriceRepository,
} from "../../domain/ports/regional-price-repository";
import {
  parseSisapMonthlyReportHtml,
  SisapReportFormatError,
} from "../mappers/sisap-monthly-report-html";

export const SISAP_MONTHLY_REPORT_URL =
  "http://sistemas.midagri.gob.pe/sisap/portal2/ciudades/resumenes/filtrar";
const SISAP_SOURCE = "MIDAGRI, SISAP";
const WHOLESALE_AND_RETAIL_AVERAGES = ["may_precio_prom", "min_precio_prom"];

type Dependencies = {
  httpClient: HttpClient;
};

export function createSisapRegionalPriceRepository({
  httpClient,
}: Dependencies): RegionalPriceRepository {
  return {
    async fetchMonthlyPrices(query) {
      const html = await httpClient.getText(buildMonthlyReportUrl(query));

      return {
        varieties: parseReport(html, query.months),
        provenance: createDataProvenance({
          source: SISAP_SOURCE,
          observedAt: query.today,
          retrievedAt: query.today,
          kind: "official",
        }),
      };
    },
  };
}

function buildMonthlyReportUrl({ regionCode, productCodes, months, today }: MonthlyPriceQuery) {
  const parameters = new URLSearchParams({ region: regionCode });
  WHOLESALE_AND_RETAIL_AVERAGES.forEach((variable) => parameters.append("variables[]", variable));
  parameters.append("fecha", formatSisapDate(today));
  uniqueValues(months.map((month) => String(month.year))).forEach((year) =>
    parameters.append("anios[]", year),
  );
  uniqueValues(months.map(formatSisapMonth)).forEach((month) =>
    parameters.append("meses[]", month),
  );
  productCodes.forEach((productCode) => parameters.append("productos[]", productCode));
  parameters.append("periodicidad", "mensual");
  parameters.append("__ajax_carga_final", "consulta");
  parameters.append("ajax", "true");
  return `${SISAP_MONTHLY_REPORT_URL}?${parameters.toString()}`;
}

function parseReport(html: string, months: readonly CalendarMonth[]) {
  try {
    return parseSisapMonthlyReportHtml(html, months);
  } catch (error) {
    if (error instanceof SisapReportFormatError) {
      throw new InvalidSourcePayloadError(SISAP_SOURCE, error.message);
    }
    throw error;
  }
}

function formatSisapDate({ year, month, day }: CalendarDate): string {
  return `${twoDigits(day)}/${twoDigits(month)}/${year}`;
}

function formatSisapMonth({ month }: CalendarMonth): string {
  return twoDigits(month);
}

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

function uniqueValues(values: string[]): string[] {
  return [...new Set(values)];
}
