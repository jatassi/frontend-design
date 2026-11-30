import { Tabs as Base, TabsList as BaseList, TabsPanel as BasePanel, TabsTab } from "@ui-sdk/react/tabs";
import type { ComponentProps, ReactNode } from "react";
type Cls = {
    className?: string | undefined;
};
export declare function Tabs({ className, ...rest }: Omit<ComponentProps<typeof Base>, "className"> & Cls): ReactNode;
export declare function TabsList({ className, children, ...rest }: Omit<ComponentProps<typeof BaseList>, "className" | "children"> & Cls & {
    children: ReactNode;
}): ReactNode;
export declare function Tab({ className, ...rest }: Omit<ComponentProps<typeof TabsTab>, "className"> & Cls): ReactNode;
export declare function TabsPanel({ className, ...rest }: Omit<ComponentProps<typeof BasePanel>, "className"> & Cls): ReactNode;
export {};
