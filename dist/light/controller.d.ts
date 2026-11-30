import { type LightKind } from "../look";
import { type Oklch } from "../palette/palette";
export interface LightOptions {
    kind: LightKind;
    active: boolean;
    colour?: Oklch | undefined;
    follow?: string | undefined;
}
export interface LightHandle {
    set(opts: LightOptions): void;
    dispose(): void;
}
export interface LightStats {
    frames: number;
    sources: number;
    lit: number;
    scriptMs: readonly number[];
    paintMs: readonly number[];
}
export declare function attachLight(host: HTMLElement): LightHandle;
export declare function freezeLight(at: number | null): void;
export declare function lightStats(): LightStats;
