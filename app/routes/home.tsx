import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Panel nacional · Harvest Watch" },
    {
      name: "description",
      content:
        "Cómo afectan El Niño, el clima y las emergencias a los cultivos y al precio de los alimentos en cada región del Perú.",
    },
  ];
}

export default function Home() {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="text-3xl font-semibold tracking-tight">Panel nacional</h1>
      <p className="text-muted-foreground">Esta pantalla está en construcción.</p>
    </div>
  );
}
