import { type Art } from "./field-state";
export type ArtSource = ImageBitmap | HTMLCanvasElement | OffscreenCanvas | HTMLImageElement;
export declare function blur(src: Float32Array, w: number, h: number, sigma: number): Float32Array;
export declare function artFromSource(source: ArtSource): Art;
