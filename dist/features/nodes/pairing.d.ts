import { type ReactNode } from "react";
import type { PairingCodeView, PairingCopy, PairingView } from "./types";
/** The Join Codes that may still pair a Node, each with a revoke button. */
export interface PairingOpenCodes {
    title: string;
    /** The revoke button's visible label. Each code's `revoke` is its accessible name. */
    revoke: string;
    codes: readonly PairingCodeView[];
    /** Return a promise to show the button pending until it settles. */
    onRevoke: (id: string) => void | Promise<unknown>;
}
/** For a new Node that cannot reach the host: `content` (such as a form for its Node address) behind a button labelled `ask`. */
export interface PairingAddress {
    ask: string;
    /** Shows `content` without the button, such as while the host dials an address. */
    open?: boolean | undefined;
    content: ReactNode;
}
export interface PairingCardProps {
    view: PairingView;
    copy: PairingCopy;
    /** `card` (the default) is a standalone card with light, for open space. `plain` has no card and no light, for inside a dialog, a sheet or a float, which give it their title. */
    variant?: "card" | "plain" | undefined;
    /** Makes a Join Code, from `idle` or to replace an `unshown`, `expired` or `revoked` one. Return a promise to show the button pending until it settles. */
    onStart?: (() => void | Promise<unknown>) | undefined;
    onChoose?: ((groups: readonly string[]) => void) | undefined;
    /** Listed until a Node pairs. */
    openCodes?: PairingOpenCodes | undefined;
    /** Shown under the waiting line. */
    address?: PairingAddress | undefined;
}
export declare function PairingCard({ variant, ...props }: PairingCardProps): ReactNode;
