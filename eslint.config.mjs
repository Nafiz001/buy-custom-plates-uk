import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // ported three.js scene + libs from the RP builder (unchanged upstream code)
    "components/plate-builder/scene/**",
    "components/plate-builder/lib/**",
    "components/plate-builder/hooks/**",
  ]),
]);

export default eslintConfig;
