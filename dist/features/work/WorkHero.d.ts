import type { ReactNode } from "react";
import type { HeroView } from "./types";
export interface WorkHeroProps {
    view: HeroView;
    actions?: ReactNode;
}
export declare function WorkHero({ view, actions }: WorkHeroProps): ReactNode;
