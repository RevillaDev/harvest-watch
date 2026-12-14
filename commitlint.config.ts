const PROJECT_SCOPES = [
  "national-dashboard",
  "el-nino",
  "emergencies",
  "prices",
  "region-profile",
  "weather",
  "shared-ui",
  "shared-domain",
  "shared-application",
  "shared-infrastructure",
  "shared-lib",
  "docs",
  "adr",
  "deps",
  "config",
];

const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "header-max-length": [2, "always", 72],
    "body-max-line-length": [2, "always", 72],
    "scope-enum": [2, "always", PROJECT_SCOPES],
  },
};

export default config;
