import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import type { LightKind } from "../look";
import type { Oklch } from "../palette/palette";
import { cx } from "../primitives/cx";
import { attachLight, type LightHandle, type LightOptions } from "./controller";
import "./light.css";

export type Receiver = "ground" | "card" | "row" | "raised" | "chip" | "text";

const colourKey = (c: Oklch | undefined): string => (c ? `${c.l} ${c.c} ${c.h}` : "");

export function useLight(ref: RefObject<HTMLElement | null>, { kind, active, colour, follow }: LightOptions): void {
  const handle = useRef<LightHandle | null>(null);
  const latest = useRef(colour);
  latest.current = colour;
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const h = attachLight(host);
    handle.current = h;
    return () => {
      h.dispose();
      handle.current = null;
    };
  }, [ref]);
  const tone = colourKey(colour);
  useEffect(() => {
    handle.current?.set({ kind, active, colour: latest.current, follow });
  }, [kind, active, tone, follow]);
}

export interface LightProps {
  kind: LightKind;
  active: boolean;
  colour?: Oklch;
  follow?: string;
  className?: string;
  children?: ReactNode;
}

export function Light({ kind, active, colour, follow, className, children }: LightProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  useLight(ref, { kind, active, colour, follow });
  return (
    <div ref={ref} className={cx("k-light", className)} data-light={kind}>
      {children}
    </div>
  );
}
