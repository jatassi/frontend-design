import type { Oklch } from "../palette/palette";
declare const artworkBrand: unique symbol;
export type ArtworkId = string & {
    readonly [artworkBrand]: "ArtworkId";
};
export declare const artworkId: (id: string) => ArtworkId;
export type ArtKind = "poster" | "backdrop";
export interface At {
    x: number;
    y: number;
}
export type Stop = readonly [at: number, color: Oklch];
export interface ArtDisc {
    kind: "sun" | "moon";
    color: Oklch;
    at: At;
    r: number;
    halo?: number;
    haloColor?: Oklch;
}
export type ArtLayer = {
    kind: "sky";
    stops: readonly Stop[];
} | {
    kind: "glow";
    at: At;
    r: number;
    color: Oklch;
    strength: number;
    squash?: number;
} | {
    kind: "disc";
    disc: ArtDisc;
} | {
    kind: "stars";
    count: number;
    color: Oklch;
    top: number;
    bottom: number;
} | {
    kind: "ridges";
    count: number;
    top: number;
    bottom: number;
    far: Oklch;
    near: Oklch;
    haze: Oklch;
    roughness: number;
    amplitude: number;
    rim?: Oklch;
} | {
    kind: "water";
    horizon: number;
    far: Oklch;
    near: Oklch;
    shimmer: Oklch;
    glint?: {
        x: number;
        width: number;
        color: Oklch;
    };
    bars?: {
        count: number;
        color: Oklch;
    };
} | {
    kind: "posts";
    from: At;
    to: At;
    count: number;
    color: Oklch;
} | {
    kind: "planet";
    at: At;
    r: number;
    body: Oklch;
    limb: Oklch;
    light: number;
    glow: number;
} | {
    kind: "orbit";
    at: At;
    rx: number;
    ry: number;
    tilt: number;
    color: Oklch;
    dash?: number;
    body?: {
        t: number;
        r: number;
        color: Oklch;
    };
} | {
    kind: "trajectory";
    from: At;
    apex: At;
    color: Oklch;
    body: {
        r: number;
        color: Oklch;
    };
} | {
    kind: "ripples";
    at: At;
    count: number;
    spacing: number;
    color: Oklch;
    wobble: number;
} | {
    kind: "lanterns";
    count: number;
    top: number;
    bottom: number;
    core: Oklch;
    edge: Oklch;
    glow: Oklch;
} | {
    kind: "beacon";
    at: At;
    height: number;
    color: Oklch;
    beam: Oklch;
    angle: number;
    spread: number;
} | {
    kind: "cranes";
    base: number;
    count: number;
    near: Oklch;
    far: Oklch;
} | {
    kind: "rain";
    count: number;
    angle: number;
    color: Oklch;
    length: number;
} | {
    kind: "fog";
    y: number;
    height: number;
    color: Oklch;
    density: number;
} | {
    kind: "bulb";
    at: At;
    r: number;
    color: Oklch;
    cord: Oklch;
    glow: number;
} | {
    kind: "floor";
    y: number;
    color: Oklch;
    edge: Oklch;
    light?: {
        x: number;
        width: number;
        color: Oklch;
    };
} | {
    kind: "dots";
    at: At;
    cols: number;
    rows: number;
    gap: number;
    r: number;
    color: Oklch;
    fill: Oklch;
    filled: (col: number, row: number) => boolean;
} | {
    kind: "ruled";
    gap: number;
    color: Oklch;
    margin?: {
        x: number;
        color: Oklch;
    };
} | {
    kind: "sketch";
    y: number;
    color: Oklch;
    marks: number;
    sprig?: Oklch;
} | {
    kind: "road";
    vanish: At;
    width: number;
    surface: Oklch;
    line: Oklch;
    lamps: {
        count: number;
        head: Oklch;
        post: Oklch;
        glow: number;
    };
} | {
    kind: "arch";
    at: At;
    w: number;
    h: number;
    wall: Oklch;
    opening: Oklch;
    spill: Oklch;
} | {
    kind: "shafts";
    from: At;
    count: number;
    spread: number;
    color: Oklch;
    length: number;
} | {
    kind: "motes";
    count: number;
    color: Oklch;
    top: number;
    bottom: number;
    size: number;
} | {
    kind: "figures";
    x: number;
    spread: number;
    base: number;
    count: number;
    color: Oklch;
    height: number;
} | {
    kind: "pylons";
    x: number;
    dir: 1 | -1;
    base: number;
    count: number;
    color: Oklch;
    height: number;
} | {
    kind: "rows";
    vanish: At;
    count: number;
    ground: Oklch;
    canopy: Oklch;
    light: Oklch;
} | {
    kind: "sparks";
    count: number;
    color: Oklch;
    from: number;
    to: number;
};
export interface ArtTitle {
    place: "top" | "middle" | "bottom";
    align: "start" | "centre";
    size: number;
    weight: 400 | 500 | 600;
    color: Oklch;
    upper?: boolean;
    track?: number;
    lines?: readonly string[];
    credit?: string;
}
export interface ArtRecipe {
    title: string;
    seed: number;
    layers: readonly ArtLayer[];
    type: ArtTitle;
    wideCentre?: number;
    grain?: number;
    vignette?: number;
}
export {};
