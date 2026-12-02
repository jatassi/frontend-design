import { type HTMLAttributes, type ReactNode } from "react";
import type { ExposureView } from "./types";
export interface ExposureRouteProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    route: ExposureView;
    primary?: boolean | undefined;
    onFix?: (() => void) | undefined;
    /** Makes each hop a button that reports its index, such as to open the hop in an inspector. */
    onSelectHop?: ((index: number) => void) | undefined;
    /** The index of the hop shown as pressed. */
    selectedHop?: number | undefined;
    /** Sits after the verdict, such as the route's menu. */
    actions?: ReactNode;
    /** Lines under the hops, such as the public address, a skipped check or who tested it. */
    detail?: ReactNode;
}
/** Other props, such as `id` for an anchor, go to the row. */
export declare function ExposureRoute({ route, primary, onFix, onSelectHop, selectedHop, actions, detail, className, ...rest }: ExposureRouteProps): ReactNode;
