import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { RegionPicker } from "./RegionPicker";

const REGIONS = [
  { code: "120000", name: "Junín" },
  { code: "150000", name: "Lima" },
  { code: "200000", name: "Piura" },
];

function renderPicker() {
  const Stub = createRoutesStub([
    {
      path: "/precios",
      Component: () => <RegionPicker regions={REGIONS} selectedRegionCode="200000" />,
    },
  ]);
  render(<Stub initialEntries={["/precios"]} />);
}

describe("RegionPicker", () => {
  it("lists the regions with the current one selected", () => {
    renderPicker();

    const select = screen.getByRole("combobox", { name: "Región" });
    expect(select).toHaveValue("200000");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Junín",
      "Lima",
      "Piura",
    ]);
  });

  it("sends the region in the address so it can be shared and reloaded", () => {
    renderPicker();

    const form = screen.getByRole("search", { name: "Elegir región" });
    expect(form).toHaveAttribute("method", "get");
    expect(screen.getByRole("combobox", { name: "Región" })).toHaveAttribute("name", "region");
    expect(screen.getByRole("button", { name: "Ver precios" })).toHaveAttribute("type", "submit");
  });
});
