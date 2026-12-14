import { formatGroupedDecimal } from "~/shared/lib/format-decimal";

import type { AffectedZones } from "../../../application/use-cases/get-affected-zones";

type DamageFigures = Omit<
  AffectedZones["mostDamagedDepartments"][number],
  "regionCode" | "department"
>;

export type DamageFiguresRow = Readonly<{
  key: string;
  name: React.ReactNode;
  leadingCells: readonly string[];
  figures: DamageFigures;
}>;

const FIGURE_COLUMN_TITLES = [
  "Emergencias",
  "Por lluvias intensas",
  "Afectados",
  "Damnificados",
  "Ha destruidas",
  "Ha dañadas",
  "Vías dañadas (km)",
];

type DamageFiguresTableProps = {
  labelledBy: string;
  ariaLabel: string;
  leadingColumnTitles: readonly [string, ...string[]];
  rows: readonly DamageFiguresRow[];
};

export function DamageFiguresTable({
  labelledBy,
  ariaLabel,
  leadingColumnTitles,
  rows,
}: DamageFiguresTableProps) {
  const [nameColumnTitle, ...otherLeadingColumnTitles] = leadingColumnTitles;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      tabIndex={0}
      className="overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <table aria-labelledby={labelledBy} className="w-full min-w-3xl border-collapse text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th scope="col" className="px-3 py-2 text-left font-medium">
              {nameColumnTitle}
            </th>
            {otherLeadingColumnTitles.map((title) => (
              <th key={title} scope="col" className="px-3 py-2 text-left font-medium">
                {title}
              </th>
            ))}
            {FIGURE_COLUMN_TITLES.map((title) => (
              <th key={title} scope="col" className="px-3 py-2 text-right font-medium">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-border last:border-b-0">
              <th scope="row" className="px-3 py-2 text-left font-medium">
                {row.name}
              </th>
              {row.leadingCells.map((cell, index) => (
                <td key={otherLeadingColumnTitles[index]} className="px-3 py-2 text-left">
                  {cell}
                </td>
              ))}
              {formatFigures(row.figures).map((figure, index) => (
                <td key={FIGURE_COLUMN_TITLES[index]} className="px-3 py-2 text-right tabular-nums">
                  {figure}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatFigures(figures: DamageFigures): string[] {
  return [
    formatGroupedDecimal(figures.emergencies, 0),
    formatGroupedDecimal(figures.heavyRainEmergencies, 0),
    formatGroupedDecimal(figures.affectedPeople, 0),
    formatGroupedDecimal(figures.homelessPeople, 0),
    formatGroupedDecimal(figures.cropHectaresDestroyed, 0),
    formatGroupedDecimal(figures.cropHectaresDamaged, 0),
    formatGroupedDecimal(figures.roadKilometersDamaged, 1),
  ];
}
