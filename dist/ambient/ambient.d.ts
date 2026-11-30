import type { ArtworkId } from "../artwork/types";
import { type Palette } from "../palette/palette";
import type { Scene } from "../stage/model";
export type AmbientSource = {
    kind: "neutral";
} | {
    kind: "artwork";
    id: ArtworkId;
    failed?: boolean | undefined;
};
export interface AmbientOptions {
    returnDelay?: number | undefined;
}
export interface AmbientDeps {
    resolve(id: ArtworkId): Palette | Promise<Palette>;
    apply(scene: Scene): void;
    later(fn: () => void, ms: number): () => void;
}
export interface Ambient {
    claim(id: number, rank: number, source: AmbientSource): void;
    release(id: number, returnDelay: number): void;
    scene(): Scene;
    subscribe(fn: () => void): () => void;
}
export declare function createAmbient(deps: AmbientDeps): Ambient;
