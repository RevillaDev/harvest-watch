const CENTS_PER_SOL = 100;

export function convertToPricePerKilogram(
  publishedPrice: number,
  kilogramsPerUnit: number,
): number {
  const publishedCents = Math.round(publishedPrice * CENTS_PER_SOL);
  return Math.round(publishedCents / kilogramsPerUnit) / CENTS_PER_SOL;
}

export function calculatePriceVariationPercentage(
  previousPrice: number | null,
  currentPrice: number | null,
): number | null {
  if (previousPrice === null || currentPrice === null || previousPrice === 0) {
    return null;
  }
  return ((currentPrice - previousPrice) / previousPrice) * 100;
}
