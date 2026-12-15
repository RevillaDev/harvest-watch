import { describe, expect, it } from "vitest";

import type {
  UbigeoDistrict,
  UbigeoPlaceRepository,
} from "../../domain/ports/ubigeo-place-repository";
import { makeGetRegionPlaces } from "./get-region-places";

const INEI = {
  source: "INEI, Ubigeos 2022",
  observedAt: { year: 2023, month: 9, day: 6 },
  retrievedAt: { year: 2026, month: 12, day: 14 },
  kind: "official" as const,
};

function district(code: string, provinceName: string, districtName: string): UbigeoDistrict {
  return { code, departmentName: "PIURA", provinceName, districtName };
}

const DISTRICTS: readonly UbigeoDistrict[] = [
  district("200101", "PIURA", "PIURA"),
  district("200104", "PIURA", "CASTILLA"),
  district("200601", "SULLANA", "SULLANA"),
  district("200602", "SULLANA", "BELLAVISTA"),
  { code: "150101", departmentName: "LIMA", provinceName: "LIMA", districtName: "LIMA" },
];

const repository: UbigeoPlaceRepository = {
  fetchDistricts: async () => ({ districts: DISTRICTS, provenance: INEI }),
};

const getRegionPlaces = makeGetRegionPlaces({ ubigeoPlaceRepository: repository });

describe("getRegionPlaces", () => {
  it("lists the provinces of the region by name, and looks at the whole region", async () => {
    expect(
      await getRegionPlaces({ departmentCode: "20", provinceCode: null, districtCode: null }),
    ).toEqual({
      areaCode: "20",
      choices: {
        status: "available",
        data: {
          provinces: [
            { code: "2001", name: "PIURA" },
            { code: "2006", name: "SULLANA" },
          ],
          province: null,
          districts: [],
          district: null,
          provenance: INEI,
        },
      },
    });
  });

  it("lists the districts of the chosen province and looks at that province", async () => {
    const places = await getRegionPlaces({
      departmentCode: "20",
      provinceCode: "2006",
      districtCode: null,
    });

    expect(places.areaCode).toBe("2006");
    if (places.choices.status !== "available") throw new Error("expected places");
    expect(places.choices.data.province).toEqual({ code: "2006", name: "SULLANA" });
    expect(places.choices.data.districts).toEqual([
      { code: "200602", name: "BELLAVISTA" },
      { code: "200601", name: "SULLANA" },
    ]);
  });

  it("looks at the chosen district of the chosen province", async () => {
    const places = await getRegionPlaces({
      departmentCode: "20",
      provinceCode: "2001",
      districtCode: "200104",
    });

    expect(places.areaCode).toBe("200104");
    if (places.choices.status !== "available") throw new Error("expected places");
    expect(places.choices.data.district).toEqual({ code: "200104", name: "CASTILLA" });
  });

  it("ignores a province of another region and a district of another province", async () => {
    const otherRegion = await getRegionPlaces({
      departmentCode: "20",
      provinceCode: "1501",
      districtCode: "150101",
    });
    const otherProvince = await getRegionPlaces({
      departmentCode: "20",
      provinceCode: "2001",
      districtCode: "200601",
    });
    const withoutProvince = await getRegionPlaces({
      departmentCode: "20",
      provinceCode: null,
      districtCode: "200104",
    });

    expect(otherRegion.areaCode).toBe("20");
    expect(otherProvince.areaCode).toBe("2001");
    expect(withoutProvince.areaCode).toBe("20");
  });

  it("looks at the whole region without choices when the list cannot be read", async () => {
    const failing = makeGetRegionPlaces({
      ubigeoPlaceRepository: {
        fetchDistricts: async () => {
          throw new Error("bad record");
        },
      },
    });

    expect(
      await failing({ departmentCode: "20", provinceCode: "2001", districtCode: null }),
    ).toEqual({ areaCode: "20", choices: { status: "unavailable" } });
  });
});
