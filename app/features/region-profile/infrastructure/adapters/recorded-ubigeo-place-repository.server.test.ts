// @vitest-environment node
import { describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import ineiUbigeoRecord from "../records/inei-ubigeo-2022.json";
import { createRecordedUbigeoPlaceRepository } from "./recorded-ubigeo-place-repository.server";

describe("createRecordedUbigeoPlaceRepository", () => {
  it("reads the 1 891 districts of the INEI 2022 list with their province and department", async () => {
    const repository = createRecordedUbigeoPlaceRepository({ record: ineiUbigeoRecord });

    const { districts } = await repository.fetchDistricts();

    expect(districts).toHaveLength(1891);
    expect(new Set(districts.map((district) => district.code.slice(0, 4))).size).toBe(196);
    expect(districts.find((district) => district.code === "200115")).toEqual({
      code: "200115",
      departmentName: "PIURA",
      provinceName: "PIURA",
      districtName: "VEINTISEIS DE OCTUBRE",
    });
    expect(districts.find((district) => district.code === "021806")?.districtName).toBe("NEPEÑA");
  });

  it("dates the list on its INEI publication", async () => {
    const repository = createRecordedUbigeoPlaceRepository({ record: ineiUbigeoRecord });

    expect((await repository.fetchDistricts()).provenance).toEqual({
      source: "INEI, Ubigeos 2022",
      observedAt: { year: 2023, month: 9, day: 6 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "official",
    });
  });

  it("fails loudly when a code is not a district UBIGEO", async () => {
    const repository = createRecordedUbigeoPlaceRepository({
      record: {
        ...ineiUbigeoRecord,
        districts: [{ code: "2001", department: "PIURA", province: "PIURA", district: "PIURA" }],
      },
    });

    await expect(repository.fetchDistricts()).rejects.toThrow(InvalidSourcePayloadError);
  });

  it("fails loudly when the record has no district", async () => {
    const repository = createRecordedUbigeoPlaceRepository({
      record: { ...ineiUbigeoRecord, districts: [] },
    });

    await expect(repository.fetchDistricts()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
