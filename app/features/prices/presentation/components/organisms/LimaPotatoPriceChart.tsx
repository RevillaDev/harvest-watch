import type { LimaPotatoPricesBlock } from "../../../application/use-cases/get-lima-potato-prices";

type LimaPotatoPriceChartProps = {
  limaPotatoPrices: LimaPotatoPricesBlock;
};

export function LimaPotatoPriceChart({ limaPotatoPrices }: LimaPotatoPriceChartProps) {
  return <section aria-label={limaPotatoPrices.status} />;
}
