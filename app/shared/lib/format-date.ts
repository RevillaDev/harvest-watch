type DayOfYear = {
  year: number;
  month: number;
  day: number;
};

const SHORT_SPANISH_MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "set",
  "oct",
  "nov",
  "dic",
];

export function formatShortDate({ year, month, day }: DayOfYear): string {
  return `${day} ${SHORT_SPANISH_MONTHS[month - 1]} ${year}`;
}

const SPANISH_MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Setiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export function formatMonthName(month: number): string {
  return SPANISH_MONTH_NAMES[month - 1] ?? "";
}
