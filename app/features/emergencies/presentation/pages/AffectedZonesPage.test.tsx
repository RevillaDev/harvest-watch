import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { RainRiskScenariosBlock } from "~/features/el-nino";

import type { AffectedZonesBlock } from "../../application/use-cases/get-affected-zones";
import { AFFECTED_ZONES_2026_I } from "../affected-zones.fixture";

import { AffectedZonesPage } from "./AffectedZonesPage";

const SOURCE_LINE =
  "Fuente: INDECI, datos abiertos · 1 ene – 30 jun 2026 · Calculado por Harvest Watch";

const AVAILABLE: AffectedZonesBlock = { status: "available", data: AFFECTED_ZONES_2026_I };

const CUSCO_FLOODS_DATA = {
  ...AFFECTED_ZONES_2026_I,
  filters: {
    period: { code: "2026-i", label: "Ene–jun 2026" },
    hazardType: {
      code: "inundacion",
      label: "Inundación",
      coveredHazards: ["Inundación por desborde de canales", "Inundación por desborde de rio"],
      isRecordedInPeriod: true,
    },
    region: { code: "cusco", name: "Cusco" },
  },
  selectedRegion: {
    name: "Cusco",
    districtCount: 9,
    mostDamagedDistricts: [
      {
        districtUbigeo: "080401",
        province: "Calca",
        district: "Calca",
        emergencies: 2,
        heavyRainEmergencies: 0,
        affectedPeople: 192,
        homelessPeople: 0,
        cropHectaresDestroyed: 0,
        cropHectaresDamaged: 1250.5,
        roadKilometersDamaged: 0.25,
      },
      {
        districtUbigeo: "080606",
        province: "Canchis",
        district: "San Pablo",
        emergencies: 1,
        heavyRainEmergencies: 0,
        affectedPeople: 0,
        homelessPeople: 0,
        cropHectaresDestroyed: 0,
        cropHectaresDamaged: 0,
        roadKilometersDamaged: 0,
      },
    ],
  },
} satisfies Extract<AffectedZonesBlock, { status: "available" }>["data"];

const CUSCO_FLOODS: AffectedZonesBlock = { status: "available", data: CUSCO_FLOODS_DATA };

const HISTORY_DATA = {
  ...AFFECTED_ZONES_2026_I,
  period: { from: { year: 2003, month: 1, day: 1 }, until: { year: 2025, month: 12, day: 31 } },
  timeline: {
    unit: "year",
    points: [
      { year: 2003, emergencies: 3306 },
      { year: 2004, emergencies: 4045 },
    ],
  },
  filters: { period: { code: "2003-2025", label: "2003–2025" }, hazardType: null, region: null },
} satisfies Extract<AffectedZonesBlock, { status: "available" }>["data"];

const HISTORY: AffectedZonesBlock = { status: "available", data: HISTORY_DATA };

const HISTORY_FROST: AffectedZonesBlock = {
  status: "available",
  data: {
    ...HISTORY_DATA,
    filters: {
      ...HISTORY_DATA.filters,
      hazardType: {
        code: "helada",
        label: "Helada",
        coveredHazards: [],
        isRecordedInPeriod: false,
      },
    },
  },
};

const RAIN_RISK_SCENARIOS: RainRiskScenariosBlock = {
  status: "available",
  data: {
    validToday: [],
    upcoming: [],
    provenance: {
      source: "CENEPRED, SIGRID",
      observedAt: { year: 2026, month: 12, day: 15 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "official",
    },
  },
};

async function renderPage(
  affectedZones: AffectedZonesBlock = AVAILABLE,
  rainRiskScenarios: RainRiskScenariosBlock = RAIN_RISK_SCENARIOS,
) {
  const Stub = createRoutesStub([
    {
      path: "/zonas-afectadas",
      Component: () => (
        <AffectedZonesPage
          affectedZones={affectedZones}
          rainRiskScenarios={rainRiskScenarios}
          currentSeason={{ status: "not-recorded" }}
          riverAlerts={{ status: "not-recorded" }}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/zonas-afectadas"]} />);
  await screen.findByRole("heading", { level: 1 });
}

function withCuscoFloods(
  changes: Partial<Extract<AffectedZonesBlock, { status: "available" }>["data"]>,
): AffectedZonesBlock {
  return { status: "available", data: { ...CUSCO_FLOODS_DATA, ...changes } };
}

function selectedOptionOf(name: string) {
  const select = screen.getByRole("combobox", { name });
  return within(select).getByRole("option", { selected: true }).textContent;
}

function tile(name: string) {
  return screen.getByRole("article", { name });
}

describe("AffectedZonesPage", () => {
  it("says until which day INDECI's open data goes", async () => {
    await renderPage();

    expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
    expect(screen.getByRole("note")).toHaveTextContent(
      "Los datos abiertos de INDECI llegan hasta el 30 jun 2026. Las emergencias de la temporada de lluvias actual todavía no están en esta fuente.",
    );
  });

  it("shows the national totals with thousands separated, each with its source", async () => {
    await renderPage();

    expect(within(tile("Emergencias registradas")).getByText("9 352")).toBeInTheDocument();
    expect(within(tile("Hectáreas de cultivo dañadas")).getByText("62 433 ha")).toBeInTheDocument();
    expect(within(tile("Personas damnificadas")).getByText("59 987")).toBeInTheDocument();
    expect(within(tile("Fallecidos")).getByText("94")).toBeInTheDocument();
    expect(tile("Fallecidos")).toHaveTextContent(SOURCE_LINE);
  });

  it("counts the emergencies of each month", async () => {
    await renderPage();

    expect(
      within(screen.getByRole("list", { name: "Emergencias por mes" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Enero1\u00a0848", "Febrero2\u00a0498", "Marzo2\u00a0629"]);
  });

  it("lists the main hazards", async () => {
    await renderPage();

    expect(
      within(screen.getByRole("list", { name: "Principales peligros" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Lluvias intensas5\u00a0510", "Incendios urbanos904"]);
  });

  it("shows the damage of the most affected regions in a table", async () => {
    await renderPage();

    const table = screen.getByRole("table", { name: "Daños por región" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual([
      "Región",
      "Emergencias",
      "Por lluvias intensas",
      "Afectados",
      "Damnificados",
      "Ha destruidas",
      "Ha dañadas",
      "Vías dañadas (km)",
    ]);
    const cusco = within(table).getByRole("row", { name: /Cusco/ });
    expect(
      within(cusco)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["774", "446", "85\u00a0707", "4\u00a0795", "2\u00a0039", "11\u00a0754", "143,9"]);
    expect(screen.getByRole("region", { name: "Daños por región" })).toHaveTextContent(
      "Las 2 regiones con más hectáreas de cultivo dañadas, de 26 con emergencias.",
    );
  });

  it("lets the reader choose a hazard type and a region to see its districts", async () => {
    await renderPage();

    const form = await screen.findByRole("search", { name: "Filtrar emergencias" });
    expect(
      within(within(form).getByRole("combobox", { name: "Tipo de peligro" }))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Todos", "Lluvias intensas", "Inundación"]);
    expect(
      within(within(form).getByRole("combobox", { name: "Periodo" }))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Ene–jun 2026", "2003–2025"]);
    expect(selectedOptionOf("Periodo")).toBe("Ene–jun 2026");
    expect(
      within(within(form).getByRole("combobox", { name: "Ver distritos de" }))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Ninguna región", "Cusco", "Puno"]);
    expect(selectedOptionOf("Tipo de peligro")).toBe("Todos");
    expect(within(form).getByRole("button", { name: "Ver emergencias" })).toBeVisible();
  });

  it("links each region of the table to its districts", async () => {
    await renderPage();

    const table = await screen.findByRole("table", { name: "Daños por región" });
    expect(within(table).getByRole("link", { name: "Cusco" })).toHaveAttribute(
      "href",
      "/zonas-afectadas?region=cusco",
    );
  });

  it("downloads every region as CSV", async () => {
    await renderPage();

    expect(await screen.findByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      "/zonas-afectadas.csv",
    );
  });

  it("says which INDECI types the chosen hazard type covers and keeps the choices", async () => {
    await renderPage(CUSCO_FLOODS);

    expect(
      await screen.findByText(
        "Solo emergencias de tipo Inundación. Incluye estos tipos de INDECI: Inundación por desborde de canales e Inundación por desborde de rio.",
      ),
    ).toBeVisible();
    expect(selectedOptionOf("Tipo de peligro")).toBe("Inundación");
    expect(selectedOptionOf("Ver distritos de")).toBe("Cusco");
    expect(screen.getByRole("link", { name: "Puno" })).toHaveAttribute(
      "href",
      "/zonas-afectadas?peligro=inundacion&region=puno",
    );
    expect(screen.getByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      "/zonas-afectadas.csv?peligro=inundacion&region=cusco",
    );
  });

  it("says in the key figures that only the chosen hazard type is counted", async () => {
    await renderPage(CUSCO_FLOODS);

    expect(tile("Emergencias registradas")).toHaveTextContent("Solo de tipo Inundación.");
    expect(tile("Emergencias registradas")).not.toHaveTextContent("De todo tipo");
    expect(tile("Fallecidos")).toHaveTextContent("Por emergencias de tipo Inundación.");
    expect(tile("Fallecidos")).not.toHaveTextContent("Por todo tipo de emergencia.");
  });

  it("says in the key figures that every hazard type is counted when none is chosen", async () => {
    await renderPage();

    expect(tile("Emergencias registradas")).toHaveTextContent(
      "De todo tipo: naturales y causadas por personas.",
    );
    expect(tile("Fallecidos")).toHaveTextContent("Por todo tipo de emergencia.");
  });

  it("shows the most damaged districts of the chosen region", async () => {
    await renderPage(CUSCO_FLOODS);

    const districts = await screen.findByRole("region", { name: "Distritos de Cusco" });
    expect(districts).toHaveTextContent(
      "Los 2 distritos con más hectáreas de cultivo dañadas, de 9 con emergencias.",
    );
    const table = within(districts).getByRole("table", { name: "Distritos de Cusco" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual([
      "Distrito",
      "Provincia",
      "Emergencias",
      "Por lluvias intensas",
      "Afectados",
      "Damnificados",
      "Ha destruidas",
      "Ha dañadas",
      "Vías dañadas (km)",
    ]);
    expect(
      within(within(table).getByRole("row", { name: /Calca/ }))
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["Calca", "2", "0", "192", "0", "0", "1\u00a0251", "0,3"]);
    expect(districts).toHaveTextContent(
      "Fuente: INDECI, datos abiertos · 1 ene – 30 jun 2026 · Calculado por Harvest Watch",
    );
  });

  it.each([
    [9, 9, "Los 9 distritos con emergencias, ordenados por hectáreas de cultivo dañadas."],
    [1, 1, "El único distrito con emergencias."],
    [
      0,
      0,
      "INDECI no registra emergencias de tipo Inundación en Cusco entre el 1 ene y el 30 jun 2026.",
    ],
  ])("describes the %i districts shown out of %i", async (shownCount, districtCount, sentence) => {
    await renderPage(
      withCuscoFloods({
        selectedRegion: {
          name: "Cusco",
          districtCount,
          mostDamagedDistricts: Array.from({ length: shownCount }, (_, index) => ({
            ...CUSCO_FLOODS_DATA.selectedRegion.mostDamagedDistricts[0],
            districtUbigeo: `0804${String(index).padStart(2, "0")}`,
          })),
        },
      }),
    );

    expect(screen.getByRole("region", { name: "Distritos de Cusco" })).toHaveTextContent(sentence);
  });

  it.each([
    [
      [AFFECTED_ZONES_2026_I.mostDamagedDepartments[0]],
      1,
      "La única región con emergencias de tipo Inundación.",
    ],
    [
      AFFECTED_ZONES_2026_I.mostDamagedDepartments,
      2,
      "Las 2 regiones con emergencias de tipo Inundación, ordenadas por hectáreas de cultivo dañadas.",
    ],
    [[], 0, "INDECI no registra emergencias de tipo Inundación entre el 1 ene y el 30 jun 2026."],
  ])("describes the regions shown when there are %#", async (shown, departmentCount, sentence) => {
    await renderPage(
      withCuscoFloods({ mostDamagedDepartments: shown, departmentCount, selectedRegion: null }),
    );

    expect(screen.getByRole("region", { name: "Daños por región" })).toHaveTextContent(sentence);
  });

  it("counts the history per year and says its hazard types are broader", async () => {
    await renderPage(HISTORY);

    expect(selectedOptionOf("Periodo")).toBe("2003–2025");
    expect(screen.getByRole("note")).toHaveTextContent(
      "Historial de INDECI del 1 ene 2003 al 31 dic 2025. En este archivo INDECI agrupa los peligros en tipos más amplios que desde 2026.",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Emergencias por año y por peligro" }),
    ).toBeVisible();
    expect(
      within(screen.getByRole("list", { name: "Emergencias por año" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["20033\u00a0306", "20044\u00a0045"]);
    expect(tile("Fallecidos")).toHaveTextContent(
      "Fuente: INDECI, datos abiertos · 1 ene 2003 – 31 dic 2025 · Calculado por Harvest Watch",
    );
  });

  it("keeps the period in the region links and the CSV link", async () => {
    await renderPage(HISTORY);

    expect(screen.getByRole("link", { name: "Cusco" })).toHaveAttribute(
      "href",
      "/zonas-afectadas?periodo=2003-2025&region=cusco",
    );
    expect(screen.getByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      "/zonas-afectadas.csv?periodo=2003-2025",
    );
  });

  it("explains, instead of showing figures, that 2003–2025 has no frost category", async () => {
    await renderPage(HISTORY_FROST);

    expect(screen.getByRole("status")).toHaveTextContent(
      "INDECI separa las heladas solo desde 2026. En 2003–2025 las agrupa con el friaje, las nevadas y los descensos de temperatura en «Bajas temperaturas».",
    );
    expect(screen.queryByRole("region", { name: "Indicadores clave" })).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByText("Solo emergencias de tipo Helada.")).not.toBeInTheDocument();
  });

  it("says the totals could not be obtained when INDECI fails", async () => {
    await renderPage({ status: "unavailable" });

    expect(
      screen.getByRole("region", { name: "Emergencias registradas por INDECI" }),
    ).toHaveTextContent(
      "No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos.",
    );
  });

  it("opens with the section line and the headline of the canvas", async () => {
    await renderPage();

    expect(
      screen.getByText("Zonas afectadas · emergencias y escenarios de riesgo"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Dónde golpean las lluvias y cuántos cultivos se pierden",
      }),
    ).toBeInTheDocument();
  });

  it("shows the CENEPRED rain risk scenarios, without a level", async () => {
    await renderPage();

    expect(
      screen.getByRole("region", { name: "Zonas en riesgo por lluvias según CENEPRED" }),
    ).toBeInTheDocument();
  });

  it("says when the CENEPRED scenarios could not be read, apart from INDECI", async () => {
    await renderPage(AVAILABLE, { status: "unavailable" });

    expect(
      within(
        screen.getByRole("region", { name: "Zonas en riesgo por lluvias según CENEPRED" }),
      ).getByText(
        "No pudimos obtener los escenarios de CENEPRED. Vuelve a intentarlo en unos minutos.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Emergencias registradas" })).toBeInTheDocument();
  });

  it("shows the current season and the rivers in alert, pending while not recorded", async () => {
    await renderPage();

    expect(screen.getByRole("region", { name: "Temporada de lluvias actual" })).toHaveTextContent(
      "Fuente por integrar",
    );
    expect(screen.getByRole("region", { name: "Ríos en alerta" })).toHaveTextContent(
      "Fuente por integrar",
    );
  });
});
