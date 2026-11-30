import { Switch as Base } from "@ui-sdk/react/switch";
import type { ComponentProps, ReactNode } from "react";
export interface SwitchProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
    children?: ReactNode;
}
export declare function Switch({ children, ...rest }: SwitchProps): ReactNode;
