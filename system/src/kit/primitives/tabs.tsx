import { Tabs as Base, TabsIndicator, TabsList as BaseList, TabsPanel as BasePanel, TabsTab } from "@ui-sdk/react/tabs";
import type { ComponentProps, ReactNode } from "react";
import "./tabs.css";

type Cls = { className?: string };
const cx = (base: string, extra?: string): string => (extra ? `${base} ${extra}` : base);

export function Tabs({ className, ...rest }: Omit<ComponentProps<typeof Base>, "className"> & Cls): ReactNode {
  return <Base className={cx("k-tabs", className)} {...rest} />;
}

export function TabsList({ className, children, ...rest }: Omit<ComponentProps<typeof BaseList>, "className" | "children"> & Cls & { children: ReactNode }): ReactNode {
  return (
    <BaseList className={cx("k-tabs-list", className)} {...rest}>
      {children}
      <TabsIndicator className="k-tabs-line" />
    </BaseList>
  );
}

export function Tab({ className, ...rest }: Omit<ComponentProps<typeof TabsTab>, "className"> & Cls): ReactNode {
  return <TabsTab className={cx("k-tab", className)} {...rest} />;
}

export function TabsPanel({ className, ...rest }: Omit<ComponentProps<typeof BasePanel>, "className"> & Cls): ReactNode {
  return <BasePanel className={cx("k-tabs-panel", className)} {...rest} />;
}
