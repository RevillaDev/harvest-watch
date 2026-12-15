import { Autocomplete } from "@base-ui/react/autocomplete";
import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

export type SiteSearchEntry = Readonly<{ label: string; category: string; href: string }>;

const LABEL = "Buscar región o alimento";

type SiteSearchProps = {
  entries: readonly SiteSearchEntry[];
  remoteSearchPath?: string;
};

export function SiteSearch({ entries }: SiteSearchProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function handleEntryChosen(entry: SiteSearchEntry) {
    setQuery("");
    void navigate(entry.href);
  }

  return (
    <Autocomplete.Root
      items={entries}
      itemToStringValue={(entry: SiteSearchEntry) => entry.label}
      value={query}
      onValueChange={setQuery}
    >
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Autocomplete.Input
          aria-label={LABEL}
          placeholder={LABEL}
          className="h-9 w-64 max-w-full rounded-lg border border-input bg-background pr-2.5 pl-8 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30"
        />
      </div>
      <Autocomplete.Portal>
        <Autocomplete.Positioner sideOffset={4} className="z-50">
          <Autocomplete.Popup className="max-h-80 w-(--anchor-width) min-w-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-md">
            <Autocomplete.Empty className="px-2.5 py-2 text-muted-foreground empty:hidden">
              Sin resultados para «{query}».
            </Autocomplete.Empty>
            <Autocomplete.List>
              {(entry: SiteSearchEntry) => (
                <Autocomplete.Item
                  key={entry.href}
                  value={entry}
                  onClick={() => handleEntryChosen(entry)}
                  className="flex cursor-default items-center justify-between gap-3 rounded-md px-2.5 py-2 outline-none data-highlighted:bg-muted"
                >
                  <span>{entry.label}</span>{" "}
                  <span className="text-xs text-muted-foreground">{entry.category}</span>
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
