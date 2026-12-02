import { type ReactNode } from "react";
import type { ExposureView } from "./types";
export interface ExposureRouteProps {
    route: ExposureView;
    primary?: boolean | undefined;
    onFix?: (() => void) | undefined;
    /** Makes each hop a button that reports its index, such as to open the hop in an inspector. */
    onSelectHop?: ((index: number) => void) | undefined;
    /** The index of the hop shown as pressed. */
    selectedHop?: number | undefined;
    /** Sits after the verdict, such as the route's menu. */
    actions?: ReactNode;
}
export declare function ExposureRoute({ route, primary, onFix, onSelectHop, selectedHop, actions }: ExposureRouteProps): ReactNode;
