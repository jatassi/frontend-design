import { type ReactNode } from "react";
import { type ButtonSize } from "../../primitives/button";
import type { JourneyView } from "./types";
export interface JourneyRowProps {
    view: JourneyView;
    flipKey?: string;
    href?: string;
    onOpen?: () => void;
    onSearchAgain?: () => void;
    onBlocklist?: () => void;
}
export declare function useActionSize(): ButtonSize;
export declare function JourneyTitle({ title, href, onOpen }: {
    title: string;
    href?: string | undefined;
    onOpen?: (() => void) | undefined;
}): ReactNode;
export declare function Narration({ view }: {
    view: JourneyView;
}): ReactNode;
export declare function JourneyRow({ view, flipKey, href, onOpen, onSearchAgain, onBlocklist }: JourneyRowProps): ReactNode;
