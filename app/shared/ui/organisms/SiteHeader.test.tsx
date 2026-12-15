import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { SiteHeader } from "./SiteHeader";

const SECTIONS = [
  { label: "Panel nacional", href: "/" },
  { label: "El Niño hoy", href: "/el-nino" },
];

function renderHeaderAt(path: string) {
  const Stub = createRoutesStub([
    { path: "/", Component: () => <SiteHeader sections={SECTIONS} /> },
    { path: "/el-nino", Component: () => <SiteHeader sections={SECTIONS} /> },
  ]);
  render(<Stub initialEntries={[path]} />);
}

describe("SiteHeader", () => {
  it("links the product name to the home page", () => {
    renderHeaderAt("/el-nino");

    expect(screen.getByRole("link", { name: "Monitor El Niño Perú" })).toHaveAttribute("href", "/");
  });

  it("lists every section in the main navigation", () => {
    renderHeaderAt("/");

    const navigation = screen.getByRole("navigation", { name: "Secciones" });
    expect(within(navigation).getByRole("link", { name: "Panel nacional" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(within(navigation).getByRole("link", { name: "El Niño hoy" })).toHaveAttribute(
      "href",
      "/el-nino",
    );
  });

  it("marks only the section of the current page", () => {
    renderHeaderAt("/el-nino");

    const navigation = screen.getByRole("navigation", { name: "Secciones" });
    expect(within(navigation).getByRole("link", { name: "El Niño hoy" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(navigation).getByRole("link", { name: "Panel nacional" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("offers the search of regions and foods when it has entries", async () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <SiteHeader
            sections={SECTIONS}
            searchEntries={[
              { label: "Piura", category: "Región", href: "/ficha-regional?region=20" },
            ]}
          />
        ),
      },
    ]);
    render(<Stub initialEntries={["/"]} />);

    expect(
      within(await screen.findByRole("banner")).getByRole("combobox", {
        name: "Buscar región, distrito o alimento",
      }),
    ).toBeInTheDocument();
  });
});
