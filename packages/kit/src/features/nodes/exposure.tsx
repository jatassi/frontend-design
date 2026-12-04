import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode, type RefObject } from "react";
import { MorphText } from "../../motion";
import { Button, Chip, Spinner, StatusMark, Term, TrayRow } from "../../primitives";
import { cx } from "../../primitives/cx";
import type { Point } from "../../stage/model";
import type { ExposureHop, ExposureState, ExposureView } from "./types";

const same = (a: readonly Point[], b: readonly Point[]): boolean =>
  a.length === b.length && a.every((p, i) => p.x === b[i]?.x && p.y === b[i]?.y);

interface HopLayout {
  points: readonly Point[];
  stacked: boolean;
}

const minHopGap = 16;

// The hops stand in a row while their words fit side by side, and stack in
// a column when they don't. The words' widths don't depend on the layout,
// so the choice is stable.
const fitsInRow = (host: HTMLElement, width: number): boolean => {
  const hops = [...host.querySelectorAll<HTMLElement>(".er-hop")];
  const words = hops.map((hop) => Math.max(0, ...[...hop.querySelectorAll<HTMLElement>("[data-hop-dot], .er-hop-label, .er-hop-note")].map((e) => e.getBoundingClientRect().width)));
  return words.reduce((sum, w) => sum + w, 0) + minHopGap * (hops.length - 1) <= width;
};

function useHopLayout(ref: RefObject<HTMLDivElement | null>): HopLayout {
  const [layout, setLayout] = useState<HopLayout>({ points: [], stacked: false });
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    const measure = (): void => {
      const box = host.getBoundingClientRect();
      const stacked = !fitsInRow(host, box.width);
      const points = [...host.querySelectorAll<HTMLElement>("[data-hop-dot]")].map((dot) => {
        const r = dot.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2 - box.left), y: Math.round(r.top + r.height / 2 - box.top) };
      });
      setLayout((prev) => (prev.stacked === stacked && same(prev.points, points) ? prev : { points, stacked }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [ref]);
  return layout;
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
  unreachable: "problem",
  unchecked: "unknown",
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
      {hop.result ? <span className="er-sr">, {hop.result}</span> : null}
      {hop.note ? <span className="er-hop-note"> {hop.note}</span> : null}
    </>
  );
}

const endOf = (i: number, count: number): "source" | "far" | undefined => (i === 0 ? "source" : i === count - 1 ? "far" : undefined);

function Hops({ route, selected, onSelect }: { route: ExposureView; selected: number | undefined; onSelect: ((index: number) => void) | undefined }): ReactNode {
  const path = useRef<HTMLDivElement>(null);
  const { points, stacked } = useHopLayout(path);
  const hops = route.hops.map(hopOf);
  const line = (
    <svg className="er-line" aria-hidden="true">
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} />
    </svg>
  );
  if (!onSelect) {
    return (
      <div ref={path} className="er-path" role="img" aria-label={route.path} data-stacked={stacked || undefined}>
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
    <div ref={path} className="er-path" role="list" aria-label={route.path} data-stacked={stacked || undefined}>
      {line}
      {hops.map((hop, i) => (
        <span key={i} className="er-hop" role="listitem" data-end={endOf(i, hops.length)}>
          <button type="button" className="er-hop-btn" data-hover="fill" data-press="" aria-pressed={selected === i} onClick={() => onSelect(i)}>
            <HopFace hop={hop} />
          </button>
        </span>
      ))}
    </div>
  );
}

const defined = (definition: string | undefined, look: ReactNode): ReactNode => (definition ? <Term definition={definition}>{look}</Term> : look);

function Verdict({ route, status }: { route: ExposureView; status: "ok" | "bad" | "warn" | undefined }): ReactNode {
  return (
    <>
      {route.verdict === undefined
        ? null
        : defined(
            route.definition,
            <Chip status={status} dot={status !== undefined}>
              <MorphText>{route.verdict}</MorphText>
            </Chip>,
          )}
      {route.untested ? defined(route.untested.definition, <Chip>{route.untested.label}</Chip>) : null}
    </>
  );
}

export interface ExposureRouteProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  route: ExposureView;
  primary?: boolean | undefined;
  onFix?: (() => void) | undefined;
  /** Makes each hop a button that reports its index, such as to open the hop in an inspector. */
  onSelectHop?: ((index: number) => void) | undefined;
  /** The index of the hop shown as pressed. */
  selectedHop?: number | undefined;
  /** Sits after the verdict, such as the route's menu. */
  actions?: ReactNode;
  /** Lines under the hops, such as the public address, a skipped check or who tested it. */
  detail?: ReactNode;
}

const statusOf = (reading: Reading, route: ExposureView, severity: "bad" | "warn"): "ok" | "bad" | "warn" | undefined => {
  if (reading === "unknown") return undefined;
  if (reading === "fine") return route.untested ? undefined : "ok";
  return severity;
};

/** Other props, such as `id` for an anchor, go to the row. */
export function ExposureRoute({ route, primary = false, onFix, onSelectHop, selectedHop, actions, detail, className, ...rest }: ExposureRouteProps): ReactNode {
  const reading = readings[route.state];
  const severity = route.severity ?? "bad";
  const fixing = reading === "fixing";
  const open = (reading === "problem" || fixing) && (route.risk !== undefined || route.fix !== undefined);
  const status = statusOf(reading, route, severity);
  const folded = route.folded === true || route.hops.length === 0;
  return (
    <TrayRow {...rest} className={cx("er", className)} data-state={route.state} data-folded={folded ? "" : undefined}>
      <div className="er-top">
        <span className="er-head">
          <b className="er-title">{route.title}</b>
          {route.kind ? <span className="er-kind">{defined(route.kind.definition, route.kind.label)}</span> : null}
        </span>
        {folded ? null : (
          <div className="er-route">
            <Hops route={route} selected={selectedHop} onSelect={onSelectHop} />
          </div>
        )}
        <span className="er-verdict">
          <Verdict route={route} status={status} />
          {actions}
        </span>
      </div>
      {detail === undefined ? null : <div className="er-lines">{detail}</div>}
      <Reveal open={open}>
        <div className="er-detail">
          {route.risk === undefined ? null : (
            <p className="er-risk">
              <StatusMark status={severity} size={16} />
              <span>{route.risk}</span>
            </p>
          )}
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
