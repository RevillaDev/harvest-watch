import { Hourglass } from "lucide-react";
import { useId } from "react";

type PendingSourceNoticeProps = {
  title: string;
  message: string;
};

export function PendingSourceNotice({ title, message }: PendingSourceNoticeProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-card p-5 text-card-foreground"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={headingId} className="text-base font-semibold">
          {title}
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          <Hourglass aria-hidden="true" className="size-3.5" />
          Fuente por integrar
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </section>
  );
}
