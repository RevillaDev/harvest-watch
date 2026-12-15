import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { RegionEmergenciesBlock } from "~/features/emergencies";
import type { PricesScreen } from "~/features/prices";
import type { DepartmentForecastBlock, DepartmentRainfallBlock } from "~/features/weather";

import type { RegionPlaces } from "../../application/use-cases/get-region-places";
import { RegionProfilePage } from "./RegionProfilePage";

const PIURA = { code: "20", name: "Piura", priceRegionCode: "200000" };

const RAINFALL: DepartmentRainfallBlock = {
  status: "available",
  data: {
    window: { from: { year: 2026, month: 11, day: 8 }, until: { year: 2026, month: 12, day: 7 } },
    normalPeriod: { firstYear: 2020, lastYear: 2025 },
    normalProvenance: {
      source: "Open-Meteo, ERA5",
      observedAt: { year: 2025, month: 12, day: 31 },
      retrievedAt: { year: 2026, month: 12, day: 15 },
      kind: "calculated",
    },
    departments: [
      {
        departmentCode: "20",
        departmentName: "Piura",
        capitalName: "Piura",
        rainfallMillimeters: 340.5,
        normalRainfallMillimeters: 8.3,
        multipleOfNormal: 41.02,
        days: [],
      },
    ],
    provenance: {
      source: "Open-Meteo, ERA5",
      observedAt: { year: 2026, month: 12, day: 7 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "model",
    },
  },
};

const PRICES: PricesScreen = {
  region: { code: "200000", name: "Piura" },
  regions: [{ code: "200000", name: "Piura" }],
  foods: [],
  filters: { food: null, marketLevel: null },
  regionalPrices: {
    status: "available",
    largestRises: [],
    data: {
      region: { code: "200000", name: "Piura" },
      months: [
        { year: 2026, month: 10 },
        { year: 2026, month: 11 },
        { year: 2026, month: 12 },
      ],
      foods: [],
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: { year: 2026, month: 12, day: 14 },
        retrievedAt: { year: 2026, month: 12, day: 14 },
        kind: "official",
      },
    },
  },
};

const UNAVAILABLE_FORECAST: DepartmentForecastBlock = { status: "unavailable" };
const UNAVAILABLE_EMERGENCIES: RegionEmergenciesBlock = { status: "unavailable" };

const INEI = {
  source: "INEI, Ubigeos 2022",
  observedAt: { year: 2023, month: 9, day: 6 },
  retrievedAt: { year: 2026, month: 12, day: 14 },
  kind: "official" as const,
};

const PIURA_PROVINCES = [
  { code: "2002", name: "AYABACA" },
  { code: "2006", name: "SULLANA" },
];

const WHOLE_PIURA: RegionPlaces = {
  areaCode: "20",
  choices: {
    status: "available",
    data: {
      provinces: PIURA_PROVINCES,
      province: null,
      districts: [],
      district: null,
      provenance: INEI,
    },
  },
};

const MARCAVELICA: RegionPlaces = {
  areaCode: "200605",
  choices: {
    status: "available",
    data: {
      provinces: PIURA_PROVINCES,
      province: { code: "2006", name: "SULLANA" },
      districts: [
        { code: "200602", name: "BELLAVISTA" },
        { code: "200605", name: "MARCAVELICA" },
      ],
      district: { code: "200605", name: "MARCAVELICA" },
      provenance: INEI,
    },
  },
};

const MARCAVELICA_EMERGENCIES: RegionEmergenciesBlock = {
  status: "available",
  data: {
    period: { from: { year: 2026, month: 1, day: 1 }, until: { year: 2026, month: 6, day: 30 } },
    damage: {
      emergencies: 17,
      heavyRainEmergencies: 1,
      affectedPeople: 147,
      homelessPeople: 12,
      cropHectaresDestroyed: 3,
      cropHectaresDamaged: 3,
      roadKilometersDamaged: 4,
    },
    deaths: 0,
    mostAffectedDistricts: [],
    districtCount: 1,
    provenance: {
      source: "INDECI, datos abiertos",
      observedAt: { year: 2026, month: 6, day: 30 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "calculated",
    },
  },
};

type PageOptions = {
  rainfall?: DepartmentRainfallBlock;
  places?: RegionPlaces;
  regionEmergencies?: RegionEmergenciesBlock;
};

async function renderPage({
  rainfall = RAINFALL,
  places = WHOLE_PIURA,
  regionEmergencies = UNAVAILABLE_EMERGENCIES,
}: PageOptions = {}) {
  const Stub = createRoutesStub([
    {
      path: "/ficha-regional",
      Component: () => (
        <RegionProfilePage
          region={PIURA}
          regions={[PIURA, { code: "15", name: "Lima", priceRegionCode: "150000" }]}
          rainfall={rainfall}
          forecast={UNAVAILABLE_FORECAST}
          temperatures={{ status: "unavailable" }}
          places={places}
          regionEmergencies={regionEmergencies}
          pricesScreen={PRICES}
          cropProduction={{ status: "not-recorded" }}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/ficha-regional?region=20"]} />);
  await screen.findByRole("heading", { level: 1 });
}

describe("RegionProfilePage", () => {
  it("shows the daily temperature of the capital", async () => {
    await renderPage();

    expect(screen.getByRole("region", { name: "Temperatura día a día" })).toHaveTextContent(
      "No pudimos obtener la temperatura diaria de Open-Meteo.",
    );
  });

  it("states the rain of the region against its 2020–2025 average in the headline", async () => {
    await renderPage();

    expect(screen.getByText("Ficha regional · Perú › Piura")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Piura: 341 mm de lluvia en 30 días; el promedio 2020–2025 es 8",
      }),
    ).toBeInTheDocument();
  });

  it("names only the rain while there is no average, and the region when there is no rain", async () => {
    if (RAINFALL.status !== "available") throw new Error();
    await renderPage({
      rainfall: {
        status: "available",
        data: {
          ...RAINFALL.data,
          departments: [
            {
              ...RAINFALL.data.departments[0],
              normalRainfallMillimeters: null,
              multipleOfNormal: null,
              days: [],
            },
          ],
        },
      },
    });

    expect(
      screen.getByRole("heading", { level: 1, name: "Piura: 341 mm de lluvia en 30 días" }),
    ).toBeInTheDocument();
  });

  it("lets the user pick another region", async () => {
    await renderPage();

    expect(screen.getByRole("combobox", { name: "Región" })).toHaveValue("20");
  });

  it("shows the weather, the emergencies and the prices of the region", async () => {
    await renderPage();

    expect(screen.getByRole("article", { name: "Lluvia últimos 30 días" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Pronóstico 7 días" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Emergencias en la región" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Precios en Piura" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Qué produce Piura" })).toHaveTextContent(
      "Fuente por integrar",
    );
  });

  it("offers the provinces of the region, and its districts once a province is chosen", async () => {
    await renderPage();

    const form = screen.getByRole("search", { name: "Elegir región" });
    const province = within(form).getByRole("combobox", { name: "Provincia" });
    expect(province).toHaveValue("");
    expect(
      within(province)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Todas", "Ayabaca", "Sullana"]);
    const district = within(form).getByRole("combobox", { name: "Distrito" });
    expect(district).toBeDisabled();
    expect(
      within(district)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Todos"]);
    expect(form).toHaveTextContent(
      "Elige una provincia y pulsa «Ver región» para ver sus distritos.",
    );
    expect(form).toHaveTextContent(
      "La provincia y el distrito cambian solo las emergencias de INDECI. El clima es de la capital del departamento y los precios, de toda la región.",
    );
    expect(form).toHaveTextContent("Fuente: INEI, Ubigeos 2022 · 6 set 2023 · Dato oficial");
  });

  it("shows the chosen province and district in the selectors, the breadcrumb and the emergencies", async () => {
    await renderPage({ places: MARCAVELICA, regionEmergencies: MARCAVELICA_EMERGENCIES });

    const form = screen.getByRole("search", { name: "Elegir región" });
    expect(within(form).getByRole("combobox", { name: "Provincia" })).toHaveValue("2006");
    const district = within(form).getByRole("combobox", { name: "Distrito" });
    expect(district).toBeEnabled();
    expect(district).toHaveValue("200605");
    expect(
      within(district)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Todos", "Bellavista", "Marcavelica"]);
    expect(
      screen.getByText("Ficha regional · Perú › Piura › Sullana › Marcavelica"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("article", { name: "Emergencias en 2026 · distrito de Marcavelica" }),
    ).toHaveTextContent("17");
    expect(
      screen.getByRole("region", {
        name: "Distritos más afectados en 2026 · distrito de Marcavelica",
      }),
    ).toBeInTheDocument();
  });
});
