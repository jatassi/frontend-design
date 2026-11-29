import { useRef, type RefObject } from "react";
import { useSurface, type Material, type SurfaceRole, type SurfaceSpec } from "../../kit";

export interface SurfaceAttrs {
  "data-role": SurfaceRole;
  "data-material": Material;
}

export function useRole<T extends HTMLElement>(spec: SurfaceSpec): [RefObject<T | null>, SurfaceAttrs] {
  const ref = useRef<T>(null);
  const material = useSurface(ref, spec);
  return [ref, { "data-role": spec.role, "data-material": material }];
}
