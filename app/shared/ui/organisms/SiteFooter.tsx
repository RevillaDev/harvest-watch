import { formatDateTimeInLima } from "~/shared/lib/format-date";

type SiteFooterProps = {
  dataSources?: readonly string[];
  dataDownloadedAt?: number | null;
};

export function SiteFooter({ dataSources = [], dataDownloadedAt = null }: SiteFooterProps) {
  return (
    <footer className="mt-10 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-wrap gap-x-8 gap-y-3 px-6 py-6 text-xs text-muted-foreground">
        {dataSources.length > 0 ? <p>Fuentes: {dataSources.join(" · ")}</p> : null}
        {dataDownloadedAt === null ? null : (
          <p>Datos actualizados el {formatDateTimeInLima(dataDownloadedAt)} (hora de Lima)</p>
        )}
        <p className="sm:ml-auto">Cada cifra muestra su fuente, fecha y tipo de dato.</p>
      </div>
    </footer>
  );
}
