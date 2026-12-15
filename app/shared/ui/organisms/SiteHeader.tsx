import { Link, NavLink } from "react-router";

import { SiteSearch, type SiteSearchEntry } from "../molecules/SiteSearch";

export type SiteSection = {
  label: string;
  href: string;
};

type SiteHeaderProps = {
  sections: readonly SiteSection[];
  searchEntries?: readonly SiteSearchEntry[];
  remoteSearchPath?: string;
};

const HOME_PATH = "/";

export function SiteHeader({ sections, searchEntries = [], remoteSearchPath }: SiteHeaderProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-6 py-2.5">
        <Link
          to={HOME_PATH}
          className="flex min-h-11 items-center gap-2.5 rounded-lg font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <img src="/logo.svg" alt="" width={28} height={28} />
          Monitor El Niño Perú
        </Link>
        <nav aria-label="Secciones" className="flex flex-wrap gap-0.5">
          {sections.map((section) => (
            <NavLink
              key={section.href}
              to={section.href}
              end={section.href === HOME_PATH}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground"
            >
              {section.label}
            </NavLink>
          ))}
        </nav>
        {searchEntries.length > 0 ? (
          <div className="ml-auto">
            <SiteSearch entries={searchEntries} remoteSearchPath={remoteSearchPath} />
          </div>
        ) : null}
      </div>
    </header>
  );
}
