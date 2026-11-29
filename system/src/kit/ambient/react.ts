import type { ArtworkId } from "../artwork/types";

export type AmbientSource = { kind: "neutral" } | { kind: "artwork"; id: ArtworkId; failed?: boolean };

export interface AmbientOptions {
  returnDelay?: number;
}

export function useAmbient(_source: AmbientSource, _opts?: AmbientOptions): void {}
