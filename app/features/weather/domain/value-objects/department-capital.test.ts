import { describe, expect, it } from "vitest";

import { DEPARTMENT_CAPITALS } from "./department-capital";

describe("DEPARTMENT_CAPITALS", () => {
  it("has one capital for each of the 25 departments, in UBIGEO order", () => {
    expect(DEPARTMENT_CAPITALS.map((capital) => capital.departmentCode)).toEqual(
      Array.from({ length: 25 }, (_, index) => String(index + 1).padStart(2, "0")),
    );
    expect(DEPARTMENT_CAPITALS.find((capital) => capital.departmentCode === "20")).toEqual({
      departmentCode: "20",
      departmentName: "Piura",
      capitalName: "Piura",
      latitude: -5.18192,
      longitude: -80.65715,
    });
  });
});
