import { type ReactNode } from "react";
import type { LightKind } from "../look";
import type { Oklch } from "../palette/palette";
export interface LightProps {
    kind: LightKind;
    active: boolean;
    colour?: Oklch | undefined;
    follow?: string | undefined;
    className?: string | undefined;
    children?: ReactNode;
}
export declare function Light({ kind, active, colour, follow, className, children }: LightProps): ReactNode;
