import type { ReactNode } from "react";
import type { PosterView } from "./types";
export interface PosterProps {
    view: PosterView;
    href: string;
    onOpen?: () => void;
    markEdge?: "top" | "bottom";
}
export declare function Poster({ view, href, onOpen, markEdge }: PosterProps): ReactNode;
