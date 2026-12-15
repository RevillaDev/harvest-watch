import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("el-nino", "routes/el-nino.tsx"),
  route("zonas-afectadas", "routes/affected-zones.tsx"),
  route("zonas-afectadas.csv", "routes/affected-zones-csv.ts"),
  route("precios", "routes/prices.tsx"),
  route("precios.csv", "routes/prices-csv.ts"),
  route("ficha-regional", "routes/region-profile.tsx"),
  route("buscar-lugares", "routes/place-search.ts"),
] satisfies RouteConfig;
