import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";

import type { PricesScreen } from "./get-prices-screen";
import type { VarietyPriceRow } from "./get-regional-prices";

export type PricesCsv = Readonly<{ fileName: string; content: string }>;

type PricesSelection = {
  regionCode: string | null;
  foodCode: string | null;
  marketLevel: string | null;
  today: CalendarDate;
};

type Dependencies = {
  getPricesScreen: (selection: PricesSelection) => Promise<PricesScreen>;
};

const BYTE_ORDER_MARK = "\uFEFF";
const LINE_BREAK = "\r\n";
const CALCULATED_FROM_OFFICIAL = "Calculado por Harvest Watch a partir de dato oficial";

const MARKET_LEVEL_LABELS: Record<VarietyPriceRow["marketLevel"], string> = {
  wholesale: "Mayorista",
  retail: "Minorista",
};

export function makeGetPricesCsv({ getPricesScreen }: Dependencies) {
  return async function getPricesCsv(selection: PricesSelection): Promise<PricesCsv | null> {
    const { region, regionalPrices } = await getPricesScreen(selection);
    if (regionalPrices.status === "unavailable") {
      return null;
    }

    const { months, foods, provenance } = regionalPrices.data;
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
      "Fuente",
      "Fecha de consulta",
      "Tipo de dato",
    ];
    const lines = foods.flatMap((food) =>
      food.rows.map((row) => [
        region.name,
        food.foodName,
        row.varietyCode,
        row.varietyName,
        MARKET_LEVEL_LABELS[row.marketLevel],
        row.publishedUnit.name,
        String(row.publishedUnit.kilograms),
        ...row.pricesPerKilogram.map(formatOptionalNumber),
        formatOptionalNumber(row.variationPercentage),
        provenance.source,
        consultedOn,
        CALCULATED_FROM_OFFICIAL,
      ]),
    );

    return {
      fileName: `precios-${slugOf(region.name)}-${formatIsoDate(selection.today)}.csv`,
      content:
        BYTE_ORDER_MARK +
        [header, ...lines].map((fields) => fields.map(escapeField).join(",")).join(LINE_BREAK) +
        LINE_BREAK,
    };
  };
}

function formatOptionalNumber(value: number | null): string {
  return value === null ? "" : value.toFixed(2);
}

function escapeField(field: string): string {
  return /[",\r\n]/.test(field) ? `"${field.replaceAll('"', '""')}"` : field;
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
