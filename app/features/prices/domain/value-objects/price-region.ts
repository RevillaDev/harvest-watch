export type PriceRegion = Readonly<{ code: string; name: string }>;

export const PRICE_REGIONS: readonly PriceRegion[] = [
  { code: "010000", name: "Amazonas" },
  { code: "020000", name: "Áncash" },
  { code: "030000", name: "Apurímac" },
  { code: "030201", name: "Andahuaylas" },
  { code: "040000", name: "Arequipa" },
  { code: "050000", name: "Ayacucho" },
  { code: "060000", name: "Cajamarca" },
  { code: "060401", name: "Chota" },
  { code: "060801", name: "Jaén" },
  { code: "070000", name: "Callao" },
  { code: "080000", name: "Cusco" },
  { code: "090000", name: "Huancavelica" },
  { code: "100000", name: "Huánuco" },
  { code: "110000", name: "Ica" },
  { code: "120000", name: "Junín" },
  { code: "130000", name: "La Libertad" },
  { code: "140000", name: "Lambayeque" },
  { code: "150000", name: "Lima" },
  { code: "160000", name: "Loreto" },
  { code: "170000", name: "Madre de Dios" },
  { code: "180000", name: "Moquegua" },
  { code: "190000", name: "Pasco" },
  { code: "200000", name: "Piura" },
  { code: "210000", name: "Puno" },
  { code: "220000", name: "San Martín" },
  { code: "230000", name: "Tacna" },
  { code: "240000", name: "Tumbes" },
  { code: "250000", name: "Ucayali" },
];

export const DEPARTMENT_PRICE_REGION_CODES: readonly string[] = PRICE_REGIONS.map(
  (region) => region.code,
).filter((code) => code.endsWith("0000"));

export const ALL_PRICE_REGIONS_SEARCH_VALUE = "todas";

export const DEFAULT_PRICE_REGION: PriceRegion = { code: "150000", name: "Lima" };

export function resolvePriceRegion(code: string | null): PriceRegion {
  return PRICE_REGIONS.find((region) => region.code === code) ?? DEFAULT_PRICE_REGION;
}
