import { type ReactNode } from "react";
import type { NodeRosterCopy, NodeRowView } from "./types";
export interface NodeRosterProps {
    nodes: readonly NodeRowView[];
    copy: NodeRosterCopy;
}
export declare function NodeRoster({ nodes, copy }: NodeRosterProps): ReactNode;
