import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    {
      name: "lucarix-styles-declaration",
      apply: "build",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "styles.css.d.ts",
          source: "export {};\n",
        });
      },
    },
  ],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "index.js",
      cssFileName: "styles",
    },
    rolldownOptions: {
      external: [
        /^@lucarix\/hooks(?:\/|$)/,
        "@lucarix/tokens",
        "clsx",
        /^react(?:-dom)?(?:\/|$)/,
        /^@radix-ui\//,
      ],
      output: { banner: '"use client";' },
    },
  },
});
