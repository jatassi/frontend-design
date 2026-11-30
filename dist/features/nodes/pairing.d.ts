import { type ReactNode } from "react";
import type { PairingCopy, PairingView } from "./types";
export interface PairingCardProps {
    view: PairingView;
    copy: PairingCopy;
    onStart?: (() => void) | undefined;
    onChoose?: ((groups: readonly string[]) => void) | undefined;
}
export declare function PairingCard({ view, copy, onStart, onChoose }: PairingCardProps): ReactNode;
