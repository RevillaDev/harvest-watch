import { describe, expect, it } from "vitest";

import { formatPlaceName } from "./format-place-name";

describe("formatPlaceName", () => {
  it("writes an INEI name in title case, with Spanish connectors in lower case", () => {
    expect(formatPlaceName("VEINTISEIS DE OCTUBRE")).toBe("Veintiseis de Octubre");
    expect(formatPlaceName("SAN JUAN DE LA VIRGEN")).toBe("San Juan de la Virgen");
    expect(formatPlaceName("LA ARENA")).toBe("La Arena");
    expect(formatPlaceName("NEPEÑA")).toBe("Nepeña");
    expect(formatPlaceName("VIZCATÁN DEL ENE")).toBe("Vizcatán del Ene");
    expect(formatPlaceName("MORROPON")).toBe("Morropon");
  });
});
