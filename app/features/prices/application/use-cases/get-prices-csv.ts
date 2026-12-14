import { writeCsvDocument } from "~/shared/application/csv-document";
import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { PricesPageScreen } from "./get-prices-page";
import type { VarietyPriceRow } from "./get-regional-prices";

export type PricesCsv = Readonly<{ fileName: string; content: string }>;

type PricesSelection = {
  regionCode: string | null;
  foodCode: string | null;
  marketLevel: string | null;
  today: CalendarDate;
};

type Dependencies = {
  getPricesPage: (selection: PricesSelection) => Promise<PricesPageScreen>;
};

const CALCULATED_FROM_OFFICIAL = "Calculado por Harvest Watch a partir de dato oficial";

const MARKET_LEVEL_LABELS: Record<VarietyPriceRow["marketLevel"], string> = {
  wholesale: "Mayorista",
  retail: "Minorista",
};

const RISK_LEVEL_LABELS: Record<NonNullable<VarietyPriceRow["riskLevel"]>, string> = {
  "very-high": "Muy alto",
  high: "Alto",
  watch: "Vigilar",
  stable: "Estable",
};

export function makeGetPricesCsv({ getPricesPage }: Dependencies) {
  return async function getPricesCsv(selection: PricesSelection): Promise<PricesCsv | null> {
    const pricesPage = await getPricesPage(selection);
    const table = csvTableOf(pricesPage);
    if (!table) {
      return null;
    }

    const { months, rows, provenance } = table;
    const consultedOn = formatIsoDate(provenance.retrievedAt);
    const header = [
      "Región",
      "Alimento",
      "Código de variedad",
      "Variedad",
      "Mercado",
      "Unidad publicada",
      "Kg por unidad",
      ...months.map(
        (month, index) =>
          `Precio por kg ${formatIsoMonth(month)}${index === months.length - 1 ? " (en curso)" : ""}`,
      ),
      "Variación % frente al mes anterior",
      "Riesgo de alza",
      "Fuente",
      "Fecha de consulta",
      "Tipo de dato",
    ];
    const lines = rows.map(({ regionName, foodName, row }) => [
      regionName,
      foodName,
      row.varietyCode,
      row.varietyName,
      MARKET_LEVEL_LABELS[row.marketLevel],
      row.publishedUnit.name,
      String(row.publishedUnit.kilograms),
      ...row.pricesPerKilogram.map(formatOptionalNumber),
      formatOptionalNumber(row.variationPercentage),
      row.riskLevel === null ? "" : RISK_LEVEL_LABELS[row.riskLevel],
      provenance.source,
      consultedOn,
      CALCULATED_FROM_OFFICIAL,
    ]);

    return {
      fileName: `precios-${slugOf(table.name)}-${formatIsoDate(selection.today)}.csv`,
      content: writeCsvDocument([header, ...lines]),
    };
  };
}

type CsvTable = Readonly<{
  name: string;
  months: readonly CalendarMonth[];
  rows: readonly Readonly<{ regionName: string; foodName: string; row: VarietyPriceRow }>[];
  provenance: DataProvenance;
}>;

function csvTableOf(pricesPage: PricesPageScreen): CsvTable | null {
  if (pricesPage.view === "all-regions") {
    if (pricesPage.foodAcrossRegions.status !== "available") {
      return null;
    }
    const { food, months, rows, provenance } = pricesPage.foodAcrossRegions.data;
    return {
      name: `${food.foodName} todas las regiones`,
      months,
      rows: rows.map((row) => ({ regionName: row.regionName, foodName: food.foodName, row })),
      provenance,
    };
  }

  const { region, regionalPrices } = pricesPage;
  if (regionalPrices.status === "unavailable") {
    return null;
  }
  const { months, foods, provenance } = regionalPrices.data;
  return {
    name: region.name,
    months,
    rows: foods.flatMap((food) =>
      food.rows.map((row) => ({ regionName: region.name, foodName: food.foodName, row })),
    ),
    provenance,
  };
}

function formatOptionalNumber(value: number | null): string {
  return value === null ? "" : value.toFixed(2);
}

function formatIsoMonth({ year, month }: CalendarMonth): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function formatIsoDate({ year, month, day }: CalendarDate): string {
  return `${formatIsoMonth({ year, month })}-${String(day).padStart(2, "0")}`;
}

function slugOf(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
