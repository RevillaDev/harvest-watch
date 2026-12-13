import { CloudOff } from "lucide-react";
import { useId } from "react";

type UnavailableDataNoticeProps = {
  title: string;
  message: string;
};

export function UnavailableDataNotice({ title, message }: UnavailableDataNoticeProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-card p-5 text-card-foreground"
    >
      <h2 id={headingId} className="text-base font-semibold">
        {title}
      </h2>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <CloudOff aria-hidden="true" className="size-4 shrink-0" />
        {message}
      </p>
    </section>
  );
}
