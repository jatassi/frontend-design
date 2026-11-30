# Recipes

Four parts of a Slipstream-style screen, each written out in full. Copy one and change the data. Every `tsx` and `ts` block here compiles under `bun run check:docs`, against the kit's own types.

The recipes build on the minimal app in the [README](../README.md#a-minimal-app). They reuse its `StageCanvas`, its `<Toasts />`, and the `.page` and `.page-head` classes from its `src/app.css`, and they put their own CSS in `@layer app`. Read [`guide.md`](guide.md) for the rules they follow and [`components.md`](components.md) for every prop.

## A page of trays and rows

A settings-style page: the flat header with one status line and the one ink action, a band of numbers, and a tray of rows with a menu on each. The page is the panel, so the trays inside it take the lifted tones. An empty tray shows `EmptyState` instead of rows.

```tsx title="src/indexers/IndexersPage.tsx"
import type { ReactNode } from "react";
import {
  Button, Chip, EmptyState, IconButton, Menu, MenuContent, MenuItem, MenuTrigger, Stats, StatusMark, toast, Tray, TrayRow, type Status,
} from "@jatassi/kit";
import "./indexers.css";

export interface Indexer {
  id: string;
  name: string;
  protocol: "Torrent" | "Usenet";
  state: "ok" | "limited" | "down";
  calls: number;
  limit: number;
  lastAnswer: string;
}

const marks: Record<Indexer["state"], Status> = { ok: "ok", limited: "warn", down: "bad" };

function fact(ix: Indexer): string {
  switch (ix.state) {
    case "ok":
      return `${ix.calls.toLocaleString("en-US")} of ${ix.limit.toLocaleString("en-US")} calls today · answered ${ix.lastAnswer}`;
    case "limited":
      return `Daily limit reached · ${ix.calls} of ${ix.limit} calls`;
    case "down":
      return `Not responding · last answer ${ix.lastAnswer}`;
  }
}

function IndexerRow({ indexer, test }: { indexer: Indexer; test: (id: string) => Promise<number> }): ReactNode {
  const run = async (action: string): Promise<void> => {
    if (action !== "test") return;
    const id = `test:${indexer.id}`;
    toast({ id, title: `Testing ${indexer.name}`, status: "run" });
    const found = await test(indexer.id);
    toast({ id, title: `${indexer.name} answered`, description: `${found} results for a sample search`, status: "ok" });
  };
  return (
    <TrayRow>
      <StatusMark status={marks[indexer.state]} shape="dot" />
      <div className="ix-text">
        <b>{indexer.name}</b>
        <span>{fact(indexer)}</span>
      </div>
      <Chip>{indexer.protocol}</Chip>
      <Menu onAction={(action) => void run(action)}>
        <MenuTrigger render={<IconButton icon="more" label={`Actions for ${indexer.name}`} size="sm" />} />
        <MenuContent align="end">
          <MenuItem value="test" icon="signal">
            Test now
          </MenuItem>
          <MenuItem value="edit" icon="sliders">
            Edit indexer
          </MenuItem>
        </MenuContent>
      </Menu>
    </TrayRow>
  );
}

export function IndexersPage({ indexers, add, test }: { indexers: readonly Indexer[]; add: () => void; test: (id: string) => Promise<number> }): ReactNode {
  const down = indexers.filter((ix) => ix.state === "down").length;
  const calls = indexers.reduce((sum, ix) => sum + ix.calls, 0);
  const limit = indexers.reduce((sum, ix) => sum + ix.limit, 0);
  return (
    <main className="page" data-role="panel">
      <header className="page-head">
        <div>
          <h1>Indexers</h1>
          <p>{[`${indexers.length} Indexers`, down > 0 ? `${down} not responding` : null].filter(Boolean).join(" · ")}</p>
        </div>
        <Button variant="ink" icon="plus" onClick={add}>
          Add indexer
        </Button>
      </header>
      <Stats
        items={[
          { label: "Calls today", value: calls.toLocaleString("en-US"), fact: `${(limit - calls).toLocaleString("en-US")} left` },
          { label: "Responding", value: `${indexers.length - down} of ${indexers.length}` },
          { label: "Torrent", value: String(indexers.filter((ix) => ix.protocol === "Torrent").length) },
          { label: "Usenet", value: String(indexers.filter((ix) => ix.protocol === "Usenet").length) },
        ]}
      />
      <Tray title="Indexers" count={indexers.length} footer="Searches go to every responding Indexer at once.">
        {indexers.length === 0 ? (
          <EmptyState icon="globe" title="No Indexers yet">
            Add one to start searching for Releases.
          </EmptyState>
        ) : (
          indexers.map((ix) => <IndexerRow key={ix.id} indexer={ix} test={test} />)
        )}
      </Tray>
    </main>
  );
}
```

```css title="src/indexers/indexers.css"
@layer app {
  .ix-text { display: grid; flex: 1; gap: 2px; min-width: 0; padding: 8px 0; }
  .ix-text b { font-weight: var(--fw-strong); }
  .ix-text span { overflow: hidden; color: var(--muted); font-size: var(--fs-small); text-overflow: ellipsis; white-space: nowrap; }
}
```

- The status sits in the mark and in the words beside it. The row, the chip and the text stay neutral.
- The menu's trigger names its row, because every row has one.
- `toast` with one `id` per test turns the running toast into its result.
- A destructive item, such as removing an indexer, goes last below a `MenuSeparator` and opens an `AlertDialog`, as in [a float over the field](#a-float-over-the-field).

## A job row with progress

A tray of running Grabs, one `JourneyRow` each. The work is in one function that turns your domain object into a `JourneyView`, so the component gets only display-ready strings. Rows glide when the list changes, because the tray's body is a `useFlipList` container.

```ts title="src/jobs/journey.ts"
import type { ArtworkId } from "@jatassi/kit";
import type { JourneyView, Segment } from "@jatassi/kit/features";

export const stops = ["Searching", "Downloading", "Import"] as const;
export type Stop = (typeof stops)[number];

export type Stage =
  | { kind: "searching"; responded: number; indexers: number }
  | { kind: "downloading"; got: number; size: number; rate: number; left: number }
  | { kind: "importing"; done: number; of: number }
  | { kind: "imported" }
  | { kind: "failed"; stop: Stop; cause: string; window: string };

export interface Grab {
  id: string;
  title: string;
  year: number;
  quality: string;
  art: ArtworkId | null;
  node: string;
  release: string;
  indexer: string;
  blocklisted: boolean;
  stage: Stage;
}

const percent = (p: number): string => `${Math.floor(p * 100)}%`;
const gb = (bytes: number): string => (bytes / 1e9).toFixed(1);
const left = (seconds: number): string => (seconds < 60 ? `${Math.ceil(seconds)} s left` : `${Math.ceil(seconds / 60)} min left`);

function position(stage: Stage): number {
  switch (stage.kind) {
    case "searching":
      return 0;
    case "downloading":
      return 1;
    case "importing":
      return 2;
    case "imported":
      return stops.length;
    case "failed":
      return stops.indexOf(stage.stop);
  }
}

function progress(stage: Stage): number {
  switch (stage.kind) {
    case "searching":
      return stage.responded / stage.indexers;
    case "downloading":
      return stage.got / stage.size;
    case "importing":
      return stage.done / stage.of;
    default:
      return 1;
  }
}

function track(stage: Stage): Segment[] {
  const at = position(stage);
  return stops.map((stop, i): Segment => {
    if (i < at) return { stop, state: "done", progress: 1, waiting: false, tip: `${stop} · done` };
    if (i > at) return { stop, state: "ahead", progress: 0, waiting: false, tip: stop };
    if (stage.kind === "failed") return { stop, state: "failed", progress: 1, waiting: false, tip: `${stop} · failed` };
    return { stop, state: "current", progress: progress(stage), waiting: false, tip: `${stop} · ${percent(progress(stage))}` };
  });
}

function narrate(grab: Grab): { line: string; brief: string } {
  const s = grab.stage;
  switch (s.kind) {
    case "searching":
      return { line: `Searching ${s.indexers} Indexers · ${s.responded} have responded`, brief: `Searching · ${s.responded} of ${s.indexers}` };
    case "downloading": {
      const p = percent(s.got / s.size);
      return {
        line: `Downloading ${p} · ${gb(s.got)} of ${gb(s.size)} GB · ${Math.round(s.rate / 1e6)} MB/s · ${left(s.left)}`,
        brief: `Downloading ${p} · ${left(s.left)}`,
      };
    }
    case "importing":
      return { line: `Importing ${s.done} of ${s.of} files`, brief: `Importing ${s.done} of ${s.of}` };
    case "imported":
      return { line: `Imported in ${grab.quality}`, brief: "Imported" };
    case "failed":
      return { line: `Failed at ${s.stop}`, brief: `Failed at ${s.stop}` };
  }
}

export function journeyOf(grab: Grab): JourneyView {
  const s = grab.stage;
  const tone = s.kind === "failed" ? "failed" : s.kind === "imported" ? "done" : "run";
  return {
    key: grab.id,
    title: grab.title,
    art: grab.art,
    facts: `${grab.year} · ${grab.quality}`,
    track: track(s),
    tone,
    step: `${s.kind}:${tone}`,
    ...narrate(grab),
    node: tone === "run" ? `on ${grab.node}` : null,
    failure: s.kind === "failed" ? { cause: s.cause, window: s.window, release: grab.release, indexer: grab.indexer, blocklisted: grab.blocklisted } : null,
  };
}
```

```tsx title="src/jobs/JobsTray.tsx"
import { useRef, type ReactNode } from "react";
import { EmptyState, Tray, useFlipList } from "@jatassi/kit";
import { JourneyRow, type JourneyCopy } from "@jatassi/kit/features";
import { journeyOf, type Grab } from "./journey";
import "./jobs.css";

const journeyCopy: JourneyCopy = {
  searchAgain: "Search again",
  blocklist: "Blocklist release",
  blocklisted: "Release blocklisted",
  source: (release, indexer) => <>{release} from {indexer}</>,
  confirm: {
    title: "Blocklist this release?",
    body: (release, indexer) => <>SlipStream won't download {release} from {indexer} again.</>,
    cancel: "Cancel",
  },
};

interface JobsTrayProps {
  grabs: readonly Grab[];
  searchAgain: (id: string) => void;
  blocklist: (id: string) => void;
}

export function JobsTray({ grabs, searchAgain, blocklist }: JobsTrayProps): ReactNode {
  const list = useRef<HTMLDivElement>(null);
  useFlipList(list);
  return (
    <Tray title="Jobs" count={grabs.length}>
      <div ref={list} className="jobs-list">
        {grabs.map((grab) => (
          <JourneyRow
            key={grab.id}
            view={journeyOf(grab)}
            copy={journeyCopy}
            flipKey={`jobs:${grab.id}`}
            href={`#/work/${grab.id}`}
            onSearchAgain={() => searchAgain(grab.id)}
            onBlocklist={() => blocklist(grab.id)}
          />
        ))}
      </div>
      {grabs.length === 0 ? (
        <EmptyState icon="activity" title="Nothing moving">
          Grabs, imports and conversions show up here while they run.
        </EmptyState>
      ) : null}
    </Tray>
  );
}
```

```css title="src/jobs/jobs.css"
@layer app {
  .jobs-list { position: relative; }
}
```

- `step` changes only when the stage changes, so the narration settles in once per stage and the numbers update in place between.
- `line` and `brief` start with the step, and carry the live numbers. A narrow row shows `brief`.
- A failed Grab opens its row to the cause, with **Search again** and **Blocklist release**. Blocklisting asks first in an `AlertDialog`.
- The list's container keeps its children direct, so each `JourneyRow` is a flip child. The `jobs:` prefix keeps the keys apart from another list's.

For work that is not a Grab, such as a library scan, put a `Progress` in a plain row.

```tsx title="src/jobs/TaskRow.tsx"
import type { ReactNode } from "react";
import { Progress, StatusMark, TrayRow } from "@jatassi/kit";
import "./task.css";

export interface Task {
  id: string;
  name: string;
  done: number;
  of: number;
  unit: string;
  failure: string | null;
}

export function TaskRow({ task }: { task: Task }): ReactNode {
  const finished = task.failure === null && task.done >= task.of;
  return (
    <TrayRow data-flip-key={`jobs:${task.id}`}>
      <StatusMark status={task.failure !== null ? "bad" : finished ? "ok" : "run"} />
      <b className="task-name">{task.name}</b>
      <div className="task-bar">
        {task.failure !== null ? (
          <span className="task-failure">{task.failure}</span>
        ) : (
          <Progress value={task.done} max={task.of} aria-label={task.name} reading={`${task.done.toLocaleString("en-US")} of ${task.of.toLocaleString("en-US")} ${task.unit}`} />
        )}
      </div>
    </TrayRow>
  );
}
```

```css title="src/jobs/task.css"
@layer app {
  .task-name { flex: 1; min-width: 0; font-weight: var(--fw-strong); }
  .task-bar { width: min(320px, 45%); }
  .task-failure { color: var(--muted); font-size: var(--fs-small); }
}
```

## A poster grid with marks

A Library grid. Each `Poster` is a link with a mark that says what its Work needs, and the field takes the colour of the poster under the mouse. Artwork is registered once at module load. The mark goes on the edge away from the artwork's title, so the art module keeps each recipe's title place.

```ts title="src/library/art.ts"
import { artworkId, registerArtwork, type ArtRecipe, type ArtworkId, type Oklch } from "@jatassi/kit";

const c = (l: number, chroma: number, h: number): Oklch => ({ l, c: chroma, h });
const recipes = new Map<ArtworkId, ArtRecipe>();

function add(name: string, recipe: ArtRecipe): ArtworkId {
  const id = artworkId(name);
  registerArtwork(id, recipe);
  recipes.set(id, recipe);
  return id;
}

export const markEdge = (id: ArtworkId | null): "top" | "bottom" => ((id ? recipes.get(id)?.type.place : "top") === "top" ? "bottom" : "top");

export const lowTide = add("low-tide-country", {
  title: "Low Tide Country",
  seed: 11,
  layers: [
    { kind: "sky", stops: [[0, c(0.3, 0.035, 150)], [0.55, c(0.78, 0.09, 102)], [1, c(0.4, 0.05, 120)]] },
    { kind: "glow", at: { x: 0.08, y: 0.585 }, r: 0.6, color: c(0.9, 0.09, 95), strength: 0.45, squash: 0.42 },
    { kind: "disc", disc: { kind: "sun", at: { x: 0.08, y: 0.574 }, r: 0.03, color: c(0.97, 0.045, 98), halo: 5, haloColor: c(0.88, 0.1, 95) } },
  ],
  type: { place: "bottom", align: "start", size: 0.112, weight: 600, color: c(0.97, 0.03, 100), lines: ["Low Tide", "Country"] },
});

export const longOrbit = add("the-long-orbit", {
  title: "The Long Orbit",
  seed: 23,
  layers: [
    { kind: "sky", stops: [[0, c(0.14, 0.055, 282)], [0.55, c(0.19, 0.075, 276)], [1, c(0.13, 0.05, 270)]] },
    { kind: "stars", count: 260, color: c(0.96, 0.02, 260), top: 0, bottom: 0.8 },
    { kind: "planet", at: { x: 0.32, y: 1.36 }, r: 0.8, body: c(0.1, 0.03, 272), limb: c(0.74, 0.15, 58), light: -125, glow: 1 },
  ],
  type: { place: "top", align: "centre", size: 0.05, weight: 500, upper: true, track: 0.34, color: c(0.93, 0.02, 270) },
});

export const glasswater = add("glasswater", {
  title: "Glasswater",
  seed: 37,
  layers: [
    { kind: "sky", stops: [[0, c(0.2, 0.045, 232)], [0.45, c(0.4, 0.085, 210)], [1, c(0.15, 0.04, 226)]] },
    { kind: "glow", at: { x: -0.04, y: 0.46 }, r: 0.75, color: c(0.7, 0.11, 196), strength: 0.42, squash: 0.62 },
    { kind: "ripples", at: { x: -0.04, y: 0.46 }, count: 34, spacing: 0.016, color: c(0.92, 0.07, 195), wobble: 0.09 },
  ],
  type: { place: "bottom", align: "centre", size: 0.1, weight: 500, color: c(0.96, 0.03, 200) },
});
```

```tsx title="src/library/LibraryPage.tsx"
import { useRef, useState, type ReactNode } from "react";
import { Segmented, useAmbient, useFlipList, type ArtworkId } from "@jatassi/kit";
import { Poster, type PosterView } from "@jatassi/kit/features";
import { markEdge } from "./art";
import "./library.css";

export type WorkState = { kind: "complete" } | { kind: "missing" } | { kind: "downloading"; progress: number } | { kind: "failed"; reason: string };

export interface Work {
  id: string;
  title: string;
  year: number;
  art: ArtworkId | null;
  state: WorkState;
}

type Show = "all" | "wanted";

function posterView(work: Work): PosterView {
  const base = { id: work.id, title: work.title, year: work.year, art: work.art };
  const label = (status: string): string => `${work.title}, ${work.year}, ${status}`;
  const s = work.state;
  switch (s.kind) {
    case "complete":
      return { ...base, tone: "complete", met: 1, progress: null, line: null, label: label("complete") };
    case "missing":
      return { ...base, tone: "missing", met: 0, progress: null, line: "Missing", label: label("missing") };
    case "downloading": {
      const line = `Downloading ${Math.floor(s.progress * 100)}%`;
      return { ...base, tone: "downloading", met: 0, progress: s.progress, line, label: label(line) };
    }
    case "failed":
      return { ...base, tone: "failed", met: 0, progress: null, line: s.reason, label: label(s.reason) };
  }
}

export function LibraryPage({ works, open }: { works: readonly Work[]; open: (id: string) => void }): ReactNode {
  const [show, setShow] = useState<Show>("all");
  const [hot, setHot] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  useFlipList(grid);

  const lit = works.find((w) => w.id === hot);
  useAmbient(lit?.art ? { kind: "artwork", id: lit.art, failed: lit.state.kind === "failed" } : { kind: "neutral" });

  const shown = works.filter((w) => show === "all" || w.state.kind !== "complete");
  const wanted = works.length - works.filter((w) => w.state.kind === "complete").length;

  return (
    <main className="page" data-role="panel">
      <header className="page-head">
        <div>
          <h1>Library</h1>
          <p>
            {works.length} Works · {wanted} wanted
          </p>
        </div>
        <Segmented
          size="sm"
          aria-label="Show"
          value={show}
          onValueChange={setShow}
          options={[
            { value: "all", label: "All" },
            { value: "wanted", label: "Wanted" },
          ]}
        />
      </header>
      <div ref={grid} className="lib-grid" onPointerLeave={() => setHot(null)}>
        {shown.map((w) => (
          <div
            key={w.id}
            data-flip-key={`library:${w.id}`}
            className="lib-cell"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHot(w.id);
            }}
          >
            <Poster view={posterView(w)} markEdge={markEdge(w.art)} href={`#/work/${w.id}`} onOpen={() => open(w.id)} />
          </div>
        ))}
      </div>
    </main>
  );
}
```

```css title="src/library/library.css"
@layer app {
  .lib-grid { position: relative; display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 28px 20px; }
  .lib-cell { min-width: 0; }

  @media (max-width: 720px) {
    .lib-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px 12px; }
  }
}
```

- The posters sit straight on the page panel, with no tray: art needs no container.
- `label` carries the status, because the mark is hidden from screen readers.
- The field changes colour over about a second, so the claim stays on the last poster while the mouse crosses the gaps, and returns to neutral when it leaves the grid. A failed Work's claim says `failed`, so it shows the neutral field.
- A Work with `art: null` gets a grey title card with its title at the top, so its mark goes on the bottom edge.
- The filter changes which cells exist, and `useFlipList` glides the rest into place.

## A float over the field

A row of search results with a menu, where one menu item opens a sheet and another opens a confirm. Floats are frosted, so the colour field shows through them. A menu item cannot hold a `SheetTrigger` or an `AlertDialogTrigger`, so the row keeps each one's `open` state and the menu sets it.

```tsx title="src/releases/ReleaseRow.tsx"
import { useState, type ReactNode } from "react";
import {
  AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, Button, Chip, DialogActions, IconButton, Menu,
  MenuContent, MenuItem, MenuSeparator, MenuTrigger, Sheet, SheetClose, SheetContent, Tray, TrayRow,
} from "@jatassi/kit";
import "./releases.css";

export interface Release {
  id: string;
  name: string;
  indexer: string;
  quality: string;
  size: string;
  seeders: number;
  age: string;
  meetsCutoff: boolean;
}

interface ReleaseRowProps {
  release: Release;
  grab: (id: string) => Promise<void>;
  blocklist: (id: string) => void;
}

export function ReleaseRow({ release, grab, blocklist }: ReleaseRowProps): ReactNode {
  const [details, setDetails] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const facts = `${release.indexer} · ${release.size} · ${release.seeders} seeders · ${release.age}`;
  return (
    <TrayRow>
      <div className="rl-text">
        <b>{release.name}</b>
        <span>{facts}</span>
      </div>
      <Chip>{release.quality}</Chip>
      <Button size="sm" pendingLabel="Grabbing" onClick={() => grab(release.id)}>
        Grab
      </Button>
      <Menu
        onAction={(action) => {
          if (action === "details") setDetails(true);
          if (action === "blocklist") setConfirm(true);
        }}
      >
        <MenuTrigger render={<IconButton icon="more" label={`Actions for ${release.name}`} size="sm" />} />
        <MenuContent align="end">
          <MenuItem value="details" icon="info">
            Show details
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="blocklist" icon="blocked">
            Blocklist release
          </MenuItem>
        </MenuContent>
      </Menu>
      <Sheet open={details} onOpenChange={setDetails}>
        <SheetContent title={release.name} handleLabel="Resize" description={facts} actions={<SheetClose render={<IconButton icon="close" label="Close" size="sm" />} />}>
          <div className="rl-sheet">
            <p>{release.meetsCutoff ? "Meets the cutoff of the quality profile." : "Below the cutoff of the quality profile."}</p>
            <Button variant="ink" pendingLabel="Grabbing" onClick={() => grab(release.id).then(() => setDetails(false))}>
              Grab release
            </Button>
          </div>
        </SheetContent>
      </Sheet>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogTitle>Blocklist this Release?</AlertDialogTitle>
          <AlertDialogDescription>
            SlipStream won't grab {release.name} from {release.indexer} again.
          </AlertDialogDescription>
          <DialogActions>
            <AlertDialogClose render={<Button>Cancel</Button>} />
            <AlertDialogClose render={<Button variant="danger-solid" onClick={() => blocklist(release.id)}>Blocklist release</Button>} />
          </DialogActions>
        </AlertDialogContent>
      </AlertDialog>
    </TrayRow>
  );
}

export function ReleasesTray({ releases, grab, blocklist }: { releases: readonly Release[]; grab: (id: string) => Promise<void>; blocklist: (id: string) => void }): ReactNode {
  return (
    <Tray title="Releases" count={releases.length}>
      {releases.map((r) => (
        <ReleaseRow key={r.id} release={r} grab={grab} blocklist={blocklist} />
      ))}
    </Tray>
  );
}
```

```css title="src/releases/releases.css"
@layer app {
  .rl-text { display: grid; flex: 1; gap: 2px; min-width: 0; padding: 8px 0; }
  .rl-text :is(b, span) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rl-text b { font-weight: var(--fw-strong); }
  .rl-text span { color: var(--muted); font-size: var(--fs-small); }
  .rl-sheet { display: grid; gap: var(--gap); justify-items: start; }
}
```

- On a phone the menu opens as a bottom sheet and the sheet comes up from the bottom, with no change to this code.
- The sheet is a detail beside the page, so the page stays in view. Use a `Dialog` instead for a task that needs the whole attention.
- Each `Grab` button shows a spinner and `Grabbing` until its promise settles, and its width morphs between the two labels.
- The confirm names the verb and the object, says what happens, and puts the cancel button first.
