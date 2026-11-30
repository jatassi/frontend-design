import { type Art } from "./field-state";
export type ArtSource = ImageBitmap | HTMLCanvasElement | OffscreenCanvas | HTMLImageElement;
export declare function artFromSource(source: ArtSource): Art;
