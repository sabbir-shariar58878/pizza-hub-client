import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // Client pages intentionally load API data in effects and update local
      // loading/data state, which this rule flags even for async fetches.
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
