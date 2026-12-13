import type { EnfenStatus } from "../../application/use-cases/get-enfen-status";

type CoastalEventMagnitude = Extract<
  EnfenStatus,
  { status: "recorded" }
>["communique"]["magnitudeOutlook"][number]["magnitude"];

type CoastalEventMagnitudePresentation = Readonly<{
  label: string;
  chipClassName: string;
  dotClassName: string;
}>;

export const COASTAL_EVENT_MAGNITUDE_PRESENTATION: Record<
  CoastalEventMagnitude,
  CoastalEventMagnitudePresentation
> = {
  debil: {
    label: "Débil",
    chipClassName: "bg-status-warning-surface text-status-warning-text",
    dotClassName: "bg-status-warning",
  },
  moderada: {
    label: "Moderada",
    chipClassName: "bg-status-warning-surface text-status-warning-text",
    dotClassName: "bg-status-warning",
  },
  fuerte: {
    label: "Fuerte",
    chipClassName: "bg-status-serious-surface text-status-serious-text",
    dotClassName: "bg-status-serious",
  },
  extraordinaria: {
    label: "Extraordinaria",
    chipClassName: "bg-status-critical-surface text-status-critical-text",
    dotClassName: "bg-status-critical",
  },
};
