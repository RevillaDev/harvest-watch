export type ProfileRegion = Readonly<{ code: string; name: string; priceRegionCode: string }>;

const DEPARTMENT_NAMES = [
  "Amazonas",
  "Áncash",
  "Apurímac",
  "Arequipa",
  "Ayacucho",
  "Cajamarca",
  "Callao",
  "Cusco",
  "Huancavelica",
  "Huánuco",
  "Ica",
  "Junín",
  "La Libertad",
  "Lambayeque",
  "Lima",
  "Loreto",
  "Madre de Dios",
  "Moquegua",
  "Pasco",
  "Piura",
  "Puno",
  "San Martín",
  "Tacna",
  "Tumbes",
  "Ucayali",
] as const;

export const PROFILE_REGIONS: readonly ProfileRegion[] = DEPARTMENT_NAMES.map((name, index) => {
  const code = String(index + 1).padStart(2, "0");
  return { code, name, priceRegionCode: `${code}0000` };
});

const LIMA_CODE = "15";

export function resolveProfileRegion(code: string | null): ProfileRegion {
  return (
    PROFILE_REGIONS.find((region) => region.code === code) ??
    PROFILE_REGIONS.find((region) => region.code === LIMA_CODE) ??
    PROFILE_REGIONS[0]
  );
}
