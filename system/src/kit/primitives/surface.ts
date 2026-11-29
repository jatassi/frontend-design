import { useRef, type RefObject } from "react";
import type { Material, SurfaceRole, SurfaceSpec } from "../stage/model";
import { useSurface } from "../stage/react";

export interface SurfaceAttrs {
  "data-role": SurfaceRole;
  "data-material": Material;
}

export function useRole<T extends HTMLElement>(spec: SurfaceSpec): [RefObject<T | null>, SurfaceAttrs] {
  const ref = useRef<T>(null);
  const material = useSurface(ref, spec);
  return [ref, { "data-role": spec.role, "data-material": material }];
}
