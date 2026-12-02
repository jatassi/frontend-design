import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MorphText } from "../../motion";
import { Button, Chip, Spinner, StatusMark, Tooltip, TrayRow } from "../../primitives";
import type { Point } from "../../stage/model";
import type { ExposureHop, ExposureState, ExposureView } from "./types";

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

type Reading = "fine" | "problem" | "fixing" | "unknown";

const readings: Record<ExposureState, Reading> = {
  exposed: "problem",
  fixing: "fixing",
  safe: "fine",
  reachable: "fine",
  untested: "unknown",
  unreachable: "problem",
};

const hopOf = (hop: string | ExposureHop): ExposureHop => (typeof hop === "string" ? { label: hop } : hop);

function HopFace({ hop }: { hop: ExposureHop }): ReactNode {
  return (
    <>
      {hop.status ? (
        <span className="er-mark" data-hop-dot="" aria-hidden="true">
          <StatusMark status={hop.status} size={14} />
        </span>
      ) : (
        <span className="er-dot" data-hop-dot="" aria-hidden="true" />
      )}
      <span className="er-hop-label">{hop.label}</span>
      {hop.note ? <span className="er-hop-note">{hop.note}</span> : null}
    </>
  );
}

const endOf = (i: number, count: number): "source" | "far" | undefined => (i === 0 ? "source" : i === count - 1 ? "far" : undefined);

function Hops({ route, selected, onSelect }: { route: ExposureView; selected: number | undefined; onSelect: ((index: number) => void) | undefined }): ReactNode {
  const path = useRef<HTMLDivElement>(null);
  const points = useHopPoints(path);
  const hops = route.hops.map(hopOf);
  const line = (
    <svg className="er-line" aria-hidden="true">
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} />
    </svg>
  );
  if (!onSelect) {
    return (
      <div ref={path} className="er-path" role="img" aria-label={route.path}>
        {line}
        {hops.map((hop, i) => (
          <span key={i} className="er-hop" data-end={endOf(i, hops.length)}>
            <HopFace hop={hop} />
          </span>
        ))}
      </div>
    );
  }
  return (
    <div ref={path} className="er-path" role="list" aria-label={route.path}>
      {line}
      {hops.map((hop, i) => (
        <span key={i} className="er-hop" role="listitem" data-end={endOf(i, hops.length)}>
          <button type="button" className="er-hop-btn" data-hover="fill" data-press="" aria-pressed={selected === i} aria-label={hop.name} onClick={() => onSelect(i)}>
            <HopFace hop={hop} />
          </button>
        </span>
      ))}
    </div>
  );
}

function Verdict({ route, status }: { route: ExposureView; status: "ok" | "bad" | "warn" | undefined }): ReactNode {
  const chip = (
    <Chip status={status} dot={status !== undefined}>
      <MorphText>{route.verdict}</MorphText>
    </Chip>
  );
  if (!route.definition) return chip;
  return (
    <Tooltip content={route.definition}>
      <span className="er-term" tabIndex={0} aria-description={route.definition}>
        {chip}
      </span>
    </Tooltip>
  );
}

export interface ExposureRouteProps {
  route: ExposureView;
  primary?: boolean | undefined;
  onFix?: (() => void) | undefined;
  /** Makes each hop a button that reports its index, such as to open the hop in an inspector. */
  onSelectHop?: ((index: number) => void) | undefined;
  /** The index of the hop shown as pressed. */
  selectedHop?: number | undefined;
  /** Sits after the verdict, such as the route's menu. */
  actions?: ReactNode;
}

export function ExposureRoute({ route, primary = false, onFix, onSelectHop, selectedHop, actions }: ExposureRouteProps): ReactNode {
  const reading = readings[route.state];
  const severity = route.severity ?? "bad";
  const open = reading === "problem" || reading === "fixing";
  const fixing = reading === "fixing";
  const status = reading === "fine" ? "ok" : reading === "unknown" ? undefined : severity;
  return (
    <TrayRow className="er" data-state={route.state}>
      <div className="er-top">
        <b className="er-title">{route.title}</b>
        <div className="er-route">
          <Hops route={route} selected={selectedHop} onSelect={onSelectHop} />
        </div>
        <span className="er-verdict">
          <Verdict route={route} status={status} />
          {actions}
        </span>
      </div>
      <Reveal open={open}>
        <div className="er-detail">
          <p className="er-risk">
            <StatusMark status={severity} size={16} />
            <span>{route.risk}</span>
          </p>
          {route.fix === undefined ? null : (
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
          )}
        </div>
      </Reveal>
    </TrayRow>
  );
}
