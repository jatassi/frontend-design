import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ease, ms, reducedMotion } from "../motion/timing";
import { cx } from "./cx";
import { StatusMark, type Status } from "./status-mark";
import "./step-trail.css";

export type StepStatus = "done" | "running" | "failed" | "waiting";

export interface Step {
  id: string;
  label: ReactNode;
  status: StepStatus;
  meta?: ReactNode;
  detail?: ReactNode;
}

const markOf: Record<StepStatus, Status> = { done: "ok", running: "run", failed: "bad", waiting: "wait" };

function Mark({ status }: { status: StepStatus }): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(status);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || first.current === status) return;
    first.current = status;
    el.animate(
      reducedMotion() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }],
      { duration: ms.state, easing: ease },
    );
  }, [status]);
  return (
    <span ref={ref} className="k-step-mark">
      <StatusMark status={markOf[status]} />
    </span>
  );
}

function Detail({ open, children }: { open: boolean; children: ReactNode }): ReactNode {
  const last = useRef<ReactNode>(children);
  if (open) last.current = children;
  return (
    <div className="k-step-detail" data-open={open ? "" : undefined} aria-hidden={open ? undefined : true}>
      <div className="k-step-detail-in">
        <div className="k-step-detail-body">{last.current}</div>
      </div>
    </div>
  );
}

export function StepTrail({ steps, className }: { steps: readonly Step[]; className?: string }): ReactNode {
  return (
    <ol className={cx("k-steps", className)}>
      {steps.map((s) => {
        const open = (s.status === "running" || s.status === "failed") && s.detail !== undefined;
        return (
          <li key={s.id} className="k-step" data-status={s.status}>
            <div className="k-step-row">
              <Mark status={s.status} />
              <span className="k-step-label">{s.label}</span>
              {s.meta !== undefined ? <span className="k-step-meta">{s.meta}</span> : null}
            </div>
            <Detail open={open}>{s.detail}</Detail>
          </li>
        );
      })}
    </ol>
  );
}
