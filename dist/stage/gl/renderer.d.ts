import type { Theme } from "../../look";
import { type FieldMix } from "../field-state";
export interface Sizes {
    cssW: number;
    cssH: number;
    screenDpr: number;
}
export interface FieldInput {
    mix: FieldMix;
    theme: Theme;
}
export interface GlField {
    resize(sizes: Sizes): void;
    render(input: FieldInput, ambient: boolean): void;
    readL(points: readonly {
        x: number;
        y: number;
    }[]): number[];
    destroy(): void;
}
interface GlFieldEvents {
    lost(): void;
    restored(): void;
}
export declare function createGlField(canvas: HTMLCanvasElement, events: GlFieldEvents): GlField | null;
export declare const srgbBytesToL: (r: number, g: number, b: number) => number;
export {};
