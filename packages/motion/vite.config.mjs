import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: { web: "src/web.tsx", native: "src/native.tsx" },
      formats: ["es"],
    },
    minify: false,
    rolldownOptions: {
      output: { banner: '"use client";' },
      external: [
        /^react(?:\/|$)/,
        "react-native",
        /^@lucarix\/hooks\//,
        "@lucarix/tokens",
      ],
    },
  },
});
