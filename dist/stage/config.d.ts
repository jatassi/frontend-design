import type { StageConfig } from "./model";
export declare const getStageConfig: () => StageConfig;
export declare function subscribeStageConfig(fn: () => void): () => void;
export declare function configureStage(next: StageConfig): void;
