import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { AppShell } from "./AppShell";

const SECTIONS = [{ label: "Panel nacional", href: "/" }];

function renderShell(shell: React.ReactNode) {
  const Stub = createRoutesStub([{ path: "/", Component: () => shell }]);
  render(<Stub initialEntries={["/"]} />);
}

describe("AppShell", () => {
  it("places the page content inside the main landmark, between header and footer", () => {
    renderShell(
      <AppShell sections={SECTIONS}>
        <h1>Panel nacional</h1>
      </AppShell>,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("heading", { level: 1, name: "Panel nacional" }),
    );
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Cada cifra muestra su fuente, fecha y tipo de dato.",
    );
  });

  it("shows the notice slot above the page content", () => {
    renderShell(
      <AppShell sections={SECTIONS} notice={<p role="status">Aviso vigente</p>}>
        <h1>Panel nacional</h1>
      </AppShell>,
    );

    const notice = screen.getByRole("status");
    const heading = screen.getByRole("heading", { level: 1 });
    expect(notice.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("lists the data sources in the footer", () => {
    renderShell(
      <AppShell sections={SECTIONS} dataSources={["ENFEN", "NOAA CPC", "MIDAGRI (SISAP)"]}>
        <h1>Panel nacional</h1>
      </AppShell>,
    );

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Fuentes: ENFEN · NOAA CPC · MIDAGRI (SISAP)",
    );
  });

  it("leaves the source list out when no source is given", () => {
    renderShell(
      <AppShell sections={SECTIONS}>
        <h1>Panel nacional</h1>
      </AppShell>,
    );

    expect(screen.getByRole("contentinfo")).not.toHaveTextContent("Fuentes:");
  });

  it("says in the footer when the data was last downloaded from the sources", () => {
    renderShell(
      <AppShell sections={SECTIONS} dataDownloadedAt={Date.UTC(2026, 11, 14, 14, 5)}>
        <h1>Panel nacional</h1>
      </AppShell>,
    );

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Datos actualizados el 14 dic 2026, 09:05 (hora de Lima)",
    );
  });

  it("leaves the update date out when the page downloaded nothing", () => {
    renderShell(
      <AppShell sections={SECTIONS} dataDownloadedAt={null}>
        <h1>Panel nacional</h1>
      </AppShell>,
    );

    expect(screen.getByRole("contentinfo")).not.toHaveTextContent("Datos actualizados");
  });
});
