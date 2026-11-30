import type { Palette } from "../palette/palette";
import { type Ambient, type AmbientOptions, type AmbientSource } from "./ambient";
export type { AmbientOptions, AmbientSource } from "./ambient";
export declare function ambient(): Ambient;
export declare function useAmbient(source: AmbientSource, opts?: AmbientOptions | undefined): void;
export declare function useAmbientPalette(): Palette;
