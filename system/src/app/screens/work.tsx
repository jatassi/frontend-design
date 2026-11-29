import type { ReactNode } from "react";
import { hrefFor } from "../harness/store";
import { Page } from "../shell";
import { EmptyState } from "./empty";

export function Work(): ReactNode {
  return (
    <Page title="Work">
      <EmptyState
        icon="work"
        title="No Work open"
        body="Open a Work from Library or Home."
        action={
          <a className="pill-link" href={hrefFor({ screen: "library" })} data-press="">
            Open Library
          </a>
        }
      />
    </Page>
  );
}
