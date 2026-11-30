import type { Palette } from "../palette/palette";
import { type ArtSource } from "./art";
import type { Art } from "./field-state";
import type { Point, Scene, StageProbe } from "./model";
export interface Stage {
    attach(canvas: HTMLCanvasElement, cssHost: HTMLElement): () => void;
    setScene(scene: Scene): void;
    setSceneWithBitmap(palette: Palette, source: ArtSource | null): void;
    probe(points?: readonly Point[] | undefined): StageProbe;
}
export declare function artFor(source: ArtSource): Art;
export declare function createStage(): Stage;
