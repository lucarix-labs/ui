import { defineConfig } from "vitest/config";

// Run the same regression cases through the entry points installed by consumers.
export default defineConfig({
  resolve: {
    alias: {
      "../src/index.js": "@lucarix/forms",
      "../src/web.js": "@lucarix/forms/web",
      "../src/native.js": "@lucarix/forms/native",
    },
  },
});
