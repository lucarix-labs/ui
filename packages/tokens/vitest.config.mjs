import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    coverage: {
      include: ["src/**/*.ts"],
      reporter: ["text"],
      thresholds: { branches: 90, functions: 90, lines: 90, statements: 90 },
    },
  },
});
