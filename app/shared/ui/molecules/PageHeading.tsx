type PageHeadingProps = {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
};

export function PageHeading({ eyebrow, title, children }: PageHeadingProps) {
  return (
    <div className="flex max-w-3xl flex-col gap-2">
      <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
      {children ? <div className="text-muted-foreground">{children}</div> : null}
    </div>
  );
}
