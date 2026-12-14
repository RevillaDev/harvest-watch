import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PendingSourceNotice } from "./PendingSourceNotice";

describe("PendingSourceNotice", () => {
  it("names the block, says its source is pending and where the data will come from", () => {
    render(
      <PendingSourceNotice
        title="Ríos en alerta"
        message="Se integrará desde la plataforma Phisis de SENAMHI."
      />,
    );

    const section = screen.getByRole("region", { name: "Ríos en alerta" });
    expect(section).toHaveTextContent("Fuente por integrar");
    expect(section).toHaveTextContent("Se integrará desde la plataforma Phisis de SENAMHI.");
  });
});
