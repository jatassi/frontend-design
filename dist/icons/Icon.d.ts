import type { ReactNode } from "react";
import { type IconName } from "./paths";
export interface IconProps {
    name: IconName;
    size?: number | undefined;
    label?: string | undefined;
    className?: string | undefined;
}
export declare function Icon({ name, size, label, className }: IconProps): ReactNode;
