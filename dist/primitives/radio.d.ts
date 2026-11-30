import { Radio as Base, RadioGroup as BaseGroup } from "@ui-sdk/react/radio";
import type { ComponentProps, ReactNode } from "react";
export declare function RadioGroup({ className, ...rest }: Omit<ComponentProps<typeof BaseGroup>, "className"> & {
    className?: string | undefined;
}): ReactNode;
export interface RadioProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
    children?: ReactNode;
}
export declare function Radio({ children, ...rest }: RadioProps): ReactNode;
