import type { Env, EnvOverrides, StageMode } from "./model";
export declare const phoneQuery = "(max-width: 720px)";
export declare function getEnv(): Env;
export declare function subscribeEnv(fn: () => void): () => void;
export declare function setEnvOverrides(next: EnvOverrides): void;
export declare function setStageMode(mode: StageMode): void;
