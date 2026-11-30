import { type ReactNode } from "react";
import type { ExposureView } from "./types";
export interface ExposureRouteProps {
    route: ExposureView;
    primary?: boolean;
    onFix?: () => void;
}
export declare function ExposureRoute({ route, primary, onFix }: ExposureRouteProps): ReactNode;
