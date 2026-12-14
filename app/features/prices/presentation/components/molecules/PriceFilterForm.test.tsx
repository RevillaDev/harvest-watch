import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { PriceFilterForm } from "./PriceFilterForm";

const REGIONS = [
  { code: "120000", name: "Junín" },
  { code: "150000", name: "Lima" },
  { code: "200000", name: "Piura" },
];

const FOODS = [
  { productCode: "0104", name: "Papa" },
  { productCode: "0611", name: "Limón" },
];

function renderForm(
  filters: { foodCode: string | null; marketLevel: "wholesale" | "retail" | null } = {
    foodCode: null,
    marketLevel: null,
  },
) {
  const Stub = createRoutesStub([
    {
      path: "/precios",
      Component: () => (
        <PriceFilterForm
          regions={REGIONS}
          foods={FOODS}
          selectedRegionCode="200000"
          selectedFoodCode={filters.foodCode}
          selectedMarketLevel={filters.marketLevel}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/precios"]} />);
}

function optionTexts(select: HTMLElement) {
  return within(select)
    .getAllByRole("option")
    .map((option) => option.textContent);
}

describe("PriceFilterForm", () => {
  it("lists the regions with the current one selected", () => {
    renderForm();

    const select = screen.getByRole("combobox", { name: "Región" });
    expect(select).toHaveValue("200000");
    expect(optionTexts(select)).toEqual(["Todas", "Junín", "Lima", "Piura"]);
  });

  it("offers every region at once", () => {
    renderForm();

    expect(
      within(screen.getByRole("combobox", { name: "Región" })).getByRole("option", {
        name: "Todas",
      }),
    ).toHaveValue("todas");
  });

  it("offers every food or one of the key foods", () => {
    renderForm({ foodCode: "0611", marketLevel: null });

    const select = screen.getByRole("combobox", { name: "Alimento" });
    expect(optionTexts(select)).toEqual(["Todos", "Papa", "Limón"]);
    expect(select).toHaveValue("0611");
  });

  it("offers both market levels or only one", () => {
    renderForm({ foodCode: null, marketLevel: "retail" });

    const select = screen.getByRole("combobox", { name: "Precio" });
    expect(optionTexts(select)).toEqual(["Mayorista y minorista", "Mayorista", "Minorista"]);
    expect(select).toHaveValue("minorista");
  });

  it("starts with every food and both market levels", () => {
    renderForm();

    expect(screen.getByRole("combobox", { name: "Alimento" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Precio" })).toHaveValue("");
  });

  it("sends the filters in the address so they can be shared and reloaded", () => {
    renderForm();

    const form = screen.getByRole("search", { name: "Filtrar precios" });
    expect(form).toHaveAttribute("method", "get");
    expect(screen.getByRole("combobox", { name: "Región" })).toHaveAttribute("name", "region");
    expect(screen.getByRole("combobox", { name: "Alimento" })).toHaveAttribute("name", "alimento");
    expect(screen.getByRole("combobox", { name: "Precio" })).toHaveAttribute("name", "precio");
    expect(screen.getByRole("button", { name: "Ver precios" })).toHaveAttribute("type", "submit");
  });
});
