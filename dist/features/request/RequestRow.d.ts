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
    approve: string;
    deny: string;
    denied: string;
    denyForm: {
        title: (view: RequestView) => string;
        note: (view: RequestView) => string;
        reason: string;
        placeholder: string;
        cancel: string;
        submit: string;
    };
}
export interface RequestRowProps {
    view: RequestView;
    copy: RequestCopy;
    flipKey?: string | undefined;
    href?: string | undefined;
    onOpen?: (() => void) | undefined;
    onApprove?: (() => void) | undefined;
    onDeny?: ((reason: string) => void) | undefined;
}
export declare function RequestRow({ view, copy, flipKey, href, onOpen, onApprove, onDeny }: RequestRowProps): ReactNode;
