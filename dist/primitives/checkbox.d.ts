import { Checkbox as Base } from "@ui-sdk/react/checkbox";
import type { ComponentProps, ReactNode } from "react";
export interface CheckboxProps extends Omit<ComponentProps<typeof Base>, "children" | "className"> {
    children?: ReactNode;
    className?: string | undefined;
    /** `lg` draws a 24px box, a whole pointer target for a box with no label beside it, such as one laid over a card. */
    size?: "md" | "lg" | undefined;
}
export declare function Checkbox({ children, className, size, ...rest }: CheckboxProps): ReactNode;
