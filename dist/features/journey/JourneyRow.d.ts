import { type ReactNode } from "react";
import { type ButtonSize } from "../../primitives/button";
import type { JourneyCopy, JourneyView } from "./types";
export interface JourneyRowProps {
    view: JourneyView;
    copy: JourneyCopy;
    flipKey?: string | undefined;
    href?: string | undefined;
    onOpen?: (() => void) | undefined;
    onSearchAgain?: (() => void) | undefined;
    onBlocklist?: (() => void) | undefined;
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
export declare function JourneyRow({ view, copy, flipKey, href, onOpen, onSearchAgain, onBlocklist }: JourneyRowProps): ReactNode;
