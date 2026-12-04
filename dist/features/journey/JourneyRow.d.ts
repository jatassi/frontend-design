import { type RenderProp } from "@ui-sdk/react/primitive";
import { type ReactNode } from "react";
import { type ButtonSize } from "../../primitives/button";
import type { JourneyCopy, JourneyView } from "./types";
/** Where a row's title leads. The link covers the whole row. */
export interface TitleLink {
    href?: string | undefined;
    /** The link element, such as a router's link. Its own props win over the kit's, so it can carry its own target and `href` can be left out. */
    link?: RenderProp | undefined;
    onOpen?: (() => void) | undefined;
}
export interface JourneyRowProps extends TitleLink {
    view: JourneyView;
    copy: JourneyCopy;
    flipKey?: string | undefined;
    onSearchAgain?: (() => void) | undefined;
    onBlocklist?: (() => void) | undefined;
}
export declare function useActionSize(): ButtonSize;
export declare function JourneyTitle({ title, href, link, onOpen }: {
    title: string;
} & TitleLink): ReactNode;
export declare function Narration({ view }: {
    view: JourneyView;
}): ReactNode;
export declare function JourneyRow({ view, copy, flipKey, href, link, onOpen, onSearchAgain, onBlocklist }: JourneyRowProps): ReactNode;
