import { defineConfig } from "vite";

export default defineConfig({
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
