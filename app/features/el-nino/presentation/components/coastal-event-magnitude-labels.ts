import type { EnfenAlertNotice } from "../../application/use-cases/get-enfen-alert-notice";

type CoastalEventMagnitude = NonNullable<EnfenAlertNotice["currentMagnitude"]>["magnitude"];

export const COASTAL_EVENT_MAGNITUDE_LABELS: Record<CoastalEventMagnitude, string> = {
  debil: "Débil",
  moderada: "Moderada",
  fuerte: "Fuerte",
  extraordinaria: "Extraordinaria",
};
