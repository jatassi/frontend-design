import type { HTMLAttributes, ReactNode } from "react";
import { Chip } from "./chip";
import { useRole } from "./surface";
import "./containers.css";

export interface TrayProps {
  title: ReactNode;
  lead?: ReactNode;
  count?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  motion?: "static" | "scrolls";
  className?: string;
  children?: ReactNode;
}

export function Tray({ title, lead, count, actions, footer, motion = "scrolls", className, children }: TrayProps): ReactNode {
  const [ref, attrs] = useRole<HTMLElement>({ role: "tray", motion });
  return (
    <section ref={ref} className={className ? `k-tray ${className}` : "k-tray"} {...attrs}>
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
    <div className={className ? `k-row ${className}` : "k-row"} {...rest}>
      {children}
    </div>
  );
}
