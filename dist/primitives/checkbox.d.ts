import { Checkbox as Base } from "@ui-sdk/react/checkbox";
import type { ComponentProps, ReactNode } from "react";
export interface CheckboxProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
    children?: ReactNode;
    className?: string | undefined;
}
export declare function Checkbox({ children, className, ...rest }: CheckboxProps): ReactNode;
