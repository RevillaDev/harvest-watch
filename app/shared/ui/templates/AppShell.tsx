import type { SiteSearchEntry } from "~/shared/ui/molecules/SiteSearch";
import { SiteFooter } from "~/shared/ui/organisms/SiteFooter";
import { SiteHeader, type SiteSection } from "~/shared/ui/organisms/SiteHeader";

type AppShellProps = {
  sections: readonly SiteSection[];
  searchEntries?: readonly SiteSearchEntry[];
  remoteSearchPath?: string;
  notice?: React.ReactNode;
  dataSources?: readonly string[];
  dataDownloadedAt?: number | null;
  children: React.ReactNode;
};

export function AppShell({
  sections,
  searchEntries,
  remoteSearchPath,
  notice,
  dataSources,
  dataDownloadedAt,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-svh flex-col bg-page text-foreground">
      <SiteHeader
        sections={sections}
        searchEntries={searchEntries}
        remoteSearchPath={remoteSearchPath}
      />
      {notice ? <div className="mx-auto w-full max-w-7xl px-6 pt-4">{notice}</div> : null}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-6 pt-6">
        {children}
      </main>
      <SiteFooter dataSources={dataSources} dataDownloadedAt={dataDownloadedAt} />
    </div>
  );
}
