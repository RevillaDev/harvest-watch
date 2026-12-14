import { CloudRain } from "lucide-react";
import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { RainRiskScenarios } from "../../../application/use-cases/get-rain-risk-scenarios";
import { SHORT_MONTH_NAMES } from "../short-month-names";

type RainRiskScenario = RainRiskScenarios["validToday"][number];

type RainRiskScenariosCardProps = {
  rainRiskScenarios: RainRiskScenarios;
};

export function RainRiskScenariosCard({ rainRiskScenarios }: RainRiskScenariosCardProps) {
  const headingId = useId();
  const { validToday, upcoming, provenance } = rainRiskScenarios;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          Zonas en riesgo por lluvias según CENEPRED
        </h2>
        <p className="text-sm text-muted-foreground">
          Escenarios de riesgo ante el pronóstico de lluvias. No son un pronóstico de El Niño.
        </p>
      </div>
      {validToday.length > 0 ? (
        <ScenarioList title="Vigentes hoy" scenarios={validToday} />
      ) : (
        <p className="text-sm">Hoy no hay escenarios de riesgo por lluvias vigentes.</p>
      )}
      {upcoming.length > 0 ? <ScenarioList title="Próximos" scenarios={upcoming} /> : null}
      <SourceTag
        source={provenance.source}
        dateLabel={formatShortDate(provenance.observedAt)}
        kind={provenance.kind}
      />
    </section>
  );
}

function ScenarioList({
  title,
  scenarios,
}: {
  title: string;
  scenarios: readonly RainRiskScenario[];
}) {
  const titleId = useId();

  return (
    <div className="flex flex-col gap-2">
      <h3 id={titleId} className="text-sm font-medium">
        {title}
      </h3>
      <ul aria-labelledby={titleId} className="flex flex-col gap-2">
        {scenarios.map((scenario) => (
          <ScenarioItem key={scenario.id} scenario={scenario} />
        ))}
      </ul>
    </div>
  );
}

function ScenarioItem({ scenario }: { scenario: RainRiskScenario }) {
  const zoneName = toSentenceCase(scenario.scope);

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border px-3 py-2 text-sm">
      <CloudRain aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <span className="font-medium">{zoneName}</span>
      <span className="text-muted-foreground">{formatValidity(scenario)}</span>
      <a
        href={scenario.documentUrl}
        aria-label={`Ver escenario ${zoneName} (PDF)`}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-auto rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        Ver escenario (PDF)
      </a>
    </li>
  );
}

function toSentenceCase(text: string): string {
  const lowerCase = text.toLocaleLowerCase("es-PE");
  return lowerCase.charAt(0).toLocaleUpperCase("es-PE") + lowerCase.slice(1);
}

function formatValidity({ validFrom, validUntil }: RainRiskScenario): string {
  if (validFrom.year !== validUntil.year) {
    return `${formatShortDate(validFrom)} – ${formatShortDate(validUntil)}`;
  }
  if (validFrom.month !== validUntil.month) {
    return `${validFrom.day} ${SHORT_MONTH_NAMES[validFrom.month - 1]} – ${formatShortDate(validUntil)}`;
  }
  return `${validFrom.day} – ${formatShortDate(validUntil)}`;
}
