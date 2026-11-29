import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MorphText } from "../../motion";
import { Button, Chip, Spinner, StatusMark, TrayRow } from "../../primitives";
import type { Point } from "../../stage/model";
import { Light } from "../../stage/react";
import type { ExposureView } from "./types";
import "./nodes.css";

const same = (a: readonly Point[], b: readonly Point[]): boolean =>
  a.length === b.length && a.every((p, i) => p.x === b[i]?.x && p.y === b[i]?.y);

function useHopPoints(ref: RefObject<HTMLDivElement | null>): readonly Point[] {
  const [points, setPoints] = useState<readonly Point[]>([]);
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    const measure = (): void => {
      const box = host.getBoundingClientRect();
      const next = [...host.querySelectorAll<HTMLElement>("[data-hop-dot]")].map((dot) => {
        const r = dot.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2 - box.left), y: Math.round(r.top + r.height / 2 - box.top) };
      });
      setPoints((prev) => (same(prev, next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [ref]);
  return points;
}

function Reveal({ open, children }: { open: boolean; children: ReactNode }): ReactNode {
  const last = useRef<ReactNode>(children);
  if (open) last.current = children;
  return (
    <div className="er-reveal" data-open={open || undefined} aria-hidden={open ? undefined : true} inert={!open}>
      <div className="er-reveal-in">{last.current}</div>
    </div>
  );
}

export interface ExposureRouteProps {
  route: ExposureView;
  primary?: boolean;
  onFix?: () => void;
}

export function ExposureRoute({ route, primary = false, onFix }: ExposureRouteProps): ReactNode {
  const path = useRef<HTMLDivElement>(null);
  const points = useHopPoints(path);
  const lit = route.state !== "safe";
  const fixing = route.state === "fixing";
  return (
    <TrayRow className="er" data-state={route.state}>
      <div className="er-top">
        <b className="er-title">{route.title}</b>
        <Light kind="dangerous" shape="beam" path={points} active={lit && points.length > 1} className="er-light">
          <div ref={path} className="er-path" role="img" aria-label={route.hops.join(" to ")}>
            <svg className="er-line" aria-hidden="true">
              <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} />
            </svg>
            {route.hops.map((hop, i) => (
              <span key={hop} className="er-hop" data-end={i === 0 ? "source" : i === route.hops.length - 1 ? "far" : undefined}>
                <span className="er-dot" data-hop-dot="" aria-hidden="true" />
                <span className="er-hop-label">{hop}</span>
              </span>
            ))}
          </div>
        </Light>
        <span className="er-verdict">
          <Chip status={route.state === "safe" ? "ok" : "bad"} dot>
            <MorphText>{route.verdict}</MorphText>
          </Chip>
        </span>
      </div>
      <Reveal open={lit}>
        <div className="er-detail">
          <p className="er-risk">
            <StatusMark status="bad" size={16} />
            <span>{route.risk}</span>
          </p>
          <Button
            variant={primary ? "ink" : "secondary"}
            className="er-fix"
            disabled={!onFix}
            lead={fixing ? <Spinner /> : undefined}
            icon={fixing ? undefined : "lock"}
            onClick={fixing ? undefined : onFix}
          >
            {route.fix}
          </Button>
        </div>
      </Reveal>
    </TrayRow>
  );
}
