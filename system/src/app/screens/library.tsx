import { useRef, useState, type ReactNode } from "react";
import { Segmented, useAmbient, useFlipList } from "../../kit";
import { Poster } from "../../kit/features/work";
import { openWork, workHref } from "../map/open";
import { inFilter, posterView, type LibraryFilter } from "../map/work";
import { Page } from "../shell";
import { format, useWorld, type Work } from "../world";
import "./library.css";

const pickWorks = (w: { works: readonly Work[] }): readonly Work[] => w.works;

export function Library(): ReactNode {
  const works = useWorld(pickWorks);
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const grid = useRef<HTMLDivElement>(null);
  useFlipList(grid);
  useAmbient({ kind: "neutral" });

  const wanted = works.filter((w) => inFilter(w, "wanted")).length;
  const failed = works.filter((w) => w.state === "failed").length;
  const status = [format.plural(works.length, "Work"), `${wanted} wanted`, failed > 0 ? `${failed} failed` : null].filter(Boolean).join(" · ");
  const shown = works.filter((w) => inFilter(w, filter));

  return (
    <Page
      title="Library"
      status={status}
      actions={
        <Segmented
          size="sm"
          value={filter}
          onValueChange={setFilter}
          aria-label="Show"
          options={[
            { value: "all", label: "All" },
            { value: "wanted", label: "Wanted" },
            { value: "met", label: "Met" },
          ]}
        />
      }
    >
      <div ref={grid} className="lib-grid">
        {shown.map((w) => (
          <div key={w.id} data-flip-key={w.id} className="lib-cell">
            <Poster view={posterView(w)} href={workHref()} onOpen={() => openWork(w.id)} />
          </div>
        ))}
      </div>
    </Page>
  );
}
