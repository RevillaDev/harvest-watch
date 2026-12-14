import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";

import type {
  MarketLevel,
  PublishedUnit,
  VarietyMonthlyPrices,
} from "../../domain/ports/regional-price-repository";
import {
  sisapPriceTextSchema,
  sisapUnitSchema,
  sisapYearTextSchema,
} from "../schemas/sisap-variety-prices.schema";

export class SisapReportFormatError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "SisapReportFormatError";
  }
}

// SISAP answers this exact page when the query has no data (Apurímac, 2026-12-14). Under load it
// answers other pages with the same class and no report (Cajamarca, 889 bytes), which are failures.
const NO_DATA_MESSAGE =
  "<p class=mensajeDeError>EL SISTEMA sugiere para este reporte:<br/><br/>1. Verificar y/o cambiar la fecha seleccionada.<br/>2. Revisar los productos y variables seleccionados.<br/>3. Considerar del menu herramientas, la opci&oacute;n elegida.</p>";
const ROW_PATTERN = /<tr class=(encabezado|contenido)>([\s\S]*?)<\/tr>/g;
const CELL_START_PATTERN = /<td\b[^>]*>/;
const VARIETY_CODE_PATTERN = /^\d{6}$/;
const KILOGRAM_UNIT_NAME = "kilogramo";

const MARKET_LEVEL_BY_LABEL: Record<string, MarketLevel> = {
  "May. prom.": "wholesale",
  "Min. prom.": "retail",
};

const MONTH_BY_LABEL: Record<string, number> = {
  ene: 1,
  feb: 2,
  mar: 3,
  abr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  ago: 8,
  set: 9,
  sep: 9,
  oct: 10,
  nov: 11,
  dic: 12,
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  lt: "<",
  gt: ">",
  nbsp: " ",
  aacute: "á",
  eacute: "é",
  iacute: "í",
  oacute: "ó",
  uacute: "ú",
  uuml: "ü",
  ntilde: "ñ",
  Aacute: "Á",
  Eacute: "É",
  Iacute: "Í",
  Oacute: "Ó",
  Uacute: "Ú",
  Uuml: "Ü",
  Ntilde: "Ñ",
};

type PricesByUnit = {
  unit: PublishedUnit;
  priceByMonthKey: Map<string, number | null>;
};

type VarietyLevelPrices = {
  varietyCode: string;
  varietyName: string;
  marketLevel: MarketLevel;
  pricesByUnit: PricesByUnit[];
};

export function parseSisapMonthlyReportHtml(
  html: string,
  months: readonly CalendarMonth[],
): VarietyMonthlyPrices[] {
  if (!html.includes("<table")) {
    if (html.trim() === NO_DATA_MESSAGE) {
      return [];
    }
    throw new SisapReportFormatError("SISAP answered a page without the report");
  }

  const rows = [...html.matchAll(ROW_PATTERN)].map(([, kind, content]) => ({
    kind,
    cells: readCells(content ?? ""),
  }));
  const headerRow = rows.find((row) => row.kind === "encabezado");
  if (!headerRow) {
    throw new SisapReportFormatError("the report table is missing");
  }

  const monthColumns = readMonthColumns(headerRow.cells);
  const pricesByVarietyLevel = new Map<string, VarietyLevelPrices>();
  let currentVariety: { code: string; name: string } | null = null;
  let currentUnit: PublishedUnit | null = null;

  for (const { cells } of rows.filter((row) => row.kind === "contenido")) {
    const [firstCell = "", secondCell = "", thirdCell = "", yearCell = "", labelCell = ""] = cells;

    if (VARIETY_CODE_PATTERN.test(firstCell)) {
      currentVariety = { code: firstCell, name: secondCell };
      currentUnit = null;
      continue;
    }
    if (firstCell === "" && secondCell !== "" && thirdCell !== "") {
      currentUnit = parseUnit(secondCell, thirdCell);
      continue;
    }

    const marketLevel = MARKET_LEVEL_BY_LABEL[labelCell];
    if (!marketLevel || !currentVariety || !currentUnit) {
      throw new SisapReportFormatError(`unexpected row: ${cells.join(" | ")}`);
    }
    const year = parseYear(yearCell);
    const entry = entryFor(pricesByVarietyLevel, currentVariety, marketLevel);
    const pricesForUnit = pricesForUnitOf(entry, currentUnit);
    monthColumns.forEach(({ month, cellIndex }) => {
      pricesForUnit.priceByMonthKey.set(monthKey({ year, month }), parsePrice(cells[cellIndex]));
    });
  }

  return [...pricesByVarietyLevel.values()].map((entry) => toVarietyMonthlyPrices(entry, months));
}

function readCells(rowContent: string): string[] {
  return rowContent
    .split(CELL_START_PATTERN)
    .slice(1)
    .map((cell) => decodeEntities(cell.replace(/<[^>]*>/g, "")).trim());
}

function decodeEntities(text: string): string {
  return text.replace(/&(#\d+|[a-zA-Z]+);/g, (entity, name: string) => {
    if (name.startsWith("#")) {
      return String.fromCodePoint(Number(name.slice(1)));
    }
    return NAMED_ENTITIES[name] ?? entity;
  });
}

function readMonthColumns(headerCells: string[]): { month: number; cellIndex: number }[] {
  const yearlyColumnIndex = headerCells.indexOf("Anual");
  if (yearlyColumnIndex === -1) {
    throw new SisapReportFormatError("the report has no month columns");
  }
  return headerCells.slice(yearlyColumnIndex + 1).map((label, offset) => {
    const month = MONTH_BY_LABEL[label.toLowerCase()];
    if (!month) {
      throw new SisapReportFormatError(`unknown month column "${label}"`);
    }
    return { month, cellIndex: yearlyColumnIndex + 1 + offset };
  });
}

function parseUnit(name: string, kilogramsText: string): PublishedUnit {
  const result = sisapUnitSchema.safeParse({ name, kilograms: kilogramsText });
  if (!result.success) {
    throw new SisapReportFormatError(`invalid unit "${name}" of ${kilogramsText} kg`);
  }
  return result.data;
}

function parseYear(text: string): number {
  const result = sisapYearTextSchema.safeParse(text);
  if (!result.success) {
    throw new SisapReportFormatError(`invalid year "${text}"`);
  }
  return result.data;
}

function parsePrice(text: string | undefined): number | null {
  const result = sisapPriceTextSchema.safeParse(text ?? "");
  if (!result.success) {
    throw new SisapReportFormatError(`invalid price "${text}"`);
  }
  return result.data;
}

function entryFor(
  pricesByVarietyLevel: Map<string, VarietyLevelPrices>,
  variety: { code: string; name: string },
  marketLevel: MarketLevel,
): VarietyLevelPrices {
  const key = `${variety.code}:${marketLevel}`;
  const existing = pricesByVarietyLevel.get(key);
  if (existing) {
    return existing;
  }
  const created: VarietyLevelPrices = {
    varietyCode: variety.code,
    varietyName: variety.name,
    marketLevel,
    pricesByUnit: [],
  };
  pricesByVarietyLevel.set(key, created);
  return created;
}

function pricesForUnitOf(entry: VarietyLevelPrices, unit: PublishedUnit): PricesByUnit {
  const existing = entry.pricesByUnit.find(
    (pricesByUnit) =>
      pricesByUnit.unit.name === unit.name && pricesByUnit.unit.kilograms === unit.kilograms,
  );
  if (existing) {
    return existing;
  }
  const created: PricesByUnit = { unit, priceByMonthKey: new Map() };
  entry.pricesByUnit.push(created);
  return created;
}

function toVarietyMonthlyPrices(
  entry: VarietyLevelPrices,
  months: readonly CalendarMonth[],
): VarietyMonthlyPrices {
  const chosen =
    entry.pricesByUnit.find(
      (pricesByUnit) => pricesByUnit.unit.name.toLowerCase() === KILOGRAM_UNIT_NAME,
    ) ?? entry.pricesByUnit[0];
  if (!chosen) {
    throw new SisapReportFormatError(`no unit for ${entry.varietyCode}`);
  }

  return {
    varietyCode: entry.varietyCode,
    varietyName: entry.varietyName,
    marketLevel: entry.marketLevel,
    unit: chosen.unit,
    monthlyPrices: months.map((month) => ({
      month,
      price: chosen.priceByMonthKey.get(monthKey(month)) ?? null,
    })),
  };
}

function monthKey({ year, month }: CalendarMonth): string {
  return `${year}-${month}`;
}
