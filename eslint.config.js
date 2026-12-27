import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "node_modules", ".claude", "recordings"] },
  js.configs.recommended,
  { files: ["src/**/*.{ts,tsx}"], extends: [tseslint.configs.recommended, reactHooks.configs.flat.recommended], languageOptions: { globals: globals.browser } },
  { files: ["demo/**/*.js"], languageOptions: { globals: globals.browser } },
  { files: ["*.config.js", "scripts/**/*.mjs", "tests/**/*.mjs"], languageOptions: { globals: globals.node } },
);
