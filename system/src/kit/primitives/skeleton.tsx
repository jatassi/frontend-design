import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ms, reducedMotion, rippleDelay, settleIn } from "../motion/timing";
import { cx } from "./cx";
import "../motion/shimmer.css";
import "./skeleton.css";

const showAfter = 150;

type Phase = "waiting" | "bones" | "handover" | "content";

export interface SkeletonProps {
  loading: boolean;
  bones: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Skeleton({ loading, bones, children, className }: SkeletonProps): ReactNode {
  const [phase, setPhase] = useState<Phase>(loading ? "waiting" : "content");
  const [wasLoading, setWasLoading] = useState(loading);
  const content = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);

  if (loading !== wasLoading) {
    setWasLoading(loading);
    setPhase(loading ? "waiting" : phase === "bones" ? "handover" : "content");
  }

  useEffect(() => {
    if (phase !== "waiting") return;
    const t = setTimeout(() => setPhase("bones"), showAfter);
    return () => clearTimeout(t);
  }, [phase]);

  useLayoutEffect(() => {
    if (phase !== "handover") return;
    const rows = [...(content.current?.children ?? [])];
    const ghosts = [...(over.current?.children ?? [])];
    const reduce = reducedMotion();
    const runs = ghosts.map((g, i) =>
      g.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduce ? ms.label : ms.state,
        delay: reduce ? 0 : rippleDelay(i),
        easing: "ease",
        fill: "forwards",
      }),
    );
    rows.forEach((r, i) => settleIn(r, reduce ? 0 : rippleDelay(i)));
    let live = true;
    Promise.all(runs.map((a) => a.finished)).then(
      () => live && setPhase("content"),
      () => {},
    );
    return () => {
      live = false;
      for (const a of runs) a.cancel();
    };
  }, [phase]);

  const cls = cx("k-skel", className);
  if (phase === "waiting" || phase === "bones")
    return (
      <div className={cls} data-phase={phase} aria-busy="true">
        <div className="k-skel-bones" aria-hidden="true">
          {bones}
        </div>
      </div>
    );
  return (
    <div className={cls} data-phase={phase}>
      <div ref={content}>
        {children}
      </div>
      {phase === "handover" ? (
        <div ref={over} className="k-skel-over" aria-hidden="true">
          {bones}
        </div>
      ) : null}
    </div>
  );
}

export function Bone({ text, width }: { text?: string; width?: string }): ReactNode {
  return (
    <span className="k-bone" style={width ? { width } : undefined}>
      {text ?? " "}
    </span>
  );
}
