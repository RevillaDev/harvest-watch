export type SourceKind = "official" | "model" | "calculated";

const SOURCE_KIND_LABELS: Record<SourceKind, string> = {
  official: "Dato oficial",
  model: "Modelo (estimación)",
  calculated: "Calculado por Harvest Watch",
};

type SourceTagProps = {
  source: string;
  dateLabel: string;
  kind: SourceKind;
};

export function SourceTag({ source, dateLabel, kind }: SourceTagProps) {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      Fuente: {source} · {dateLabel} · {SOURCE_KIND_LABELS[kind]}
    </p>
  );
}
