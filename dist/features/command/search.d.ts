import type { PaletteGroup, PaletteItem } from "./types";
export declare function searchPalette(groups: readonly PaletteGroup[], suggestions: readonly PaletteGroup[], query: string): PaletteGroup[];
export declare const firstItem: (groups: readonly PaletteGroup[]) => PaletteItem | null;
