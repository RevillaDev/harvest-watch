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
});
