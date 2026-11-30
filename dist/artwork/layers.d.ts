import { type Frame } from "./frame";
import { type Rng } from "./noise";
import type { ArtLayer } from "./types";
type Layer<K extends ArtLayer["kind"]> = Extract<ArtLayer, {
    kind: K;
}>;
export declare function paintLayer<K extends ArtLayer["kind"]>(f: Frame, layer: Layer<K> & {
    kind: K;
}, rng: Rng): void;
export {};
