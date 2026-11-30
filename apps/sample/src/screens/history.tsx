import type { ReactNode } from "react";
import { Chip, StatusMark, type Status } from "@jatassi/kit";
import { Page } from "../shell";
import { useWorld, type HistoryEntry, type HistoryKind } from "../world";

const kinds: Record<HistoryKind, { word: string; status: Exclude<Status, "wait"> }> = {
  grabbed: { word: "Grabbed", status: "info" },
  grabFailed: { word: "Grab failed", status: "bad" },
  imported: { word: "Imported", status: "ok" },
  upgraded: { word: "Upgraded", status: "ok" },
  worksAdded: { word: "Works added", status: "info" },
  healthNew: { word: "Health issue", status: "warn" },
  healthCleared: { word: "Health cleared", status: "ok" },
};

const swatches = [
  { name: "bg-ground", className: "bg-ground" },
  { name: "bg-panel", className: "bg-panel" },
  { name: "bg-band", className: "bg-band" },
  { name: "bg-content", className: "bg-content" },
  { name: "bg-ink", className: "bg-ink" },
  { name: "bg-ok", className: "bg-ok" },
  { name: "bg-run", className: "bg-run" },
  { name: "bg-bad", className: "bg-bad" },
  { name: "bg-info", className: "bg-info" },
] as const;

const radii = [
  { name: "rounded-field", className: "rounded-field" },
  { name: "rounded-menu", className: "rounded-menu" },
  { name: "rounded-card", className: "rounded-card" },
  { name: "rounded-dialog", className: "rounded-dialog" },
  { name: "rounded-pill", className: "rounded-pill" },
] as const;

const sizes = [
  { name: "text-small", className: "text-small" },
  { name: "text-label", className: "text-label" },
  { name: "text-body", className: "text-body" },
  { name: "text-dialog-title", className: "text-dialog-title" },
  { name: "text-title", className: "text-title" },
] as const;

function Row({ entry }: { entry: HistoryEntry }): ReactNode {
  const kind = kinds[entry.kind];
  return (
    <li className="grid h-row grid-cols-[148px_minmax(0,1fr)_auto] items-center gap-gap border-t border-line px-gap first:border-t-0 phone:h-auto phone:grid-cols-[minmax(0,1fr)_auto] phone:gap-y-1 phone:py-3">
      <span className="text-small text-faint tabular-nums phone:col-span-2">{entry.day === "Today" ? entry.time : `${entry.day} · ${entry.time}`}</span>
      <span className="truncate text-body text-text">{entry.text}</span>
      <Chip status={kind.status}>{kind.word}</Chip>
    </li>
  );
}

function Specimen({ title, children }: { title: string; children: ReactNode }): ReactNode {
  return (
    <section className="grid gap-3">
      <h2 className="text-label font-strong text-muted">{title}</h2>
      <div className="flex flex-wrap gap-3">{children}</div>
    </section>
  );
}

export function History(): ReactNode {
  const history = useWorld((w) => w.history);
  const failed = history.filter((h) => h.kind === "grabFailed").length;
  return (
    <Page title="History" status={failed > 0 ? `${history.length} events · ${failed} failed` : `${history.length} events`}>
      <div className="mx-auto grid max-w-content gap-section">
        <section data-tw-probe="" className="overflow-hidden rounded-card border border-line bg-band">
          <header className="flex items-center gap-2 px-gap py-3">
            <StatusMark status={failed > 0 ? "bad" : "ok"} size={16} />
            <h2 className="text-dialog-title font-title text-text">Recent events</h2>
            <span className="ml-auto text-small text-muted phone:hidden">Styled with @jatassi/kit/tailwind.css</span>
          </header>
          <ol className="border-t border-line">
            {history.slice(0, 12).map((h) => (
              <Row key={h.id} entry={h} />
            ))}
          </ol>
        </section>
        <p data-tw-phone="" className="hidden text-small text-faint phone:block">
          On a phone, each event stacks its time above the text.
        </p>
        <Specimen title="Colours">
          {swatches.map((s) => (
            <span key={s.name} className="flex items-center gap-2 rounded-pill border border-line py-1 pr-3 pl-1 text-small text-muted">
              <span className={`size-5 rounded-pill border border-line ${s.className}`} />
              {s.name}
            </span>
          ))}
        </Specimen>
        <Specimen title="Radii">
          {radii.map((r) => (
            <span key={r.name} className={`grid h-16 w-28 place-items-center border border-line bg-content text-small text-muted ${r.className}`}>
              {r.name}
            </span>
          ))}
        </Specimen>
        <Specimen title="Type">
          {sizes.map((s) => (
            <span key={s.name} className={`text-text ${s.className}`}>
              {s.name}
            </span>
          ))}
        </Specimen>
      </div>
    </Page>
  );
}
