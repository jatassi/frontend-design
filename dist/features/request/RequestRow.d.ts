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
export interface RequestRowProps {
    view: RequestView;
    flipKey?: string;
    href?: string;
    onOpen?: () => void;
    onApprove?: () => void;
    onDeny?: (reason: string) => void;
}
export declare function RequestRow({ view, flipKey, href, onOpen, onApprove, onDeny }: RequestRowProps): ReactNode;
