import type { ReactNode } from "react";
import type { Piece, RevealSpec } from "skullet";
import { Skeleton as Skullet, SkulletProvider, type SkeletonProps } from "skullet/react";
import { ms, reducedMotion, rippleDelay } from "../motion/timing";
import "./skeleton.css";

const showAfter = 150;

const byRow = ({ unit, reveal }: Piece): number => (unit ? rippleDelay(Math.round((unit.top - reveal.top) / unit.height)) : 0);

const reveal: RevealSpec = {
  hold: showAfter,
  duration: ms.state,
  order: byRow,
  choose: (c) => {
    if (c.input || c.waited < showAfter) return { duration: 0 };
    if (reducedMotion()) return { order: "together", duration: ms.label };
    return {};
  },
};

export type { SkeletonProps };

export function Skeleton<T>(props: SkeletonProps<T>): ReactNode {
  return (
    <SkulletProvider reveal={reveal}>
      <Skullet {...props} />
    </SkulletProvider>
  );
}
