import { type ReactNode } from "react";
import type { ExposureView } from "./types";
export interface ExposureRouteProps {
    route: ExposureView;
    primary?: boolean | undefined;
    onFix?: (() => void) | undefined;
}
export declare function ExposureRoute({ route, primary, onFix }: ExposureRouteProps): ReactNode;
