import { defineConfig, globalIgnores } from "eslint/config";
import typescriptEslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["**/dist/", "**/coverage/", "packages/native/lib/"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [typescriptEslint.configs.recommended],
  },
);
