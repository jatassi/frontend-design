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
export type ExposureState = "exposed" | "fixing" | "safe";
export interface ExposureView {
    id: string;
    title: string;
    hops: readonly string[];
    path: string;
    state: ExposureState;
    verdict: string;
    risk: string;
    fix: string;
}
export interface RoleGroupView {
    group: string;
    roles: readonly string[];
}
export type PairingView = {
    stage: "idle";
    host: string;
} | {
    stage: "waiting";
    code: string;
    expires: string;
    line: string;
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
    took: string;
} | {
    stage: "choosing";
    node: string;
    line: string;
    groups: readonly RoleGroupView[];
};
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
