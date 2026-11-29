import type { ReactNode } from "react";
import { Page } from "../../shell";
import type { KitSection } from "./section";
import "./kit.css";

const modules = import.meta.glob<KitSection | null>("./sections/*.tsx", { import: "section", eager: true });
const sections = Object.values(modules)
  .filter((s): s is KitSection => s !== null)
  .sort((a, b) => a.order - b.order);

export function KitScreen(): ReactNode {
  return (
    <Page title="Kit" status="Tokens, materials and components">
      <div className="kit-sections">
        {sections.map(({ id, title, description, Component }) => (
          <section key={id} id={`kit-${id}`} className="kit-section" aria-labelledby={`kit-${id}-title`}>
            <header className="kit-section-head">
              <h2 id={`kit-${id}-title`}>{title}</h2>
              {description ? <p>{description}</p> : null}
            </header>
            <Component />
          </section>
        ))}
      </div>
    </Page>
  );
}
