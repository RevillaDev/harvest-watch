const MINUS_SIGN = "−";
const THOUSANDS_SEPARATOR = "\u00a0";

export function formatDecimal(value: number, fractionDigits: number): string {
  const absoluteText = Math.abs(value).toFixed(fractionDigits).replace(".", ",");
  return isNegativeAfterRounding(value, fractionDigits)
    ? `${MINUS_SIGN}${absoluteText}`
    : absoluteText;
}

export function formatSignedDecimal(value: number, fractionDigits: number): string {
  const text = formatDecimal(value, fractionDigits);
  return value > 0 && !roundsToZero(value, fractionDigits) ? `+${text}` : text;
}

export function formatGroupedDecimal(value: number, fractionDigits: number): string {
  const text = formatDecimal(value, fractionDigits);
  const [integerPart, fractionPart] = text.split(",");
  const groupedIntegerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEPARATOR);
  return fractionPart === undefined ? groupedIntegerPart : `${groupedIntegerPart},${fractionPart}`;
}

function isNegativeAfterRounding(value: number, fractionDigits: number): boolean {
  return value < 0 && !roundsToZero(value, fractionDigits);
}

function roundsToZero(value: number, fractionDigits: number): boolean {
  return Number(Math.abs(value).toFixed(fractionDigits)) === 0;
}
