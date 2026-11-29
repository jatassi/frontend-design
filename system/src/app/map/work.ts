import type { CellStatus, EpisodeRow, HeroView, PosterView, SeasonView, StripCell, WorkChip } from "../../kit/features/work";
import type { PlanRelease, PlanView } from "../../kit/features/search-plan";
import { cellWords, format, notMonitoredWord, type CellRef, type CellState, type Grab, type Release, type SearchRun, type Season, type Work } from "../world";

export type Monitoring = ReadonlyMap<number, boolean>;

export function cellWord(state: CellState, progress: number | undefined, monitored: boolean): string {
  if (!monitored) return notMonitoredWord;
  if ((state === "downloading" || state === "converting") && progress !== undefined) return `${cellWords[state]} ${format.percent(progress)}`;
  return cellWords[state];
}

function seasonCells(season: Season, monitoring: Monitoring): StripCell[] {
  const forced = monitoring.get(season.number);
  return season.episodes.map((e) => {
    const monitored = forced ?? e.monitored;
    return {
      key: e.code,
      code: e.code,
      title: e.title,
      status: e.state,
      word: cellWord(e.state, e.progress, monitored),
      monitored,
      ...(e.progress !== undefined ? { progress: e.progress } : {}),
    };
  });
}

function movieCells(work: Work & { kind: "movie" }): StripCell[] {
  return work.cells.map((c) => ({
    key: c.target,
    code: c.target,
    status: c.state,
    word: cellWord(c.state, c.progress, true),
    monitored: true,
    ...(c.progress !== undefined ? { progress: c.progress } : {}),
  }));
}

export function posterView(work: Work): PosterView {
  return {
    id: work.id,
    title: work.title,
    year: work.year,
    art: work.art,
    status: work.state,
    count: work.count,
    strip: work.kind === "movie" ? [movieCells(work)] : work.seasons.map((s) => seasonCells(s, new Map())),
  };
}

const activity: readonly { state: CellStatus; tone: WorkChip["tone"] }[] = [
  { state: "downloading", tone: "run" },
  { state: "converting", tone: "info" },
];

export function heroView(work: Work): HeroView {
  const failed = work.state === "failed";
  const states: readonly CellState[] =
    work.kind === "movie" ? work.cells.map((c) => c.state) : work.seasons.flatMap((s) => s.episodes.filter((e) => e.monitored).map((e) => e.state));
  const moving = activity.flatMap(({ state, tone }) => {
    const n = states.filter((s) => s === state).length;
    if (n === 0) return [];
    const what = work.kind === "movie" ? "" : ` ${format.plural(n, "episode")}`;
    return [{ label: `${cellWords[state]}${what}`, tone }];
  });
  const count: WorkChip = failed ? { label: work.count, tone: "bad" } : { label: work.count };
  const status: WorkChip[] = work.kind === "series" ? [{ label: work.status }] : [];
  return {
    title: work.title,
    facts: work.facts,
    overview: work.overview,
    art: work.art,
    failed,
    chips: [count, ...moving, ...status],
  };
}

function tallyOf(cells: readonly StripCell[], airs: string | undefined): string {
  const counted = cells.filter((c) => c.monitored && c.status !== "unreleased");
  if (counted.length > 0) return `${counted.filter((c) => c.status === "met").length} of ${counted.length} met`;
  if (cells.length > 0 && cells.every((c) => c.status === "unreleased") && airs) return `Available on ${airs}`;
  return notMonitoredWord;
}

export function seasonViews(work: Work, monitoring: Monitoring): SeasonView[] {
  if (work.kind === "movie") {
    const cells = movieCells(work);
    const rows: EpisodeRow[] = cells.map((c) => ({ key: c.key, code: c.code, title: "Standard", airs: "", status: c.status, word: c.word, monitored: true }));
    return [{ number: 0, label: "Targets", count: format.plural(cells.length, "Target"), tally: tallyOf(cells, undefined), monitored: true, cells, rows }];
  }
  return work.seasons.map((s) => {
    const cells = seasonCells(s, monitoring);
    const rows: EpisodeRow[] = s.episodes.map((e, i) => {
      const c = cells[i] as StripCell;
      return {
        key: e.code,
        code: e.code,
        title: e.title,
        airs: e.airs,
        status: e.state,
        word: c.word,
        monitored: c.monitored,
        ...(e.progress !== undefined ? { progress: e.progress } : {}),
      };
    });
    return {
      number: s.number,
      label: s.label,
      count: format.plural(s.episodes.length, "episode"),
      tally: tallyOf(cells, s.episodes[0]?.airs),
      monitored: cells.some((c) => c.monitored),
      cells,
      rows,
    };
  });
}

export function openSeason(work: Work): number | null {
  if (work.kind === "movie") return 0;
  const busy = work.seasons.find((s) => s.episodes.some((e) => e.monitored && e.state !== "met" && e.state !== "unreleased"));
  return (busy ?? work.seasons.at(-1))?.number ?? null;
}

function release(r: Release): PlanRelease {
  return {
    id: r.id,
    title: r.title,
    quality: r.quality,
    facts: `${format.bytes(r.size)} · ${format.plural(r.seeders, "seeder")} · ${r.indexer} · ${r.age}`,
    ...(r.fills ? { fills: `Fills ${r.fills}` } : {}),
    ...(r.why ? { why: r.why } : {}),
    ...(r.refusal ? { verdict: r.refusal } : r.lost ? { verdict: r.lost.line } : {}),
    refused: r.refusal !== undefined,
    freeleech: r.freeleech,
  };
}

export function planView(run: SearchRun): PlanView {
  return {
    id: run.id,
    title: run.label,
    status: run.status,
    narration: run.narration,
    indexers: run.indexers.map((i) => ({ name: i.name, state: i.state, line: i.line })),
    plan: run.plan,
    picks: run.releases.filter((r) => r.chosen).map(release),
    others: run.releases.filter((r) => !r.chosen).map(release),
    fold: run.fold,
    button: run.button,
  };
}

export type LibraryFilter = "all" | "wanted" | "met";

const wanted: ReadonlySet<CellState> = new Set(["failed", "missing", "downloading", "converting", "upgradable"]);

export function inFilter(work: Work, filter: LibraryFilter): boolean {
  if (filter === "all") return true;
  return filter === "wanted" ? wanted.has(work.state) : !wanted.has(work.state);
}

export type AutoSearch =
  | { phase: "idle" }
  | { phase: "searching"; responded: number; of: number }
  | { phase: "grabbed"; count: number }
  | { phase: "nothing" };

export function autoSearch(run: SearchRun | null): AutoSearch {
  if (!run) return { phase: "idle" };
  const picks = run.releases.filter((r) => r.chosen).length;
  const responded = run.indexers.filter((i) => i.state !== "searching").length;
  if (run.status === "streaming") return { phase: "searching", responded, of: run.indexers.length };
  if (run.status === "settled") return picks === 0 ? { phase: "nothing" } : { phase: "searching", responded, of: run.indexers.length };
  return { phase: "grabbed", count: picks };
}

export function searchLabel(s: AutoSearch): string {
  switch (s.phase) {
    case "idle":
      return "Search";
    case "searching":
      return `Searching ${s.responded} of ${s.of}`;
    case "grabbed":
      return `Grabbed ${format.plural(s.count, "release")}`;
    case "nothing":
      return "Found nothing acceptable";
  }
}

const sameCell = (a: CellRef, b: CellRef): boolean =>
  "target" in a ? "target" in b && a.target === b.target : !("target" in b) && a.season === b.season && a.episode === b.episode;

export function openGrabs(grabs: readonly Grab[], work: string): Grab[] {
  const mine = grabs.filter((g) => g.work === work);
  const superseded = (g: Grab): boolean =>
    g.stage.stage === "failed" && mine.some((later) => later.startedAt > g.startedAt && later.covers.some((c) => g.covers.some((d) => sameCell(c, d))));
  return mine.filter((g) => g.stage.stage !== "imported" && !superseded(g));
}
