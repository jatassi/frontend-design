import type { HTMLAttributes, ReactNode } from "react";
import { Chip } from "./chip";
import { cx } from "./cx";
import "./containers.css";

export interface TrayProps {
  title: ReactNode;
  lead?: ReactNode;
  count?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function Tray({ title, lead, count, actions, footer, className, children }: TrayProps): ReactNode {
  return (
    <section className={cx("k-tray", className)} data-rx="card">
      <header className="k-tray-head">
        <span className="k-tray-title">
          {lead}
          <b>{title}</b>
        </span>
        {count !== undefined || actions ? (
          <span className="k-tray-side">
            {count !== undefined ? <Chip variant="count">{count}</Chip> : null}
            {actions}
          </span>
        ) : null}
      </header>
      {children !== undefined ? <div className="k-tray-body">{children}</div> : null}
      {footer ? <footer className="k-tray-foot">{footer}</footer> : null}
    </section>
  );
}

export function TrayRow({ children, className, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode; [data: `data-${string}`]: string | undefined }): ReactNode {
  return (
    <div className={cx("k-row", className)} data-rx="row" {...rest}>
      {children}
    </div>
  );
}
