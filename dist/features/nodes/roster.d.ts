import { type ReactNode } from "react";
import type { NodeRowView } from "./types";
export interface NodeRosterProps {
    nodes: readonly NodeRowView[];
    title?: string;
}
export declare function NodeRoster({ nodes, title }: NodeRosterProps): ReactNode;
