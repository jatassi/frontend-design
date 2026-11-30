import type { LightKind } from "../look";
export interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
}
export interface Emitter {
    x: number;
    y: number;
    i: number;
    r: number;
    reach: number;
}
export interface Wave {
    x: number;
    y: number;
    at: number;
    width: number;
    i: number;
}
export interface Frame {
    emitters: Emitter[];
    wave: Wave | null;
}
export interface Follow {
    y: number;
    top: boolean;
    row: {
        x: number;
        y: number;
    } | null;
    landed: number;
}
export interface Shape {
    host: Box;
    radius: number;
    scale: number;
    follow: Follow | null;
}
interface Ramp {
    from: number;
    to: number;
    at: number;
    dur: number;
}
export type Run = {
    kind: "alive";
    reduced: boolean;
    start: number;
    level: Ramp;
} | {
    kind: "precious";
    reduced: boolean;
    start: number;
    cut: Ramp | null;
};
export interface Sample {
    frame: Frame;
    still: number;
}
export declare const timing: {
    readonly aliveIn: 0.6;
    readonly aliveOut: 0.35;
    readonly sweep: 1.1;
    readonly precious: 2.6;
    readonly cut: 0.3;
    readonly reduced: 0.3;
    readonly reducedOut: 0.2;
    readonly reducedHold: 1.6;
    readonly glide: 0.5;
};
export declare const easeOut: (u: number) => number;
export declare function begin(kind: LightKind, t: number, reduced: boolean): Run;
export declare function release(run: Run, t: number): Run;
export declare function resume(run: Extract<Run, {
    kind: "alive";
}>, t: number): Run;
export declare const lit: (run: Run) => boolean;
export declare function perimeter(b: Box, radius: number): number;
export declare function rimPoint(b: Box, radius: number, s: number): {
    x: number;
    y: number;
};
export declare function sample(run: Run, p: Shape, t: number): Sample | null;
export {};
