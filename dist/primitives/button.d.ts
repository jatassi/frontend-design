import { Button as Base } from "@ui-sdk/react/button";
import { type ComponentProps, type ReactNode } from "react";
import { type IconName } from "../icons";
type BaseProps = ComponentProps<typeof Base>;
type Press = NonNullable<BaseProps["onClick"]>;
export type ButtonVariant = "ink" | "secondary" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "md" | "sm";
export interface ButtonProps extends Omit<BaseProps, "children" | "className" | "onClick"> {
    onClick?: Press | undefined;
    variant?: ButtonVariant | undefined;
    size?: ButtonSize | undefined;
    icon?: IconName | undefined;
    lead?: ReactNode;
    pendingLabel?: ReactNode;
    morphKey?: string | number | undefined;
    className?: string | undefined;
    children?: ReactNode;
}
export declare function Button({ variant, size, icon, lead, pendingLabel, morphKey, className, children, onClick, ref: outer, ...rest }: ButtonProps): ReactNode;
export interface IconButtonProps extends Omit<BaseProps, "children" | "className" | "aria-label"> {
    icon: IconName;
    label: string;
    size?: ButtonSize | undefined;
    className?: string | undefined;
}
export declare function IconButton({ icon, label, size, className, ...rest }: IconButtonProps): ReactNode;
export {};
