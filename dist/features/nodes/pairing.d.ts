import { type ReactNode } from "react";
import type { PairingView } from "./types";
export interface PairingCardProps {
    view: PairingView;
    onStart?: () => void;
    onChoose?: (groups: readonly string[]) => void;
}
export declare function PairingCard({ view, onStart, onChoose }: PairingCardProps): ReactNode;
