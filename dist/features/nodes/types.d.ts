import type { Status } from "../../primitives";
export type NodeStanding = "online" | "reconnecting" | "offline" | "lapsed" | "restarting";
export interface RoleChipView {
    key: string;
    label: string;
    state: "holding" | "covering" | "covered";
    note?: string | undefined;
}
export interface NodeRowView {
    id: string;
    name: string;
    standing: NodeStanding;
    word: string;
    line: string;
    activity: string;
    roles: readonly RoleChipView[];
    notice?: {
        level: "warning" | "error";
        text: string;
    } | undefined;
}
/**
 * How a route reads. A route that should stay closed is `exposed` (the risk),
 * `fixing` or `safe`. A route that should be reachable is `reachable`,
 * `unreachable` (the problem) or `fixing`. `unchecked` is a route with no
 * result yet, which reads neutral.
 */
export type ExposureState = "exposed" | "fixing" | "safe" | "reachable" | "unreachable" | "unchecked";
/** A word with what it means, which opens on hover, focus and tap. */
export interface ExposureTerm {
    label: string;
    definition?: string | undefined;
}
export interface ExposureHop {
    label: string;
    /** The hop's result in words, such as "Fails", read after the label and not shown: its mark shows it. */
    result?: string | undefined;
    status?: Status | undefined;
    /** A short line under the label, such as "not reached". */
    note?: string | undefined;
}
export interface ExposureView {
    id: string;
    title: string;
    hops: readonly (string | ExposureHop)[];
    /** The hops read as one accessible name: the picture's, or the list's when the hops are buttons. */
    path: string;
    state: ExposureState;
    /** The verdict chip's word. Without it, no chip, such as for an `unchecked` route. */
    verdict?: string | undefined;
    /** What the verdict means, shown on hover and focus and read as its description. */
    definition?: string | undefined;
    /** What kind of route it is, shown with the title. */
    kind?: ExposureTerm | undefined;
    /** Marks a route no outside test confirmed: a chip beside the verdict, and a reachable route reads neutral, not green. */
    untested?: ExposureTerm | undefined;
    /** Draws one line, the title, kind, verdict and actions, with no hops: for a route that works and was tested. */
    folded?: boolean | undefined;
    /** How loud the problem reads: `bad` (the default) or `warn`. */
    severity?: "bad" | "warn" | undefined;
    /** The problem in a sentence, shown while the route has one. */
    risk?: string | undefined;
    /** The fix button's label, shown with the risk. */
    fix?: string | undefined;
}
export interface RoleGroupView {
    group: string;
    roles: readonly string[];
}
export type PairingView = {
    stage: "idle";
    host: string;
} | {
    stage: "loading";
    line: string;
}
/** A code that can no longer be shown or used: `unshown` (made before a reload, its text never kept), `expired` or `revoked`. `renew` labels the button that makes a new one through `onStart`. */
 | {
    stage: "unshown" | "expired" | "revoked";
    line: string;
    renew: string;
} | {
    stage: "waiting";
    code: string;
    expires: string;
    line: string;
    ways?: PairingWays | undefined;
} | {
    stage: "dialing";
    code: string;
    line: string;
} | {
    stage: "paired";
    node: string;
    line: string;
    key: string;
    link: string;
    took?: string | undefined;
} | {
    stage: "choosing";
    node: string;
    line: string;
    groups: readonly RoleGroupView[];
};
export interface PairingWay {
    title: string;
    text: string;
    /** A command or value that carries the code, shown in mono to select and copy. */
    command?: string | undefined;
}
/** The ways to use a Join Code, as a list named by `label`. */
export interface PairingWays {
    label: string;
    items: readonly PairingWay[];
}
export interface PairingCodeView {
    id: string;
    title: string;
    meta: string;
    /** The revoke button's accessible name, such as "Revoke the code made at 14:02". */
    revoke: string;
    /** Why the last revoke failed. */
    error?: string | undefined;
}
export interface PairingCopy {
    title: string;
    idle: {
        lead: (host: string) => string;
        start: string;
    };
    code: {
        label: string;
        copy: string;
        copied: string;
    };
    facts: {
        key: string;
        link: string;
        took: string;
    };
    choose: {
        paired: (node: string) => string;
        groups: string;
        summary: (node: string, roles: readonly string[]) => string;
        add: (node: string) => string;
    };
}
export interface NodeRosterCopy {
    title: string;
    /** The accessible name of the list of rows. */
    list: string;
    roles: string;
}
