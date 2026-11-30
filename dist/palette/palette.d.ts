import type { ArtworkId } from "../artwork/types";
export interface Oklch {
    l: number;
    c: number;
    h: number;
}
export interface Swatch {
    color: Oklch;
    weight: number;
    at: {
        x: number;
        y: number;
    };
}
export interface Palette {
    source: ArtworkId | "neutral";
    key: Oklch;
    swatches: readonly Swatch[];
    meanL: number;
    colourless: boolean;
}
export declare const neutralPalette: Palette;
export declare const oklchCss: ({ l, c, h }: Oklch, alpha?: number) => string;
