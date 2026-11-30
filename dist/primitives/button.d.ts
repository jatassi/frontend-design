import { Button as Base } from "@ui-sdk/react/button";
import { type ComponentProps, type ReactNode } from "react";
import { type IconName } from "../icons";
type BaseProps = ComponentProps<typeof Base>;
export type ButtonVariant = "ink" | "secondary" | "ghost" | "danger" | "danger-solid";
export type ButtonSize = "md" | "sm";
export interface ButtonProps extends Omit<BaseProps, "children" | "className"> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: IconName;
    lead?: ReactNode;
    pendingLabel?: ReactNode;
    morphKey?: string | number;
    className?: string;
    children?: ReactNode;
}
export declare function Button({ variant, size, icon, lead, pendingLabel, morphKey, className, children, onClick, ref: outer, ...rest }: ButtonProps): ReactNode;
export interface IconButtonProps extends Omit<BaseProps, "children" | "className" | "aria-label"> {
    icon: IconName;
    label: string;
    size?: ButtonSize;
    className?: string;
}
export declare function IconButton({ icon, label, size, className, ...rest }: IconButtonProps): ReactNode;
export {};
