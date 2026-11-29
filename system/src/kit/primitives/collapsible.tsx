import { CollapsiblePanel as BasePanel, CollapsibleTrigger as BaseTrigger } from "@ui-sdk/react/collapsible";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../icons";
import { cx } from "./cx";
import "./collapsible.css";

export { Collapsible } from "@ui-sdk/react/collapsible";

type Cls = { className?: string };

export function CollapsibleTrigger({ className, children, ...rest }: Omit<ComponentProps<typeof BaseTrigger>, "className" | "children"> & Cls & { children: ReactNode }): ReactNode {
  return (
    <BaseTrigger className={cx("k-collapse-trigger", className)} {...rest}>
      <span className="k-collapse-label">{children}</span>
      <Icon name="chevron-down" size={14} className="k-collapse-chevron" />
    </BaseTrigger>
  );
}

export function CollapsiblePanel({ className, ...rest }: Omit<ComponentProps<typeof BasePanel>, "className"> & Cls): ReactNode {
  return <BasePanel className={cx("k-collapse-panel", className)} {...rest} />;
}
