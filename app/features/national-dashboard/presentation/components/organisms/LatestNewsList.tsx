import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type {
  LatestNews,
  LimaYearlyHighNewsItem,
  NewsItem,
  RainRiskScenarioNewsItem,
} from "../../../application/select-latest-news";
import { formatDayRange } from "../format-day-range";

const TITLE = "Últimas novedades";

const SCENARIO_STATUS_LABELS: Record<RainRiskScenarioNewsItem["status"], string> = {
  valid: "Vigente",
  upcoming: "Próximo",
  expired: "Vencido",
};

export function LatestNewsList({ latestNews }: { latestNews: LatestNews }) {
  const headingId = useId();
  const { windowInDays, items, unavailableSourceNames } = latestNews;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          {TITLE}
        </h2>
        <p className="text-sm text-muted-foreground">
          Últimos {windowInDays} días, la más reciente primero.
        </p>
      </div>
      {items.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border">
          {items.map((item) => (
            <NewsListItem key={item.id} item={item} />
          ))}
        </ul>
      ) : (
        <p className="text-sm">Sin novedades en los últimos {windowInDays} días.</p>
      )}
      {unavailableSourceNames.length > 0 ? (
        <p className="text-sm text-muted-foreground">
          No pudimos leer {unavailableSourceNames.join(" ni ")}; la lista puede estar incompleta.
        </p>
      ) : null}
    </section>
  );
}

function NewsListItem({ item }: { item: NewsItem }) {
  return (
    <li className="flex gap-4 py-3 first:pt-0 last:pb-0">
      <span className="w-12 shrink-0 text-sm text-muted-foreground tabular-nums">
        {formatDayAndMonth(item)}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        {item.type === "rain-risk-scenario" ? (
          <ScenarioNews item={item} />
        ) : (
          <YearlyHighNews item={item} />
        )}
        <SourceTag
          source={item.provenance.source}
          dateLabel={formatShortDate(item.provenance.observedAt)}
          kind={item.provenance.kind}
        />
      </div>
    </li>
  );
}

function ScenarioNews({ item }: { item: RainRiskScenarioNewsItem }) {
  const title = `Escenario de riesgo por lluvias: ${item.scope.toLocaleLowerCase("es-PE")}`;
  const document = item.documentNumber ? ` · SIGRID, documento ${item.documentNumber}` : "";

  return (
    <>
      <NewsLabels sourceName="CENEPRED" tag={SCENARIO_STATUS_LABELS[item.status]} />
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${title} (PDF)`}
        className="w-fit rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {title}
      </a>
      <p className="text-sm text-muted-foreground">
        {describeValidity(item)}
        {document}
      </p>
    </>
  );
}

function YearlyHighNews({ item }: { item: LimaYearlyHighNewsItem }) {
  return (
    <>
      <NewsLabels sourceName="MIDAGRI" tag="Precio" />
      <p className="text-sm font-medium">
        {item.foodName} llega a S/ {formatDecimal(item.pricePerKilogram, 2)} por kg en mercados
        mayoristas de Lima, su precio diario más alto del año.
      </p>
    </>
  );
}

function NewsLabels({ sourceName, tag }: { sourceName: string; tag: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="font-semibold">{sourceName}</span>
      <span className="rounded-full border border-border px-2 py-0.5 text-muted-foreground">
        {tag}
      </span>
    </div>
  );
}

function formatDayAndMonth({ date }: NewsItem): string {
  return formatShortDate(date).replace(` ${date.year}`, "");
}

function describeValidity({ validFrom, validUntil }: RainRiskScenarioNewsItem): string {
  if (validFrom.year === validUntil.year && validFrom.month === validUntil.month) {
    return `Del ${validFrom.day} al ${formatShortDate(validUntil)}`;
  }
  const range = formatDayRange(validFrom, validUntil);
  return range.charAt(0).toLocaleUpperCase("es-PE") + range.slice(1);
}
