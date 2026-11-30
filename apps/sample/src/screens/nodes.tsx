import type { ReactNode } from "react";
import { Tray } from "@jatassi/kit";
import { ExposureRoute, NodeRoster, PairingCard } from "@jatassi/kit/features";
import { pairingCopy, rosterCopy } from "../map/copy";
import { nodesView } from "../map/nodes";
import { Page } from "../shell";
import { dispatch, roleGroups, useWorld, type RoleGroup, type RouteId } from "../world";
import "./nodes.css";

const startPairing = (): void => void dispatch({ type: "startPairing" });
const isGroup = (g: string): g is RoleGroup => roleGroups.some((r) => r.group === g);
const chooseRoles = (groups: readonly string[]): void => void dispatch({ type: "chooseRoles", groups: groups.filter(isGroup) });

export function Nodes(): ReactNode {
  const view = useWorld(nodesView);
  const open = view.routes.filter((r) => r.state !== "safe").length;
  const primary = view.routes.find((r) => r.state !== "safe")?.id;
  return (
    <Page title="Nodes" status={view.status}>
      <div className="nodes">
        <div className="nodes-main">
          <NodeRoster nodes={view.roster} copy={rosterCopy} />
          <Tray title="Remote access" count={open > 0 ? `${open} without TLS` : `${view.routes.length} routes`}>
            {view.routes.map((r) => (
              <ExposureRoute key={r.id} route={r} primary={r.id === primary} onFix={() => void dispatch({ type: "fixTls", route: r.id as RouteId })} />
            ))}
          </Tray>
        </div>
        <aside className="nodes-side">
          <PairingCard view={view.pairing} copy={pairingCopy} onStart={startPairing} onChoose={chooseRoles} />
        </aside>
      </div>
    </Page>
  );
}
