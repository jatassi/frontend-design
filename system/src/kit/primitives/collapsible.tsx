import { Collapsible as Base, CollapsiblePanel as BasePanel, CollapsibleTrigger as BaseTrigger } from "@ui-sdk/react/collapsible";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../icons";
import "./collapsible.css";

type Cls = { className?: string };
const cx = (base: string, extra?: string): string => (extra ? `${base} ${extra}` : base);

export function Collapsible({ className, ...rest }: Omit<ComponentProps<typeof Base>, "className"> & Cls): ReactNode {
  return <Base className={cx("k-collapsible", className)} {...rest} />;
}

export function CollapsibleTrigger({ className, children, ...rest }: Omit<ComponentProps<typeof BaseTrigger>, "className" | "children"> & Cls & { children: ReactNode }): ReactNode {
  return (
    <BaseTrigger className={cx("k-collapse-trigger", className)} {...rest}>
      <span className="k-collapse-label">{children}</span>
      <Icon name="chevron-down" size={14} className="k-collapse-chevron" />
    </BaseTrigger>
  );
}

export function CollapsiblePanel({ className, children, ...rest }: Omit<ComponentProps<typeof BasePanel>, "className"> & Cls): ReactNode {
  return (
    <BasePanel className={cx("k-collapse-panel", className)} {...rest}>
      {children}
    </BasePanel>
  );
}
