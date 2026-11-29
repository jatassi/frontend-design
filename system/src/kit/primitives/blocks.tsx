import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "../icons";
import { Chip } from "./chip";
import { useRole } from "./surface";
import "./containers.css";

export interface Stat {
  label: string;
  value: ReactNode;
  fact?: ReactNode;
}

export function Stats({ items }: { items: readonly Stat[] }): ReactNode {
  return (
    <dl className="k-stats" style={{ "--n": items.length } as CSSProperties}>
      {items.map((s) => (
        <div key={s.label} className="k-stat">
          <dt className="k-stat-label">{s.label}</dt>
          <dd className="k-stat-value">{s.value}</dd>
          {s.fact ? <dd className="k-stat-fact">{s.fact}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ icon, title, children, action }: EmptyStateProps): ReactNode {
  return (
    <div className="k-empty">
      <span className="k-empty-icon">
        <Icon name={icon} />
      </span>
      <b>{title}</b>
      {children ? <p>{children}</p> : null}
      {action}
    </div>
  );
}

export interface StandaloneCardProps {
  title: ReactNode;
  count?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function StandaloneCard({ title, count, className, children }: StandaloneCardProps): ReactNode {
  const [ref, attrs] = useRole<HTMLElement>({ role: "tray", motion: "scrolls" });
  return (
    <section ref={ref} className={className ? `k-card ${className}` : "k-card"} {...attrs}>
      <header className="k-card-head">
        <b>{title}</b>
        {count !== undefined ? <Chip variant="count">{count}</Chip> : null}
      </header>
      <div className="k-card-inner">{children}</div>
    </section>
  );
}

const numbers = new Intl.NumberFormat("en-US");

export interface LiveNumberProps {
  value: number;
  format?: (n: number) => string;
}

export function LiveNumber({ value, format }: LiveNumberProps): ReactNode {
  return <span className="k-live-number">{format ? format(value) : numbers.format(value)}</span>;
}
