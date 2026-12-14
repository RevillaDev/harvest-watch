import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { EnfenAlertNotice } from "../../../application/use-cases/get-enfen-alert-notice";
import { EnfenAlertBanner } from "./EnfenAlertBanner";

const ALERT_NOTICE: EnfenAlertNotice = {
  alertStatus: "alerta-el-nino-costero",
  communiqueNumber: 21,
  communiqueYear: 2026,
  publishedOn: { year: 2026, month: 11, day: 30 },
  currentMagnitude: { magnitude: "extraordinaria", until: { year: 2027, month: 2 } },
  nextCommuniqueOn: { year: 2026, month: 12, day: 14 },
  isPossiblyOutdated: false,
};

function renderBanner(notice: EnfenAlertNotice) {
  const Stub = createRoutesStub([
    { path: "/", Component: () => <EnfenAlertBanner notice={notice} /> },
  ]);
  render(<Stub initialEntries={["/"]} />);
  return screen.getByRole("complementary", { name: "Aviso oficial del ENFEN" });
}

describe("EnfenAlertBanner", () => {
  it("states the official status and the communiqué that declared it", () => {
    const banner = renderBanner(ALERT_NOTICE);

    expect(banner).toHaveTextContent("Alerta de El Niño Costero");
    expect(banner).toHaveTextContent("Comunicado Oficial N.° 21-2026 del ENFEN, 30 nov 2026.");
  });

  it("says the current magnitude and until when the ENFEN expects it", () => {
    const banner = renderBanner(ALERT_NOTICE);

    expect(banner).toHaveTextContent("magnitud extraordinaria hasta febrero 2027");
  });

  it("leaves the magnitude out when the outlook does not cover this month", () => {
    const banner = renderBanner({ ...ALERT_NOTICE, currentMagnitude: null });

    expect(banner).not.toHaveTextContent("magnitud");
  });

  it("gives the date of the next communiqué", () => {
    const banner = renderBanner(ALERT_NOTICE);

    expect(banner).toHaveTextContent("Próximo comunicado: 14 dic 2026");
  });

  it("leaves the next date out when none is announced", () => {
    const banner = renderBanner({ ...ALERT_NOTICE, nextCommuniqueOn: null });

    expect(banner).not.toHaveTextContent("Próximo comunicado");
  });

  it("links to the El Niño screen for the details", () => {
    const banner = renderBanner(ALERT_NOTICE);

    expect(screen.getByRole("link", { name: "Ver detalles" })).toHaveAttribute("href", "/el-nino");
    expect(banner).toContainElement(screen.getByRole("link", { name: "Ver detalles" }));
  });

  it("warns that a newer communiqué may exist", () => {
    const banner = renderBanner({
      ...ALERT_NOTICE,
      isPossiblyOutdated: true,
      nextCommuniqueOn: null,
    });

    expect(banner).toHaveTextContent("Puede haber un comunicado más reciente.");
  });

  it("names a watch status in words", () => {
    const banner = renderBanner({ ...ALERT_NOTICE, alertStatus: "vigilancia-la-nina-costera" });

    expect(banner).toHaveTextContent("Vigilancia de La Niña Costera");
  });
});
