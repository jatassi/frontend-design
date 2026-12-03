import { useMemo, useState, type ReactNode } from "react";
import { Autocomplete, Segmented, Tray, TrayRow, type AutocompleteGroup, type AutocompleteRow } from "@jatassi/kit";
import { cellWords, useWorks, type Work } from "../../../world";
import type { KitSection } from "../section";

type Catalog = "answers" | "missing" | "limited";

const catalogs: readonly { value: Catalog; label: string }[] = [
  { value: "answers", label: "Catalog answers" },
  { value: "missing", label: "Series missing" },
  { value: "limited", label: "Searched too often" },
];

const rowOf = (work: Work, tag: string): AutocompleteRow => ({
  key: work.id,
  title: work.title,
  meta: `${work.year} · ${work.kind === "series" ? "Series" : "Movie"}`,
  tag,
  art: work.art,
});

function suggestions(works: readonly Work[], text: string, catalog: Catalog): AutocompleteGroup[] {
  const typed = text.trim().toLowerCase();
  if (typed.length < 2) return [];
  const found = works.filter((w) => w.title.toLowerCase().includes(typed));
  const ready = found.filter((w) => w.state === "met").slice(0, 4);
  const others = found.filter((w) => w.state !== "met" && (catalog === "answers" || w.kind === "movie")).slice(0, 6);
  return [
    { key: "ready", label: "Ready to watch", rows: ready.map((w) => rowOf(w, "Ready to watch")) },
    catalog === "limited"
      ? { key: "request", label: "Request", rows: [], note: "You've searched too often. Try again in 30 seconds." }
      : {
          key: "request",
          label: "Request",
          rows: others.map((w) => rowOf(w, w.state === "missing" ? "Request" : cellWords[w.state])),
          ...(catalog === "missing" ? { note: "Some series results are missing because the metadata source isn't responding. Try again later." } : {}),
        },
  ];
}

function AutocompleteSpecimen(): ReactNode {
  const works = useWorks();
  const [text, setText] = useState("");
  const [catalog, setCatalog] = useState<Catalog>("answers");
  const [done, setDone] = useState("Nothing picked yet");
  const groups = useMemo(() => suggestions(works, text, catalog), [works, text, catalog]);
  return (
    <Tray title="Search suggestions" count={done}>
      <TrayRow>
        <Segmented<Catalog> aria-label="Catalog" value={catalog} onValueChange={setCatalog} options={catalogs} />
      </TrayRow>
      <TrayRow>
        <Autocomplete
          label="Search"
          placeholder="Search, such as “lo” or “th”"
          value={text}
          onValueChange={setText}
          groups={groups}
          onPick={(row) => setDone(`Picked ${row.title}`)}
          onSubmit={() => setDone(`Searched “${text.trim()}”`)}
          fills="page"
        />
      </TrayRow>
    </Tray>
  );
}

export const section: KitSection = {
  id: "autocomplete",
  title: "Autocomplete",
  description: "Suggestions in labelled groups as you type. Enter with no row chosen searches; on a phone the list fills the screen under the field.",
  order: 58,
  Component: AutocompleteSpecimen,
};
