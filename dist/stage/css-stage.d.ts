import type { Theme } from "../look";
import { type FieldState, type Transition } from "./field-state";
export interface CssStage {
    show(tr: Transition, now: number, theme: Theme): void;
    destroy(): void;
}
export declare function paintField(state: FieldState, theme: Theme, viewW: number, viewH: number, w: number, h: number, offset: number): Uint8ClampedArray<ArrayBuffer>;
export declare function createCssStage(host: HTMLElement): CssStage;
