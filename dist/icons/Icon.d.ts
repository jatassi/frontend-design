import type { ReactNode } from "react";
import { type IconName } from "./paths";
export interface IconProps {
    name: IconName;
    size?: number;
    label?: string;
    className?: string;
}
export declare function Icon({ name, size, label, className }: IconProps): ReactNode;
