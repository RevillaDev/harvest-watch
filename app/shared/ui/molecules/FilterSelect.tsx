import { useId } from "react";

const SELECT_CLASS_NAME =
  "h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30";

type FilterSelectProps = {
  label: string;
  name: string;
  defaultValue: string;
  isDisabled?: boolean;
  children: React.ReactNode;
};

export function FilterSelect({
  label,
  name,
  defaultValue,
  isDisabled = false,
  children,
}: FilterSelectProps) {
  const selectId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium">
        {label}
      </label>
      <select
        key={defaultValue}
        id={selectId}
        name={name}
        defaultValue={defaultValue}
        disabled={isDisabled}
        className={SELECT_CLASS_NAME}
      >
        {children}
      </select>
    </div>
  );
}
