// src/artwork/font.ts
var fontStack = () => getComputedStyle(document.documentElement).getPropertyValue("--font").trim() || "sans-serif";
export { fontStack };
