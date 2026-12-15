import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { SiteSearch } from "./SiteSearch";

const ENTRIES = [
  { label: "Piura", category: "Región", href: "/ficha-regional?region=20" },
  { label: "Puno", category: "Región", href: "/ficha-regional?region=21" },
  { label: "Limón", category: "Alimento", href: "/precios?alimento=0611" },
];

function renderSearch() {
  const Stub = createRoutesStub([
    { path: "/", Component: () => <SiteSearch entries={ENTRIES} /> },
    { path: "/ficha-regional", Component: () => <p>Ficha abierta</p> },
    { path: "/precios", Component: () => <p>Precios abiertos</p> },
  ]);
  render(<Stub initialEntries={["/"]} />);
}

describe("SiteSearch", () => {
  it("suggests the regions and foods that match what is typed, without accents", async () => {
    const user = userEvent.setup();
    renderSearch();

    await user.type(
      await screen.findByRole("combobox", { name: "Buscar región, distrito o alimento" }),
      "limon",
    );

    expect(await screen.findByRole("option", { name: "Limón Alimento" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Piura Región" })).not.toBeInTheDocument();
  });

  it("opens the chosen region", async () => {
    const user = userEvent.setup();
    renderSearch();

    await user.type(
      await screen.findByRole("combobox", { name: "Buscar región, distrito o alimento" }),
      "piu",
    );
    await user.click(await screen.findByRole("option", { name: "Piura Región" }));

    expect(await screen.findByText("Ficha abierta")).toBeInTheDocument();
  });

  it("says when nothing matches", async () => {
    const user = userEvent.setup();
    renderSearch();

    await user.type(
      await screen.findByRole("combobox", { name: "Buscar región, distrito o alimento" }),
      "zzz",
    );

    expect(await screen.findByText("Sin resultados para «zzz».")).toBeInTheDocument();
  });

  it("adds the places the server finds for what is typed, and opens the chosen one", async () => {
    const user = userEvent.setup();
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <SiteSearch entries={ENTRIES} remoteSearchPath="/buscar-lugares" />,
      },
      {
        path: "/buscar-lugares",
        loader: ({ request }) => {
          const query = new URL(request.url).searchParams.get("q") ?? "";
          return {
            entries: query.startsWith("marca")
              ? [
                  {
                    label: "Marcavelica",
                    category: "Distrito · Sullana, Piura",
                    href: "/ficha-regional?region=20&provincia=2006&distrito=200605",
                  },
                ]
              : [],
          };
        },
      },
      { path: "/ficha-regional", Component: () => <p>Ficha abierta</p> },
    ]);
    render(<Stub initialEntries={["/"]} />);

    await user.type(
      await screen.findByRole("combobox", { name: "Buscar región, distrito o alimento" }),
      "marca",
    );
    await user.click(
      await screen.findByRole("option", { name: "Marcavelica Distrito · Sullana, Piura" }),
    );

    expect(await screen.findByText("Ficha abierta")).toBeInTheDocument();
  });
});
