export type KeyFood = Readonly<{ productCode: string; name: string }>;

export const KEY_FOODS: readonly KeyFood[] = [
  { productCode: "0104", name: "Papa" },
  { productCode: "0401", name: "Arroz" },
  { productCode: "0611", name: "Limón" },
  { productCode: "0212", name: "Cebolla" },
  { productCode: "0228", name: "Tomate" },
  { productCode: "0629", name: "Plátano" },
];

export function productCodeOfVariety(varietyCode: string): string {
  return varietyCode.slice(0, 4);
}
