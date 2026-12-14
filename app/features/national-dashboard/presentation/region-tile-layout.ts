export type RegionTile = Readonly<{
  departmentCode: string;
  name: string;
  abbreviation: string;
  column: number;
  row: number;
}>;

export const REGION_TILES: readonly RegionTile[] = [
  { departmentCode: "24", name: "Tumbes", abbreviation: "TUM", column: 1, row: 1 },
  { departmentCode: "16", name: "Loreto", abbreviation: "LOR", column: 4, row: 1 },
  { departmentCode: "20", name: "Piura", abbreviation: "PIU", column: 1, row: 2 },
  { departmentCode: "01", name: "Amazonas", abbreviation: "AMA", column: 3, row: 2 },
  { departmentCode: "22", name: "San Martín", abbreviation: "SAM", column: 4, row: 2 },
  { departmentCode: "14", name: "Lambayeque", abbreviation: "LAM", column: 1, row: 3 },
  { departmentCode: "06", name: "Cajamarca", abbreviation: "CAJ", column: 2, row: 3 },
  { departmentCode: "10", name: "Huánuco", abbreviation: "HUC", column: 4, row: 3 },
  { departmentCode: "25", name: "Ucayali", abbreviation: "UCA", column: 5, row: 3 },
  { departmentCode: "13", name: "La Libertad", abbreviation: "LAL", column: 2, row: 4 },
  { departmentCode: "02", name: "Áncash", abbreviation: "ANC", column: 3, row: 4 },
  { departmentCode: "19", name: "Pasco", abbreviation: "PAS", column: 4, row: 4 },
  { departmentCode: "07", name: "Callao", abbreviation: "CAL", column: 2, row: 5 },
  { departmentCode: "15", name: "Lima", abbreviation: "LIM", column: 3, row: 5 },
  { departmentCode: "12", name: "Junín", abbreviation: "JUN", column: 4, row: 5 },
  { departmentCode: "17", name: "Madre de Dios", abbreviation: "MDD", column: 6, row: 5 },
  { departmentCode: "11", name: "Ica", abbreviation: "ICA", column: 3, row: 6 },
  { departmentCode: "09", name: "Huancavelica", abbreviation: "HUV", column: 4, row: 6 },
  { departmentCode: "08", name: "Cusco", abbreviation: "CUS", column: 5, row: 6 },
  { departmentCode: "05", name: "Ayacucho", abbreviation: "AYA", column: 4, row: 7 },
  { departmentCode: "03", name: "Apurímac", abbreviation: "APU", column: 5, row: 7 },
  { departmentCode: "21", name: "Puno", abbreviation: "PUN", column: 6, row: 7 },
  { departmentCode: "04", name: "Arequipa", abbreviation: "ARE", column: 5, row: 8 },
  { departmentCode: "18", name: "Moquegua", abbreviation: "MOQ", column: 6, row: 8 },
  { departmentCode: "23", name: "Tacna", abbreviation: "TAC", column: 6, row: 9 },
];
