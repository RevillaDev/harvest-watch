import boundaries from "eslint-plugin-boundaries";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const FEATURE_LAYERS = ["domain", "application", "infrastructure", "presentation"] as const;
const SHARED_AREAS = ["domain", "application", "infrastructure", "ui", "lib"] as const;

const featureLayerElements = FEATURE_LAYERS.map((layer) => ({
  type: `feature-${layer}`,
  pattern: `app/features/*/${layer}`,
  capture: ["feature"],
  partialMatch: false,
}));

const sharedAreaElements = SHARED_AREAS.map((area) => ({
  type: `shared-${area}`,
  pattern: `app/shared/${area}`,
  partialMatch: false,
}));

const sameFeature = (...layers: string[]) => ({
  to: {
    element: {
      types: layers.map((layer) => `feature-${layer}`),
      captured: { feature: "{{ from.element.captured.feature }}" },
    },
  },
});

const sharedAreas = (...areas: string[]) => ({
  to: { element: { types: areas.map((area) => `shared-${area}`) } },
});

const featureRootFile = (category: string) => ({
  element: { types: ["feature-root"] },
  file: { categories: [category] },
});

const anyFeaturePublicApi = { to: featureRootFile("public-api") };
const anyFeatureComposition = { to: featureRootFile("composition") };
const externalOrCoreModule = { to: { module: { origin: ["external", "core"] } } };

export default defineConfig([
  globalIgnores(["build/", ".react-router/", "node_modules/", "coverage/", "docs/research/"]),
  tseslint.configs.recommended,
  reactHooks.configs.flat["recommended-latest"],
  {
    files: ["app/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "import/resolver": {
        typescript: { project: "./tsconfig.json" },
        node: { extensions: [".ts", ".tsx", ".d.ts"] },
      },
      "boundaries/elements": [
        ...featureLayerElements,
        ...sharedAreaElements,
        {
          type: "feature-root",
          pattern: "app/features/*",
          capture: ["feature"],
          partialMatch: false,
        },
        { type: "route", pattern: "app/routes", partialMatch: false },
        { type: "app-shell", pattern: "app", partialMatch: false },
      ],
      "boundaries/files": [
        { pattern: "app/**/*.test.{ts,tsx}", category: "test" },
        { pattern: "app/features/*/composition.server.ts", category: "composition" },
        { pattern: "app/features/*/index.ts", category: "public-api" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          checkAllOrigins: true,
          policies: [
            {
              from: { element: { types: ["feature-domain"] } },
              allow: [sameFeature("domain"), sharedAreas("domain")],
            },
            {
              from: { element: { types: ["feature-application"] } },
              allow: [sameFeature("domain", "application"), sharedAreas("domain", "application")],
            },
            {
              from: { element: { types: ["feature-infrastructure"] } },
              allow: [
                sameFeature("domain", "application", "infrastructure"),
                sharedAreas("domain", "application", "infrastructure", "lib"),
                externalOrCoreModule,
              ],
            },
            {
              from: { element: { types: ["feature-presentation"] } },
              allow: [
                sameFeature("application", "presentation"),
                sharedAreas("ui", "lib"),
                anyFeaturePublicApi,
                externalOrCoreModule,
              ],
            },
            {
              from: featureRootFile("composition"),
              allow: [
                sameFeature("domain", "application", "infrastructure"),
                sharedAreas("infrastructure"),
              ],
            },
            {
              from: featureRootFile("public-api"),
              allow: sameFeature("domain", "application", "infrastructure", "presentation"),
            },
            {
              from: { element: { types: ["route"] } },
              allow: [
                anyFeaturePublicApi,
                anyFeatureComposition,
                sharedAreas("ui", "lib"),
                externalOrCoreModule,
              ],
            },
            {
              from: { element: { types: ["app-shell"] } },
              allow: [
                anyFeaturePublicApi,
                anyFeatureComposition,
                sharedAreas("ui", "lib"),
                externalOrCoreModule,
              ],
            },
            {
              from: { element: { types: ["shared-domain"] } },
              allow: sharedAreas("domain"),
            },
            {
              from: { element: { types: ["shared-application"] } },
              allow: sharedAreas("domain", "application"),
            },
            {
              from: { element: { types: ["shared-infrastructure"] } },
              allow: [
                sharedAreas("domain", "application", "infrastructure", "lib"),
                externalOrCoreModule,
              ],
            },
            {
              from: { element: { types: ["shared-ui"] } },
              allow: [sharedAreas("ui", "lib"), externalOrCoreModule],
            },
            {
              from: { element: { types: ["shared-lib"] } },
              allow: [sharedAreas("lib"), externalOrCoreModule],
            },
            {
              from: { file: { categories: ["test"] } },
              allow: externalOrCoreModule,
            },
          ],
        },
      ],
    },
  },
]);
