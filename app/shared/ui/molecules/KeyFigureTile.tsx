import { type ReactNode, useId } from "react";

export function KeyFigureTile({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <h2 id={headingId} className="text-sm font-medium text-muted-foreground">
        {title}
      </h2>
      {children}
    </article>
  );
}

export function KeyFigureValue({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-3xl font-semibold tracking-tight tabular-nums">
      {children}
    </p>
  );
}
