import type { ReactNode } from "react";
import { Page } from "../shell";
import { EmptyState } from "./empty";

export function Home(): ReactNode {
  return (
    <Page title="Home" status="Nothing running">
      <EmptyState icon="activity" title="No Jobs yet" body="Grabs, imports and conversions show up here while they run." />
    </Page>
  );
}
