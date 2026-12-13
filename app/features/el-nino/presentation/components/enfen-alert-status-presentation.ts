import { CircleCheck, Eye, type LucideIcon, TriangleAlert } from "lucide-react";

import type { EnfenStatus } from "../../application/use-cases/get-enfen-status";

type EnfenAlertStatus = Extract<EnfenStatus, { status: "recorded" }>["communique"]["alertStatus"];

type AlertStatusPresentation = Readonly<{
  label: string;
  shortLabel: string;
  eventName: string | null;
  Icon: LucideIcon;
  chipClassName: string;
  iconClassName: string;
}>;

export const ALERT_STATUS_PRESENTATION: Record<EnfenAlertStatus, AlertStatusPresentation> = {
  "no-activo": {
    label: "Sistema de alerta no activo",
    shortLabel: "No activo",
    eventName: null,
    Icon: CircleCheck,
    chipClassName: "bg-status-good-surface text-status-good-text",
    iconClassName: "text-status-good",
  },
  "vigilancia-el-nino-costero": {
    label: "Vigilancia de El Niño Costero",
    shortLabel: "Vigilancia",
    eventName: "El Niño Costero",
    Icon: Eye,
    chipClassName: "bg-status-warning-surface text-status-warning-text",
    iconClassName: "text-status-warning",
  },
  "alerta-el-nino-costero": {
    label: "Alerta de El Niño Costero",
    shortLabel: "Alerta",
    eventName: "El Niño Costero",
    Icon: TriangleAlert,
    chipClassName: "bg-status-serious-surface text-status-serious-text",
    iconClassName: "text-status-serious",
  },
  "vigilancia-la-nina-costera": {
    label: "Vigilancia de La Niña Costera",
    shortLabel: "Vigilancia",
    eventName: "La Niña Costera",
    Icon: Eye,
    chipClassName: "bg-status-warning-surface text-status-warning-text",
    iconClassName: "text-status-warning",
  },
  "alerta-la-nina-costera": {
    label: "Alerta de La Niña Costera",
    shortLabel: "Alerta",
    eventName: "La Niña Costera",
    Icon: TriangleAlert,
    chipClassName: "bg-status-serious-surface text-status-serious-text",
    iconClassName: "text-status-serious",
  },
};
