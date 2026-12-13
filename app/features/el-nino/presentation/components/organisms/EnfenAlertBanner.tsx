import { Link } from "react-router";

import { formatShortDate } from "~/shared/lib/format-date";

import type { EnfenAlertNotice } from "../../../application/use-cases/get-enfen-alert-notice";
import { ALERT_STATUS_PRESENTATION } from "../enfen-alert-status-presentation";

type EnfenAlertBannerProps = {
  notice: EnfenAlertNotice;
};

export function EnfenAlertBanner({ notice }: EnfenAlertBannerProps) {
  const { label, Icon, chipClassName, iconClassName } =
    ALERT_STATUS_PRESENTATION[notice.alertStatus];
  const communiqueCode = `${String(notice.communiqueNumber).padStart(2, "0")}-${notice.communiqueYear}`;

  return (
    <aside
      aria-label="Aviso oficial del ENFEN"
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3 text-sm ${chipClassName}`}
    >
      <Icon aria-hidden="true" className={`size-4 shrink-0 ${iconClassName}`} />
      <p className="flex-1">
        <strong className="font-semibold">{label}</strong>
        {" · "}
        Comunicado Oficial N.° {communiqueCode} del ENFEN, {formatShortDate(notice.publishedOn)}.
        {notice.isPossiblyOutdated ? " Puede haber un comunicado más reciente." : null}
      </p>
      <Link
        to="/el-nino"
        className="rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        Ver detalles
      </Link>
    </aside>
  );
}
