import type { ReactNode } from "react";
import { cx } from "./cx";

export interface Fact {
  label: ReactNode;
  value: ReactNode;
  action?: ReactNode;
}

export interface FactsProps {
  items: readonly Fact[];
  className?: string | undefined;
}

export function Facts({ items, className }: FactsProps): ReactNode {
  return (
    <dl className={cx("k-facts", className)}>
      {items.map((f, i) => (
        <div key={i} className="k-fact">
          <dt className="k-fact-label">{f.label}</dt>
          <dd className="k-fact-value">{f.value}</dd>
          {f.action !== undefined ? <dd className="k-fact-action">{f.action}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
