import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("el-nino", "routes/el-nino.tsx"),
  route("zonas-afectadas", "routes/affected-zones.tsx"),
  route("precios", "routes/prices.tsx"),
  route("precios.csv", "routes/prices-csv.ts"),
] satisfies RouteConfig;
