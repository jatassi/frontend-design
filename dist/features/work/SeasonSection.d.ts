import type { ReactNode } from "react";
import { type StripCopy } from "./EpisodeStrip";
import type { SeasonView } from "./types";
export interface SeasonCopy {
    monitor: (season: SeasonView) => string;
    strip: StripCopy;
}
export interface SeasonSectionProps {
    view: SeasonView;
    copy: SeasonCopy;
    defaultOpen?: boolean | undefined;
    onMonitorChange?: ((on: boolean) => void) | undefined;
    actions?: ReactNode;
}
export declare function SeasonSection({ view, copy, defaultOpen, onMonitorChange, actions }: SeasonSectionProps): ReactNode;
