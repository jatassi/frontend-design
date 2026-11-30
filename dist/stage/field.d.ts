import { type Palette } from "../palette/palette";
import type { Theme } from "../look";
import { type Art } from "./field-state";
import type { Point, StageMode, StageProbe } from "./model";
export type Backend = "auto" | "gl" | "css";
export interface FieldLook {
    theme: Theme;
    reduceMotion: boolean;
    forceCss: boolean;
}
export interface Field {
    attach(canvas: HTMLCanvasElement | null, cssHost: HTMLElement | null): () => void;
    show(palette: Palette, art: Art | null): void;
    configure(look: FieldLook): void;
    renderNow(): void;
    mode(): StageMode;
    active(): "gl" | "css" | "none";
    probe(points?: readonly Point[] | undefined): StageProbe;
    subscribe(fn: () => void): () => void;
}
export declare function createField(backend?: Backend): Field;
