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
    // Agent skills installed by `npx skills add`. Third-party source we do not
    // maintain, and it drowned the report for our own files.
    ".agents/**",
    ".claude/**",
  ]),
  {
    rules: {
      // A leading underscore is the convention for a binding that exists only
      // to be discarded — `const { secret: _secret, ...rest } = payload` is the
      // clearest way to strip a field, and flagging it trains people to stop
      // doing it.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },
]);

export default eslintConfig;
