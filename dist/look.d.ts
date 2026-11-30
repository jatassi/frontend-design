import type { Oklch, Palette } from "./palette/palette";
export type Theme = "dark" | "light";
export type LightKind = "precious" | "alive";
export declare const themes: readonly ["dark", "light"];
export interface LightColour {
    wash: Oklch;
    rim: Oklch;
    hot: Oklch;
}
export declare function lightColour(source: Palette | Oklch, theme: Theme): LightColour;
