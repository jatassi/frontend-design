import { type ReactNode } from "react";
import type { ArtworkId } from "../../artwork/types";
import type { JourneyView } from "../journey/types";
export type RequestState = {
    kind: "pending";
} | {
    kind: "approved";
    journey: JourneyView;
} | {
    kind: "denied";
    reason: string;
};
export interface RequestView {
    key: string;
    title: string;
    art: ArtworkId | null;
    facts: string;
    requester: string;
    asked: string;
    limit: string;
    state: RequestState;
}
export interface RequestCopy {
    denied: string;
}
export interface DecisionCopy {
    approve: string;
    deny: string;
    denyForm: {
        title: (view: RequestView) => string;
        note: (view: RequestView) => string;
        reason: string;
        placeholder: string;
        cancel: string;
        submit: string;
    };
}
type Viewing = {
    copy: RequestCopy;
    onApprove?: never;
    onDeny?: never;
};
type Deciding = {
    copy: RequestCopy & DecisionCopy;
    onApprove: () => void;
    onDeny: (reason: string) => void;
};
export type RequestRowProps = {
    view: RequestView;
    flipKey?: string | undefined;
    href?: string | undefined;
    onOpen?: (() => void) | undefined;
} & (Viewing | Deciding);
export declare function RequestRow(props: RequestRowProps): ReactNode;
export {};
