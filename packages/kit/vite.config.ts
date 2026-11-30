import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

const tailwindEntry: Plugin = {
  name: "kit-tailwind-entry",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "tailwind.css", source: readFileSync(new URL("src/tailwind.css", import.meta.url), "utf8") });
  },
};

export default defineConfig({
  plugins: [tailwindEntry],
  build: {
    target: "es2022",
    minify: false,
    cssMinify: true,
    cssCodeSplit: true,
    lib: {
      entry: { index: "src/index.ts", "features/index": "src/features/index.ts", "stage/index": "src/stage/index.ts", styles: "src/styles.css", tokens: "src/css/tokens.css" },
      formats: ["es"],
    },
    rolldownOptions: {
      external: [/^react(\/|$)/, /^react-dom(\/|$)/, /^@ui-sdk\//, /^skullet(\/|$)/],
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
});
