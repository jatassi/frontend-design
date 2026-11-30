import { CollapsiblePanel as BasePanel, CollapsibleTrigger as BaseTrigger } from "@ui-sdk/react/collapsible";
import type { ComponentProps, ReactNode } from "react";
export { Collapsible } from "@ui-sdk/react/collapsible";
type Cls = {
    className?: string | undefined;
};
export declare function CollapsibleTrigger({ className, children, ...rest }: Omit<ComponentProps<typeof BaseTrigger>, "className" | "children"> & Cls & {
    children: ReactNode;
}): ReactNode;
export declare function CollapsiblePanel({ className, ...rest }: Omit<ComponentProps<typeof BasePanel>, "className"> & Cls): ReactNode;
