import { type RenderProp } from "@ui-sdk/react/primitive";
import type { ReactNode } from "react";
import type { PosterView } from "./types";
export interface PosterProps {
    view: PosterView;
    /** The link target. Leave it out when `render` is a link that sets its own. */
    href?: string | undefined;
    onOpen?: (() => void) | undefined;
    markEdge?: "top" | "bottom" | undefined;
    /** The link element, such as a router's link with its own props. The kit's props merge into it. */
    render?: RenderProp | undefined;
}
export declare function Poster({ view, href, onOpen, markEdge, render }: PosterProps): ReactNode;
