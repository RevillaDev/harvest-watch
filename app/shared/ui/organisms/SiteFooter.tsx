type SiteFooterProps = {
  dataSources?: readonly string[];
};

export function SiteFooter({ dataSources = [] }: SiteFooterProps) {
  return (
    <footer className="mt-10 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-wrap gap-x-8 gap-y-3 px-6 py-6 text-xs text-muted-foreground">
        {dataSources.length > 0 ? <p>Fuentes: {dataSources.join(" · ")}</p> : null}
        <p className="sm:ml-auto">Cada cifra muestra su fuente, fecha y tipo de dato.</p>
      </div>
    </footer>
  );
}
