import { Download } from "lucide-react";

type CsvDownloadLinkProps = {
  href: string;
};

export function CsvDownloadLink({ href }: CsvDownloadLinkProps) {
  return (
    <a
      href={href}
      download
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Download aria-hidden="true" className="size-4" />
      Descargar CSV
    </a>
  );
}
