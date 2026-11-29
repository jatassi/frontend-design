import type { ReactNode } from "react";
import { Page } from "../shell";
import { EmptyState } from "./empty";

export function Library(): ReactNode {
  return (
    <Page title="Library" status="0 Works">
      <EmptyState icon="library" title="No Works yet" body="Series and movies you add show up here as posters." />
    </Page>
  );
}
