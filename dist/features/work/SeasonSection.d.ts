import type { ReactNode } from "react";
import type { SeasonView } from "./types";
export interface SeasonSectionProps {
    view: SeasonView;
    defaultOpen?: boolean;
    onMonitorChange?: (on: boolean) => void;
    actions?: ReactNode;
}
export declare function SeasonSection({ view, defaultOpen, onMonitorChange, actions }: SeasonSectionProps): ReactNode;
