import { describe, expect, it } from "vitest";

import { toDepartmentName } from "./department-name";

describe("toDepartmentName", () => {
  it("writes the department names INDECI publishes without accents with their accents", () => {
    expect(toDepartmentName("Ancash")).toBe("Áncash");
    expect(toDepartmentName("Apurimac")).toBe("Apurímac");
    expect(toDepartmentName("Huanuco")).toBe("Huánuco");
    expect(toDepartmentName("Junin")).toBe("Junín");
    expect(toDepartmentName("San Martin")).toBe("San Martín");
  });

  it("keeps the other names as they come", () => {
    expect(toDepartmentName("Cusco")).toBe("Cusco");
    expect(toDepartmentName("Lima Metropolitana")).toBe("Lima Metropolitana");
    expect(toDepartmentName("Áncash")).toBe("Áncash");
  });
});
