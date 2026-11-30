export type Rng = () => number;
export declare function mulberry32(seed: number): Rng;
export declare function hash2(x: number, y: number, seed: number): number;
export declare function fbm1(x: number, seed: number, octaves?: number, roughness?: number): number;
