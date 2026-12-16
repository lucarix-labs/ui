import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        web: "src/web.ts",
        native: "src/native.ts",
      },
      formats: ["es"],
    },
    minify: false,
    rolldownOptions: {
      external: [/^libphonenumber-js\//, /^react(?:\/|$)/, "react-native"],
      output: { banner: '"use client";' },
    },
  },
});
