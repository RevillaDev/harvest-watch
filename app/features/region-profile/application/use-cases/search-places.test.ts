import { describe, expect, it } from "vitest";

import type {
  UbigeoDistrict,
  UbigeoPlaceRepository,
} from "../../domain/ports/ubigeo-place-repository";
import { makeSearchPlaces } from "./search-places";

function district(
  code: string,
  departmentName: string,
  provinceName: string,
  districtName: string,
): UbigeoDistrict {
  return { code, departmentName, provinceName, districtName };
}

const DISTRICTS: readonly UbigeoDistrict[] = [
  district("020101", "ANCASH", "HUARAZ", "HUARAZ"),
  district("150501", "LIMA", "CAÑETE", "SAN VICENTE DE CAÑETE"),
  district("200101", "PIURA", "PIURA", "PIURA"),
  district("200104", "PIURA", "PIURA", "CASTILLA"),
  district("200115", "PIURA", "PIURA", "VEINTISEIS DE OCTUBRE"),
  district("200601", "PIURA", "SULLANA", "SULLANA"),
  district("200605", "PIURA", "SULLANA", "MARCAVELICA"),
  district("120609", "JUNIN", "SATIPO", "VIZCATÁN DEL ENE"),
];

const repository: UbigeoPlaceRepository = {
  fetchDistricts: async () => ({
    districts: DISTRICTS,
    provenance: {
      source: "INEI, Ubigeos 2022",
      observedAt: { year: 2023, month: 9, day: 6 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "official",
    },
  }),
};

const searchPlaces = makeSearchPlaces({ ubigeoPlaceRepository: repository, maximumResults: 3 });

describe("searchPlaces", () => {
  it("finds districts and provinces by name and leads to the ficha regional", async () => {
    expect(await searchPlaces({ query: "marca" })).toEqual([
      {
        label: "Marcavelica",
        category: "Distrito · Sullana, Piura",
        href: "/ficha-regional?region=20&provincia=2006&distrito=200605",
      },
    ]);
    expect(await searchPlaces({ query: "Sullana" })).toEqual([
      {
        label: "Sullana",
        category: "Provincia · Piura",
        href: "/ficha-regional?region=20&provincia=2006",
      },
      {
        label: "Sullana",
        category: "Distrito · Sullana, Piura",
        href: "/ficha-regional?region=20&provincia=2006&distrito=200601",
      },
    ]);
  });

  it("ignores case and accents, and writes the region with its accents", async () => {
    expect((await searchPlaces({ query: "cañete" })).map((entry) => entry.category)).toEqual([
      "Provincia · Lima",
      "Distrito · Cañete, Lima",
    ]);
    expect(await searchPlaces({ query: "vizcatan" })).toEqual([
      {
        label: "Vizcatán del Ene",
        category: "Distrito · Satipo, Junín",
        href: "/ficha-regional?region=12&provincia=1206&distrito=120609",
      },
    ]);
    expect((await searchPlaces({ query: "HUARAZ" }))[0]?.category).toBe("Provincia · Áncash");
  });

  it("puts the names that start with the query first, and keeps only a few", async () => {
    expect(await searchPlaces({ query: "o" })).toEqual([]);

    const piura = await searchPlaces({ query: "piura" });
    expect(piura.map((entry) => `${entry.label} (${entry.category})`)).toEqual([
      "Piura (Provincia · Piura)",
      "Piura (Distrito · Piura, Piura)",
    ]);

    const withDe = await searchPlaces({ query: "de" });
    expect(withDe.map((entry) => entry.label)).toEqual([
      "San Vicente de Cañete",
      "Veintiseis de Octubre",
      "Vizcatán del Ene",
    ]);
  });

  it("finds nothing when the list cannot be read", async () => {
    const failing = makeSearchPlaces({
      ubigeoPlaceRepository: {
        fetchDistricts: async () => {
          throw new Error("bad record");
        },
      },
      maximumResults: 3,
    });

    expect(await failing({ query: "piura" })).toEqual([]);
  });
});
