import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: { web: "src/web.tsx", native: "src/native.tsx" },
      formats: ["es"],
    },
    minify: false,
    rolldownOptions: {
      external: [
        /^react(?:\/|$)/,
        "react-native",
        "react-native-svg",
        "@lucarix/tokens",
      ],
    },
  },
});
