import type { Config } from "prettier";

const config: Config = {
  printWidth: 100,
  plugins: ["prettier-plugin-tailwindcss"],
  tailwindStylesheet: "./app/app.css",
  tailwindFunctions: ["cn", "cva"],
};

export default config;
