import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ms, reducedMotion, settleIn } from "../../motion/timing";
import { cx } from "../../primitives/cx";
import "./journey.css";

export interface SwapProps {
  swapKey: string;
  className?: string;
  children: ReactNode;
}

interface Shown {
  key: string;
  node: ReactNode;
}

export function Swap({ swapKey, className, children }: SwapProps): ReactNode {
  const now = useRef<HTMLSpanElement>(null);
  const leaving = useRef<HTMLSpanElement>(null);
  const last = useRef<Shown>({ key: swapKey, node: children });
  const [old, setOld] = useState<(Shown & { n: number }) | null>(null);
  const [key, setKey] = useState(swapKey);
  if (swapKey !== key) {
    setOld({ ...last.current, n: (old?.n ?? 0) + 1 });
    setKey(swapKey);
  }

  useLayoutEffect(() => {
    last.current = { key: swapKey, node: children };
  });

  useLayoutEffect(() => {
    const el = now.current;
    if (!el || old === null) return;
    const enter = settleIn(el);
    const gone = leaving.current;
    if (!gone) return () => enter.cancel();
    const exit = gone.animate(reducedMotion() ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, filter: "blur(0px)" }, { opacity: 0, filter: "blur(2px)" }], {
      duration: ms.out,
      easing: "ease",
      fill: "forwards",
    });
    const n = old.n;
    exit.finished.then(
      () => setOld((o) => (o?.n === n ? null : o)),
      () => {},
    );
    return () => {
      enter.cancel();
      exit.cancel();
    };
  }, [old]);

  return (
    <span className={cx("sw", className)}>
      <span ref={now} key={swapKey}>
        {children}
      </span>
      {old ? (
        <span ref={leaving} key={`old-${old.n}`} className="sw-old" aria-hidden="true" inert>
          {old.node}
        </span>
      ) : null}
    </span>
  );
}
