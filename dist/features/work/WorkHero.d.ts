import type { ReactNode } from "react";
import type { HeroView } from "./types";
export interface WorkHeroProps {
    view: HeroView;
    actions?: ReactNode;
    /**
     * The title's heading level: 1 for the page's own heading, 2 (the default)
     * inside a page that has one, or null for a page whose bar already names
     * it, which shows the title and hides it from assistive technology.
     */
    titleLevel?: 1 | 2 | null | undefined;
    /** The chips' list name, such as "Download status". */
    chipsLabel?: string | undefined;
}
export declare function WorkHero({ view, actions, titleLevel, chipsLabel }: WorkHeroProps): ReactNode;
