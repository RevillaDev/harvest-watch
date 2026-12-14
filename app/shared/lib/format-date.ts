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

const LIMA_TIME_ZONE = "America/Lima";

const LIMA_DATE_PARTS = new Intl.DateTimeFormat("en-US", {
  timeZone: LIMA_TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDateTimeInLima(epochMilliseconds: number): string {
  const parts = Object.fromEntries(
    LIMA_DATE_PARTS.formatToParts(epochMilliseconds).map((part) => [part.type, part.value]),
  );
  const date = formatShortDate({
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
  });
  return `${date}, ${parts.hour}:${parts.minute}`;
}
