import type { ReactNode } from "react";
import { Page } from "../shell";
import { EmptyState } from "./empty";

export function Nodes(): ReactNode {
  return (
    <Page title="Nodes" status="home only">
      <EmptyState icon="nodes" title="No other Nodes" body="Paired Nodes and the Roles they run show up here." />
    </Page>
  );
}
