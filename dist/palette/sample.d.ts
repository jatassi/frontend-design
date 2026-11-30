import type { ArtworkId } from "../artwork/types";
import { type Palette } from "./palette";
export declare function samplePixels(rgba: Uint8ClampedArray, width: number, height: number, source?: ArtworkId | "neutral"): Palette;
export declare function artworkPalette(id: ArtworkId): Promise<Palette>;
export declare const peekPalette: (id: ArtworkId) => Palette | undefined;
