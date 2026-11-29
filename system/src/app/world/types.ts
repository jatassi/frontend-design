import type { ArtworkId } from "../../kit";

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

export type WorkId = Brand<string, "WorkId">;
export type GrabId = Brand<string, "GrabId">;
export type NodeId = Brand<string, "NodeId">;
export type RequestId = Brand<string, "RequestId">;
export type RouteId = Brand<string, "RouteId">;
export type HealthId = Brand<string, "HealthId">;
export type HistoryId = Brand<string, "HistoryId">;
export type SearchId = Brand<string, "SearchId">;
export type ReleaseId = Brand<string, "ReleaseId">;
export type Seconds = Brand<number, "Seconds">;

export const seconds = (n: number): Seconds => n as Seconds;

export type CellState = "failed" | "missing" | "downloading" | "converting" | "upgradable" | "unreleased" | "met";

export const cellStates: readonly CellState[] = ["failed", "missing", "downloading", "converting", "upgradable", "unreleased", "met"];

export const cellWords: Record<CellState, string> = {
  failed: "Failed",
  missing: "Missing",
  downloading: "Downloading",
  converting: "Converting",
  upgradable: "Upgrade available",
  unreleased: "Unreleased",
  met: "Met",
};

export const notMonitoredWord = "Not monitored";

export type Quality = "HDTV-720p" | "WEBDL-720p" | "WEBDL-1080p" | "Bluray-1080p" | "WEBDL-2160p" | "Bluray-2160p";
export type Target = "1080p" | "2160p";

export type CellRef = { readonly season: number; readonly episode: number } | { readonly target: Target };

export interface Episode {
  code: string;
  season: number;
  number: number;
  title: string;
  airs: string;
  state: CellState;
  progress?: number;
  monitored: boolean;
}

export interface Season {
  number: number;
  label: string;
  episodes: readonly Episode[];
  met: number;
  tally: string;
}

export interface MovieCell {
  target: Target;
  state: CellState;
  progress?: number;
}

interface WorkBase {
  id: WorkId;
  title: string;
  year: number;
  facts: string;
  overview: string;
  art: ArtworkId | null;
  state: CellState;
  count: string;
}

export interface Movie extends WorkBase {
  kind: "movie";
  cells: readonly MovieCell[];
}

export interface Series extends WorkBase {
  kind: "series";
  status: "Continuing" | "Ended";
  seasons: readonly Season[];
}

export type Work = Movie | Series;

export type StopName = "Searching" | "Downloading" | "Transfer" | "Import" | "Conversion" | "Available";
export const stopNames: readonly StopName[] = ["Searching", "Downloading", "Transfer", "Import", "Conversion", "Available"];

export type FailCode = "import_failed" | "download_failed" | "transfer_failed" | "no_video_file" | "release_fault";

export type GrabStage =
  | { stage: "searching"; indexers: number; responded: number }
  | { stage: "downloading"; node: NodeId; progress: number; bytes: number; total: number; rate: number; left: Seconds }
  | {
      stage: "transferring";
      from: NodeId;
      to: NodeId;
      progress: number;
      bytes: number;
      total: number;
      rate: number;
      left: Seconds;
      resuming: boolean;
    }
  | { stage: "waiting"; stop: StopName; reason: string; progress?: number }
  | { stage: "importing"; done: number; of: number }
  | { stage: "converting"; node: NodeId; progress: number; speed: number; left: Seconds; paused?: string }
  | { stage: "imported"; quality: Quality; at: Seconds }
  | { stage: "failed"; stop: StopName; code: FailCode; cause: string; window: string; at: Seconds };

export type GrabOrigin = "search" | "rss" | "request" | "manual";

export interface Grab {
  id: GrabId;
  work: WorkId;
  title: string;
  scope: string | null;
  release: string;
  quality: Quality;
  indexer: string;
  origin: GrabOrigin;
  needs: { transfer: boolean; conversion: boolean };
  covers: readonly CellRef[];
  node: NodeId;
  stage: GrabStage;
  stop: StopName;
  line: string;
  blocklisted: boolean;
  startedAt: Seconds;
}

export type RoleName =
  | "Searching"
  | "Downloading"
  | "Storage"
  | "Converting"
  | "Subtitles"
  | "Metadata"
  | "Media Server link"
  | "Notifying"
  | "Relaying"
  | "Serving";

export type RoleGroup = "Acquire" | "Store" | "Process" | "Connect" | "Reach";

export const roleGroups: readonly { group: RoleGroup; roles: readonly RoleName[] }[] = [
  { group: "Acquire", roles: ["Searching", "Downloading"] },
  { group: "Store", roles: ["Storage"] },
  { group: "Process", roles: ["Converting", "Subtitles"] },
  { group: "Connect", roles: ["Metadata", "Media Server link", "Notifying"] },
  { group: "Reach", roles: ["Relaying", "Serving"] },
];

export interface RoleHold {
  role: RoleName;
  state: "holding" | "covering";
  word: string;
  for?: NodeId;
  coveredBy?: NodeId;
  line?: string;
}

export type NodeStanding = "online" | "reconnecting" | "offline" | "lapsed" | "restarting";

export const standingWords: Record<NodeStanding, string> = {
  online: "Online",
  reconnecting: "Reconnecting",
  offline: "Offline",
  lapsed: "Offline too long",
  restarting: "Restarting",
};

export interface Node {
  id: NodeId;
  name: string;
  controller: boolean;
  standing: NodeStanding;
  word: string;
  line: string;
  link: string;
  roles: readonly RoleHold[];
  traffic: string;
  down: number;
  up: number;
}

export type RequestDecision =
  | { kind: "pending" }
  | { kind: "approved"; at: Seconds }
  | { kind: "denied"; at: Seconds; reason: string };

export type RequestStage = "pending" | "searching" | "downloading" | "processing" | "available" | "denied";

export const requestStageWords: Record<RequestStage, string> = {
  pending: "Pending",
  searching: "Searching",
  downloading: "Downloading",
  processing: "Processing",
  available: "Available",
  denied: "Denied",
};

export interface Request {
  id: RequestId;
  work: WorkId;
  title: string;
  scope: string;
  requester: string;
  at: Seconds;
  ago: string;
  limit: string;
  decision: RequestDecision;
  stage: RequestStage;
  line: string;
  grab?: GrabId;
}

export interface Route {
  id: RouteId;
  exposure: "Web UI" | "Media Server";
  node: NodeId;
  path: string;
  tls: boolean;
  dangerous: boolean;
  line: string;
}

export type HealthCategory = "Storage" | "Library" | "Nodes" | "Download Clients" | "Seeding" | "Indexers" | "Scheduled tasks";

export interface HealthItem {
  id: HealthId;
  category: HealthCategory;
  level: "warning" | "error";
  subject: string;
  text: string;
  action: string;
  since: Seconds;
  sinceLine: string;
}

export type HistoryKind = "grabbed" | "grabFailed" | "imported" | "upgraded" | "worksAdded" | "healthNew" | "healthCleared";

export interface HistoryEntry {
  id: HistoryId;
  at: Seconds;
  day: string;
  time: string;
  kind: HistoryKind;
  work?: WorkId;
  text: string;
}

export type LostStep = "tier" | "seeders" | "fewer_releases" | "score";

export interface Release {
  id: ReleaseId;
  title: string;
  quality: Quality;
  group: string;
  size: number;
  seeders: number;
  indexer: string;
  age: string;
  freeleech: boolean;
  covers: readonly CellRef[];
  chosen: boolean;
  fills?: Target;
  why?: string;
  lost?: { step: LostStep; own: string; ref: string; line: string };
  refusal?: string;
}

export interface SearchIndexer {
  name: string;
  state: "searching" | "found" | "none" | "limit";
  line: string;
}

export interface SearchRun {
  id: SearchId;
  work: WorkId;
  season: number | null;
  label: string;
  at: Seconds;
  indexers: readonly SearchIndexer[];
  narration: string;
  releases: readonly Release[];
  plan: string;
  fold: string;
  status: "streaming" | "settled" | "grabbing" | "grabbed";
  button: string;
}

export type Pairing =
  | { stage: "waiting"; code: string; expires: string; line: string }
  | { stage: "dialing"; code: string; line: string }
  | { stage: "paired"; node: string; line: string; key: string; link: string; took: string }
  | { stage: "choosing"; node: string; line: string; groups: typeof roleGroups };

export interface Summary {
  status: string;
  today: string;
  nodes: string;
  health: "none" | "warning" | "error";
}

export interface World {
  now: Seconds;
  clock: string;
  works: readonly Work[];
  grabs: readonly Grab[];
  nodes: readonly Node[];
  requests: readonly Request[];
  routes: readonly Route[];
  health: readonly HealthItem[];
  history: readonly HistoryEntry[];
  search: SearchRun | null;
  pairing: Pairing | null;
  summary: Summary;
}

export type Action =
  | { type: "searchAgain"; grab: GrabId; at: Seconds }
  | { type: "blocklist"; grab: GrabId; at: Seconds }
  | { type: "approve"; request: RequestId; at: Seconds }
  | { type: "deny"; request: RequestId; reason: string; at: Seconds }
  | { type: "openSearch"; work: WorkId; season: number | null; at: Seconds }
  | { type: "grab"; search: SearchId; releases: readonly ReleaseId[]; at: Seconds }
  | { type: "startPairing"; at: Seconds }
  | { type: "chooseRoles"; groups: readonly RoleGroup[]; at: Seconds }
  | { type: "fixTls"; route: RouteId; at: Seconds };

type WithoutAt<A> = A extends unknown ? Omit<A, "at"> : never;
export type ActionInput = WithoutAt<Action>;
