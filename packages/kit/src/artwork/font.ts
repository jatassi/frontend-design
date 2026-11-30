export const fontStack = (): string => getComputedStyle(document.documentElement).getPropertyValue("--font").trim() || "sans-serif";
