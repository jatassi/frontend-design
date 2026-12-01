import { type RenderProp } from "@ui-sdk/react/primitive";
import { type ReactNode } from "react";
import type { NodeRosterCopy, NodeRowView } from "./types";
interface RowParts {
    link?: ((node: NodeRowView) => RenderProp) | undefined;
    actions?: ((node: NodeRowView) => ReactNode) | undefined;
    detail?: ((node: NodeRowView) => ReactNode) | undefined;
}
export interface NodeRosterProps extends RowParts {
    nodes: readonly NodeRowView[];
    copy: NodeRosterCopy;
    /** A band below the rows, such as an offer to add the next Node. */
    footer?: ReactNode;
}
/**
 * `link` renders each row's name, state and activity through the caller's
 * link, such as a router's link to the Node. `actions` sits at the end of a
 * row, such as a menu, and `detail` under its notice, such as a list of
 * findings.
 */
export declare function NodeRoster({ nodes, copy, footer, ...parts }: NodeRosterProps): ReactNode;
export {};
