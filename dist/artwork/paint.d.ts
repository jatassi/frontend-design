import type { ArtKind, ArtRecipe } from "./types";
export interface ArtSize {
    w: number;
    h: number;
}
export declare const artSize: Record<ArtKind, ArtSize>;
export declare const paintSize: (cssW: number, cssH: number, dpr: number) => ArtSize;
export declare const outgrown: (have: ArtSize | null, want: ArtSize) => boolean;
export declare function frameCentre(span: number, wideCentre?: number): number;
export declare function paint(recipe: ArtRecipe, kind: ArtKind, size?: ArtSize): HTMLCanvasElement;
