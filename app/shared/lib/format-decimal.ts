const MINUS_SIGN = "−";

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

function isNegativeAfterRounding(value: number, fractionDigits: number): boolean {
  return value < 0 && !roundsToZero(value, fractionDigits);
}

function roundsToZero(value: number, fractionDigits: number): boolean {
  return Number(Math.abs(value).toFixed(fractionDigits)) === 0;
}
