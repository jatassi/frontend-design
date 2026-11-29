import { ago, bytes, left, percent, plural, rate } from "./format";
import { jitteredProgress, noise } from "./random";
import {
  seconds,
  type CellRef,
  type FailCode,
  type Grab,
  type GrabId,
  type GrabOrigin,
  type GrabStage,
  type NodeId,
  type Quality,
  type StopName,
  type WorkId,
} from "./types";

export type Phase = { at: number } & (
  | { kind: "searching"; indexers: number; replies: readonly number[] }
  | { kind: "downloading"; node: NodeId; p0: number; p1: number }
  | { kind: "transferring"; from: NodeId; to: NodeId; p0: number; p1: number; resumed?: boolean }
  | { kind: "waiting"; stop: StopName; reason: string; progress?: number }
  | { kind: "importing"; done0: number; of: number }
  | { kind: "converting"; node: NodeId; p0: number; p1: number; paused?: string }
  | { kind: "imported"; quality: Quality }
  | { kind: "failed"; stop: StopName; code: FailCode; cause: string; window: string }
);

export interface GrabDef {
  id: GrabId;
  work: WorkId;
  title: string;
  scope: string | null;
  series: boolean;
  release: string;
  quality: Quality;
  indexer: string;
  origin: GrabOrigin;
  size: number;
  storage: NodeId;
  needs: { transfer: boolean; conversion: boolean };
  covers: readonly CellRef[];
  phases: readonly Phase[];
  blocklisted?: number;
}

const startOf = (def: GrabDef): number => def.phases[0]?.at ?? 0;

export function stopOf(stage: GrabStage): StopName {
  switch (stage.stage) {
    case "waiting":
    case "failed":
      return stage.stop;
    case "searching":
      return "Searching";
    case "downloading":
      return "Downloading";
    case "transferring":
      return "Transfer";
    case "importing":
      return "Import";
    case "converting":
      return "Conversion";
    case "imported":
      return "Available";
  }
}

function progressed(def: GrabDef, phase: Phase & { p0: number; p1: number }, end: number, t: number) {
  const c = jitteredProgress(`${def.id}:${phase.kind}:${phase.at}`, end - phase.at, t - phase.at);
  const progress = phase.p0 + (phase.p1 - phase.p0) * c.progress;
  const perSecond = (phase.p1 - phase.p0) * c.rate;
  return { progress, perSecond, left: seconds(perSecond > 0 ? (1 - progress) / perSecond : 0) };
}

function stageAt(def: GrabDef, i: number, t: number): GrabStage {
  const phase = def.phases[i];
  if (!phase) throw new Error(`Grab ${def.id} has no phase ${i}.`);
  const end = def.phases[i + 1]?.at ?? Infinity;
  switch (phase.kind) {
    case "searching":
      return { stage: "searching", indexers: phase.indexers, responded: phase.replies.filter((r) => phase.at + r <= t).length };
    case "downloading": {
      const p = progressed(def, phase, end, t);
      return {
        stage: "downloading",
        node: phase.node,
        progress: p.progress,
        bytes: p.progress * def.size,
        total: def.size,
        rate: p.perSecond * def.size,
        left: p.left,
      };
    }
    case "transferring": {
      const p = progressed(def, phase, end, t);
      return {
        stage: "transferring",
        from: phase.from,
        to: phase.to,
        progress: p.progress,
        bytes: p.progress * def.size,
        total: def.size,
        rate: p.perSecond * def.size,
        left: p.left,
        resuming: phase.resumed === true && t - phase.at < 2,
      };
    }
    case "waiting":
      return phase.progress === undefined
        ? { stage: "waiting", stop: phase.stop, reason: phase.reason }
        : { stage: "waiting", stop: phase.stop, reason: phase.reason, progress: phase.progress };
    case "importing": {
      const step = (end - phase.at) / (phase.of - phase.done0);
      return { stage: "importing", done: Math.min(phase.of, phase.done0 + Math.floor((t - phase.at) / step)), of: phase.of };
    }
    case "converting": {
      if (phase.paused !== undefined) return { stage: "converting", node: phase.node, progress: phase.p0, speed: 0, left: seconds(0), paused: phase.paused };
      const p = progressed(def, phase, end, t);
      const speed = Math.round((3.9 + 0.4 * noise(`${def.id}:speed`, Math.floor(t))) * 10) / 10;
      return { stage: "converting", node: phase.node, progress: p.progress, speed, left: p.left };
    }
    case "imported":
      return { stage: "imported", quality: phase.quality, at: seconds(phase.at) };
    case "failed":
      return { stage: "failed", stop: phase.stop, code: phase.code, cause: phase.cause, window: phase.window, at: seconds(phase.at) };
  }
}

function lineOf(def: GrabDef, stage: GrabStage, t: number): string {
  switch (stage.stage) {
    case "searching":
      return stage.responded === 0
        ? `Searching ${plural(stage.indexers, "Indexer")}`
        : `Searching ${plural(stage.indexers, "Indexer")} · ${stage.responded} ${stage.responded === 1 ? "has" : "have"} responded`;
    case "downloading":
      return `${percent(stage.progress)} · ${bytes(stage.bytes)} of ${bytes(stage.total)} · ${rate(stage.rate)} · ${left(stage.left)}`;
    case "transferring":
      return stage.resuming
        ? `Resuming · ${percent(stage.progress)} verified`
        : `Transferring from ${stage.from} · ${percent(stage.progress)} · ${rate(stage.rate)}`;
    case "waiting":
      return stage.reason;
    case "importing":
      if (!def.series) return "Importing 1 file";
      if (stage.of === 1) return `Importing ${def.scope ?? "1 episode"}`;
      return `Importing ${stage.done} of ${stage.of} episodes`;
    case "converting":
      return stage.paused ?? `Converting on ${stage.node} · ${stage.speed}× real time · ${left(stage.left)}`;
    case "imported":
      return `Imported in ${stage.quality} · ${ago(t - stage.at)}`;
    case "failed":
      return `Failed at ${stage.stop}`;
  }
}

function downloadNode(def: GrabDef, index: number): NodeId {
  const after = def.phases.slice(index).find((p) => p.kind === "downloading");
  const before = def.phases.slice(0, index).findLast((p) => p.kind === "downloading");
  const download = after ?? before;
  return download?.kind === "downloading" ? download.node : def.storage;
}

function nodeOf(def: GrabDef, index: number, stage: GrabStage): NodeId {
  switch (stage.stage) {
    case "downloading":
    case "converting":
      return stage.node;
    case "transferring":
      return stage.from;
    case "searching":
    case "waiting":
      return downloadNode(def, index);
    default:
      return def.storage;
  }
}

export function grabAt(def: GrabDef, t: number): Grab | null {
  let i = -1;
  for (let j = 0; j < def.phases.length; j++) if ((def.phases[j]?.at ?? Infinity) <= t) i = j;
  if (i < 0) return null;
  const stage = stageAt(def, i, t);
  return {
    id: def.id,
    work: def.work,
    title: def.title,
    scope: def.scope,
    release: def.release,
    quality: def.quality,
    indexer: def.indexer,
    origin: def.origin,
    needs: def.needs,
    covers: def.covers,
    node: nodeOf(def, i, stage),
    stage,
    stop: stopOf(stage),
    line: lineOf(def, stage, t),
    blocklisted: def.blocklisted !== undefined && def.blocklisted <= t,
    startedAt: seconds(startOf(def)),
  };
}

export const stopRank = (stop: StopName): number =>
  ({ Searching: 0, Downloading: 1, Transfer: 2, Import: 3, Conversion: 4, Available: 5 })[stop];
