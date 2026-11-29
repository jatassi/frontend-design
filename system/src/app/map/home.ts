import type { ArtworkId } from "../../kit";
import type { JourneyTone, JourneyView, Segment } from "../../kit/features/journey";
import type { RequestView } from "../../kit/features/request";
import { format, stopNames, stopOf, stopRank, type Action, type Grab, type GrabId, type Request, type RequestId, type StopName, type Work, type WorkId, type World } from "../world";

export const holds = { done: 1.2, failed: 1.2, approved: 0.9, retried: 0.9, denied: 1.6 } as const;

export interface JobItem {
  view: JourneyView;
  work: WorkId;
  grab: GrabId;
}

export type NeedsItem = ({ kind: "journey" } & JobItem) | { kind: "request"; view: RequestView; work: WorkId; request: RequestId; grab: GrabId | null };

export type Tint = { id: ArtworkId; failed: boolean } | null;

export interface HomeView {
  status: string;
  today: string;
  needs: readonly NeedsItem[];
  jobs: readonly JobItem[];
  recent: readonly JobItem[];
  tint: Tint;
}

const skipped = (grab: Grab, stop: StopName): boolean =>
  (stop === "Transfer" && !grab.needs.transfer) || (stop === "Conversion" && !grab.needs.conversion);

function currentProgress(grab: Grab): number {
  const s = grab.stage;
  switch (s.stage) {
    case "searching":
      return s.indexers === 0 ? 0 : s.responded / s.indexers;
    case "downloading":
    case "transferring":
    case "converting":
      return s.progress;
    case "waiting":
      return s.progress ?? 0;
    case "importing":
      return s.of === 0 ? 0 : s.done / s.of;
    case "imported":
    case "failed":
      return 1;
  }
}

const isWaiting = (grab: Grab): boolean =>
  grab.stage.stage === "waiting" || (grab.stage.stage === "converting" && grab.stage.paused !== undefined);

export function trackOf(grab: Grab): Segment[] {
  const at = stopRank(stopOf(grab.stage));
  const done = grab.stage.stage === "imported";
  const failed = grab.stage.stage === "failed";
  const waiting = isWaiting(grab);
  const progress = currentProgress(grab);
  return stopNames.map((stop, i): Segment => {
    if (skipped(grab, stop) && i !== at) return { stop, state: "skip", progress: 0, waiting: false, tip: `${stop} · not needed` };
    if (i < at || (i === at && done)) return { stop, state: "done", progress: 1, waiting: false, tip: `${stop} · done` };
    if (i > at) return { stop, state: "ahead", progress: 0, waiting: false, tip: stop };
    if (failed) return { stop, state: "failed", progress: 1, waiting: false, tip: `${stop} · failed` };
    return { stop, state: "current", progress, waiting, tip: `${stop} · ${waiting ? "waiting" : format.percent(progress)}` };
  });
}

function toneOf(grab: Grab): JourneyTone {
  if (grab.stage.stage === "failed") return "failed";
  if (grab.stage.stage === "imported") return "done";
  return isWaiting(grab) ? "wait" : "run";
}

function narrate(grab: Grab): { line: string; brief: string } {
  const s = grab.stage;
  switch (s.stage) {
    case "downloading":
      return { line: `Downloading ${grab.line}`, brief: `Downloading ${format.percent(s.progress)} · ${format.rate(s.rate)} · ${format.left(s.left)}` };
    case "converting":
      return s.paused !== undefined
        ? { line: grab.line, brief: "Paused while Plex transcodes" }
        : { line: grab.line, brief: `Converting ${format.percent(s.progress)} · ${s.speed}× · ${format.left(s.left)}` };
    case "transferring":
      return { line: grab.line, brief: s.resuming ? grab.line : `Transferring ${format.percent(s.progress)} · ${format.rate(s.rate)}` };
    default:
      return { line: grab.line, brief: grab.line };
  }
}

function factsOf(grab: Grab, work: Work | undefined): string {
  const lead = grab.scope ?? (work ? String(work.year) : null);
  return lead ? `${lead} · ${grab.quality}` : grab.quality;
}

export function journeyOf(grab: Grab, work: Work | undefined, key: string = grab.id): JourneyView {
  const tone = toneOf(grab);
  const s = grab.stage;
  return {
    key,
    title: grab.title,
    art: work?.art ?? null,
    facts: factsOf(grab, work),
    track: trackOf(grab),
    tone,
    step: `${grab.stop}:${tone}`,
    ...narrate(grab),
    node: tone === "run" || tone === "wait" ? `on ${grab.node}` : null,
    failure:
      s.stage === "failed" ? { cause: s.cause, window: s.window, release: grab.release, indexer: grab.indexer, blocklisted: grab.blocklisted } : null,
  };
}

function requestView(req: Request, work: Work | undefined, journey: JourneyView | null): RequestView {
  const base = {
    key: req.id,
    title: req.title,
    art: work?.art ?? null,
    facts: req.scope,
    requester: req.requester,
    asked: `Requested by ${req.requester} · ${req.ago}`,
    limit: `Request limit · ${req.limit}`,
  };
  if (req.decision.kind === "denied") return { ...base, state: { kind: "denied", reason: req.decision.reason } };
  if (req.decision.kind === "approved" && journey) return { ...base, state: { kind: "approved", journey } };
  return { ...base, state: { kind: "pending" } };
}

export function homeView(world: World, actions: readonly Action[]): HomeView {
  const t = world.now;
  const workOf = new Map(world.works.map((w) => [w.id, w]));
  const requestOfGrab = new Map(world.requests.flatMap((r) => (r.grab ? [[r.grab, r] as const] : [])));
  const retriedAt = new Map(actions.flatMap((a) => (a.type === "searchAgain" && a.at <= t ? [[a.grab, a.at] as const] : [])));
  const held = (since: number, hold: number): boolean => t - since < hold;

  const attention: JobItem[] = [];
  const jobs: JobItem[] = [];
  const recent: (JobItem & { at: number })[] = [];
  const approved = new Map<RequestId, JourneyView>();

  for (const grab of world.grabs) {
    const req = requestOfGrab.get(grab.id);
    const item: JobItem = { view: journeyOf(grab, workOf.get(grab.work), req?.id ?? grab.id), work: grab.work, grab: grab.id };
    const s = grab.stage;
    if (req && req.decision.kind === "approved" && held(req.decision.at, holds.approved)) approved.set(req.id, item.view);
    else if (s.stage === "failed") (held(s.at, holds.failed) ? jobs : attention).push(item);
    else if (s.stage === "imported" && !held(s.at, holds.done)) recent.push({ ...item, at: s.at });
    else {
      const retry = retriedAt.get(grab.id);
      (retry !== undefined && held(retry, holds.retried) ? attention : jobs).push(item);
    }
  }

  const requests = world.requests
    .filter((r) => r.decision.kind === "pending" || (r.decision.kind === "denied" ? held(r.decision.at, holds.denied) : approved.has(r.id)))
    .sort((a, b) => b.at - a.at)
    .map(
      (r): NeedsItem => ({
        kind: "request",
        view: requestView(r, workOf.get(r.work), approved.get(r.id) ?? null),
        work: r.work,
        request: r.id,
        grab: r.grab ?? null,
      }),
    );

  const started = new Map(world.grabs.map((g) => [g.id, g.startedAt]));
  const byStart = (a: JobItem, b: JobItem): number => (started.get(b.grab) ?? 0) - (started.get(a.grab) ?? 0);
  jobs.sort(byStart);
  attention.sort(byStart);
  recent.sort((a, b) => b.at - a.at);

  const top = jobs.find((j) => j.view.tone !== "failed" && j.view.art !== null);
  return {
    status: world.summary.status,
    today: world.summary.today,
    needs: [...attention.map((f): NeedsItem => ({ kind: "journey", ...f })), ...requests],
    jobs,
    recent: recent.map(({ at: _, ...item }) => item),
    tint: top?.view.art ? { id: top.view.art, failed: false } : null,
  };
}
