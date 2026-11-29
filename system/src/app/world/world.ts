import { catalog, episodeCode, episodesOf, workDef, type WorkDef } from "./catalog";
import { ago, clock, day, plural, rate, seenAgo } from "./format";
import { grabAt, type GrabDef, type Phase } from "./grabs";
import { noise } from "./random";
import { grabbingFor, searchAt, type SearchInput } from "./search";
import {
  den,
  home,
  ids,
  nas,
  nodeDefs,
  requestDefs,
  seedbox,
  seedboxLastSeen,
  seedboxStory,
  storyGrabs,
  storyHistory,
  type HistoryDef,
  type NodeDef,
} from "./story";
import {
  cellStates,
  cellWords,
  roleGroups,
  seconds,
  standingWords,
  type Action,
  type CellRef,
  type CellState,
  type Grab,
  type GrabId,
  type HealthId,
  type HealthItem,
  type HistoryEntry,
  type HistoryId,
  type Node,
  type NodeStanding,
  type Pairing,
  type Quality,
  type Request,
  type RequestDecision,
  type RequestId,
  type RequestStage,
  type RoleGroup,
  type RoleHold,
  type Route,
  type RouteId,
  type SearchId,
  type Season,
  type Summary,
  type Work,
  type World,
} from "./types";

const gb = 1e9;
const four = [0.9, 1.7, 2.6, 3.8] as const;
const dotted = (title: string): string => title.replace(/[^A-Za-z0-9]+/g, ".").replace(/\.$/, "");
const refKey = (r: CellRef): string => ("target" in r ? r.target : `${r.season}:${r.episode}`);

function fromHome(start: number, size: number, of: number, series: boolean, quality: Quality): Phase[] {
  const download = Math.min(24, Math.max(4, size / 150e6));
  const landing = series ? 0.5 * of : 1;
  return [
    { at: start, kind: "downloading", node: home, p0: 0, p1: 1 },
    { at: start + download, kind: "importing", done0: 0, of: series ? of : 1 },
    { at: start + download + landing, kind: "imported", quality },
  ];
}

export const pairingTimes = { dialing: 9, paired: 12, choosing: 14 } as const;
export const tlsTakes = 3;
export const retrySearch = 4;
export const joinCode = "SLP1-7QK4-M2XD";

interface Plan {
  retry: Map<GrabId, number>;
  blocklist: Map<GrabId, number>;
  decisions: Map<RequestId, RequestDecision>;
  searches: { input: SearchInput }[];
  pairing: { at: number; chose: { at: number; groups: readonly RoleGroup[] } | null } | null;
  tls: Map<RouteId, number>;
}

const failedAt = (def: GrabDef): number | null => {
  const last = def.phases[def.phases.length - 1];
  return last?.kind === "failed" ? last.at : null;
};

function searchInput(id: SearchId, work: WorkDef, season: number | null, at: number): SearchInput {
  const background = storyGrabs.map((d) => grabAt(d, at)).filter((g): g is Grab => g !== null);
  const shown = workAt(work, background);
  if (shown.kind === "movie") {
    const wanted = shown.cells.filter((c) => isWanted(c.state)).map((c) => ({ target: c.target }));
    return { id, work, season: null, episodes: 1, wanted, at, grabbed: null };
  }
  const chosen =
    shown.seasons.find((s) => s.number === season) ??
    shown.seasons.find((s) => s.episodes.some((e) => e.monitored && isWanted(e.state))) ??
    shown.seasons[0];
  const wanted = (chosen?.episodes ?? []).filter((e) => e.monitored && isWanted(e.state)).map((e) => ({ season: e.season, episode: e.number }));
  return { id, work, season: chosen?.number ?? 1, episodes: chosen?.episodes.length ?? 0, wanted, at, grabbed: null };
}

const isWanted = (s: CellState): boolean => s === "missing" || s === "failed" || s === "upgradable" || s === "downloading";

function interpret(actions: readonly Action[], t: number): { plan: Plan; grabs: GrabDef[] } {
  const plan: Plan = { retry: new Map(), blocklist: new Map(), decisions: new Map(), searches: [], pairing: null, tls: new Map() };
  const grabs: GrabDef[] = [];
  const grabbedSearches = new Set<SearchId>();
  actions.forEach((a, index) => {
    if (a.at > t) return;
    switch (a.type) {
      case "searchAgain":
      case "blocklist": {
        const def = storyGrabs.find((d) => d.id === a.grab);
        const failed = def ? failedAt(def) : null;
        if (failed === null || failed > a.at || plan.retry.has(a.grab)) return;
        if (a.type === "searchAgain") plan.retry.set(a.grab, a.at);
        else if (!plan.blocklist.has(a.grab)) plan.blocklist.set(a.grab, a.at);
        return;
      }
      case "approve":
      case "deny": {
        const req = requestDefs.find((r) => r.id === a.request);
        if (!req || req.at > a.at || plan.decisions.has(a.request)) return;
        plan.decisions.set(
          a.request,
          a.type === "approve" ? { kind: "approved", at: seconds(a.at) } : { kind: "denied", at: seconds(a.at), reason: a.reason },
        );
        if (a.type === "approve") grabs.push(requestGrab(req.id, req.work, a.at));
        return;
      }
      case "openSearch": {
        const work = workDef(a.work);
        if (work) plan.searches.push({ input: searchInput(`search-${index}` as SearchId, work, a.season, a.at) });
        return;
      }
      case "grab": {
        const search = plan.searches.find((s) => s.input.id === a.search);
        if (!search || grabbedSearches.has(a.search)) return;
        const run = searchAt(search.input, a.at);
        const picked = run.releases.filter((r) => a.releases.includes(r.id) && r.refusal === undefined && r.covers.length > 0);
        if (picked.length === 0) return;
        grabbedSearches.add(a.search);
        search.input = { ...search.input, grabbed: a.at };
        const work = search.input.work;
        for (const r of picked) {
          const series = work.kind === "series";
          const start = a.at + grabbingFor;
          const first = r.covers[0];
          grabs.push({
            id: `grab-${r.id}` as GrabId,
            work: work.id,
            title: work.title,
            scope: !series ? null : r.covers.length > 1 ? `Season ${search.input.season ?? 1}` : first && !("target" in first) ? episodeCode(first.season, first.episode) : null,
            series,
            release: r.title,
            quality: r.quality,
            indexer: r.indexer,
            origin: "manual",
            size: r.size,
            storage: nas,
            needs: { transfer: false, conversion: false },
            covers: r.covers,
            phases: fromHome(start, r.size, r.covers.length, series, r.quality),
          });
        }
        return;
      }
      case "startPairing":
        if (plan.pairing === null) plan.pairing = { at: a.at, chose: null };
        return;
      case "chooseRoles":
        if (plan.pairing && plan.pairing.chose === null && a.at >= plan.pairing.at + pairingTimes.choosing)
          plan.pairing.chose = { at: a.at, groups: a.groups };
        return;
      case "fixTls":
        if (a.route === ids.seedboxUi && !plan.tls.has(a.route)) plan.tls.set(a.route, a.at);
        return;
    }
  });
  return { plan, grabs };
}

function requestGrab(id: RequestId, work: WorkDef["id"], at: number): GrabDef {
  const def = workDef(work);
  if (!def) throw new Error(`Request ${id} names no Work.`);
  const season = def.kind === "series" ? def.seasons[0] : undefined;
  const count = season?.episodes ?? 1;
  const covers: CellRef[] = season ? Array.from({ length: count }, (_, i) => ({ season: season.number, episode: i + 1 })) : [{ target: "1080p" }];
  const size = (season ? count * 0.42 : 5.4) * gb;
  const release = season ? `${dotted(def.title)}.S0${season.number}.1080p.WEB-DL.DDP5.1.H264-NTB` : `${dotted(def.title)}.${def.year}.1080p.WEB-DL.H264-NTB`;
  return {
    id: `grab-${id}` as GrabId,
    work,
    title: def.title,
    scope: season ? `Season ${season.number}` : null,
    series: season !== undefined,
    release,
    quality: "WEBDL-1080p",
    indexer: "Heron",
    origin: "request",
    size,
    storage: nas,
    needs: { transfer: false, conversion: false },
    covers,
    phases: [{ at, kind: "searching", indexers: 4, replies: four }, ...fromHome(at + 4, size, count, season !== undefined, "WEBDL-1080p")],
  };
}

function withRetry(def: GrabDef, plan: Plan, t: number): GrabDef {
  const blocked = plan.blocklist.get(def.id);
  const retry = plan.retry.get(def.id);
  const marked = blocked === undefined ? def : { ...def, blocklisted: blocked };
  if (retry === undefined) return marked;
  const r = retry;
  const phases: Phase[] = [
    ...def.phases,
    { at: r, kind: "searching", indexers: 4, replies: four },
    ...fromHome(r + retrySearch, def.size, def.covers.length, def.series, "WEBDL-1080p"),
  ];
  const replaced = t >= r + retrySearch;
  return {
    ...marked,
    needs: { transfer: false, conversion: false },
    phases,
    release: replaced ? def.release.replace("WEB-DL.H264-NTB", "AMZN.WEB-DL.DDP5.1.H264-FLUX") : def.release,
    indexer: replaced ? "Kestrel" : def.indexer,
  };
}

function overlay(grab: Grab, index: number): { state: CellState; progress?: number } {
  const s = grab.stage;
  switch (s.stage) {
    case "searching":
      return { state: "missing" };
    case "downloading":
      return { state: "downloading", progress: s.progress };
    case "transferring":
    case "waiting":
      return { state: "downloading" };
    case "importing":
      return { state: index < s.done ? "met" : "downloading" };
    case "converting":
      return { state: "converting", progress: s.progress };
    case "imported":
      return { state: "met" };
    case "failed":
      return { state: "failed" };
  }
}

function cellOf(base: CellState, key: string, grabs: readonly Grab[]): { state: CellState; progress?: number } {
  let cell: { state: CellState; progress?: number } = { state: base };
  for (const g of grabs) {
    const i = g.covers.findIndex((r) => refKey(r) === key);
    if (i < 0 || cell.state === "met") continue;
    cell = overlay(g, i);
  }
  return cell;
}

const worst = (states: readonly CellState[]): CellState =>
  cellStates.find((s) => states.includes(s)) ?? "met";

function workAt(def: WorkDef, grabs: readonly Grab[]): Work {
  const mine = grabs.filter((g) => g.work === def.id);
  const common = { id: def.id, title: def.title, year: def.year, facts: def.facts, overview: def.overview, art: def.art };
  if (def.kind === "movie") {
    const cells = def.cells.map((c) => ({ target: c.target, ...cellOf(c.state, c.target, mine) }));
    const state = worst(cells.map((c) => c.state));
    const failed = cells.filter((c) => c.state === "failed").length;
    return { ...common, kind: "movie", cells, state, count: failed > 0 ? `Failed ${failed}` : cellWords[state] };
  }
  const seasons: Season[] = def.seasons.map((s) => {
    const episodes = episodesOf(def, s).map((e) => ({ ...e, ...cellOf(s.base?.(e.number) ?? "met", `${s.number}:${e.number}`, mine) }));
    const released = episodes.filter((e) => e.monitored && e.state !== "unreleased");
    const met = released.filter((e) => e.state === "met").length;
    const first = episodes[0];
    return {
      number: s.number,
      label: `Season ${s.number}`,
      episodes,
      met,
      tally: released.length === 0 && first ? `Available on ${first.airs}` : `${met} of ${released.length} met`,
    };
  });
  const monitored = seasons.flatMap((s) => s.episodes).filter((e) => e.monitored);
  const state = worst(monitored.map((e) => e.state));
  const failed = monitored.filter((e) => e.state === "failed").length;
  const released = monitored.filter((e) => e.state !== "unreleased");
  const met = released.filter((e) => e.state === "met").length;
  return { ...common, kind: "series", status: def.status, seasons, state, count: failed > 0 ? `Failed ${failed}` : `${met} of ${released.length} met` };
}

export function standingAt(t: number): NodeStanding {
  let standing: NodeStanding = "online";
  for (const [at, s] of seedboxStory) if (at <= t) standing = s;
  return standing;
}

const sinceOf = (t: number): number => {
  let since = -Infinity;
  for (const [at] of seedboxStory) if (at <= t) since = at;
  return since;
};

function nodeAt(def: NodeDef, t: number, grabs: readonly Grab[], standing: NodeStanding): Node {
  const name = def.id as string;
  const lapsed = standingAt(t) === "lapsed";
  const roles: RoleHold[] = def.roles.map((role) =>
    def.id === seedbox && lapsed && role === "Searching" ? { role, state: "holding", word: role, coveredBy: home } : { role, state: "holding", word: role },
  );
  if (def.id === home && lapsed)
    roles.push({
      role: "Searching",
      state: "covering",
      for: seedbox,
      word: "Covering seedbox's Searching",
      line: "home is doing seedbox's Searching work while seedbox is offline.",
    });
  const live = grabs.filter((g) => g.stage.stage !== "imported" && g.stage.stage !== "failed");
  let down = 0;
  let up = 0;
  let traffic: string | null = null;
  const away = standing !== "online" && standing !== "restarting";
  if (!away) {
    for (const g of live) {
      const s = g.stage;
      if (s.stage === "transferring" && s.to === def.id) {
        down += s.rate;
        traffic ??= `Receiving ${g.title} from ${s.from} at ${rate(s.rate)}`;
      }
      if (s.stage === "transferring" && s.from === def.id) {
        up += s.rate;
        traffic ??= `Sending ${g.title} to ${s.to} at ${rate(s.rate)}`;
      }
      if (s.stage === "downloading" && s.node === def.id) {
        down += s.rate;
        traffic ??= `Downloading ${g.title} at ${rate(s.rate)}`;
      }
      if (s.stage === "converting" && s.node === def.id && s.paused === undefined) traffic ??= `Converting ${g.title} at ${s.speed}× real time`;
    }
    if (def.id === seedbox) {
      const seeding = (1.6 + 0.6 * noise("seedbox:seeding", Math.floor(t))) * 1e6;
      up += seeding;
      traffic ??= `Seeding 3 torrents at ${rate(seeding)}`;
    }
  }
  const trip = def.roundTrip ? Math.round(def.roundTrip[0] + (def.roundTrip[1] - def.roundTrip[0]) * noise(`${name}:trip`, Math.floor(t))) : null;
  const link = trip === null ? def.link : `${def.link} · ${trip} ms round trip`;
  const since = sinceOf(t);
  const line =
    standing === "reconnecting"
      ? `Reconnecting · attempt ${1 + Math.floor((t - since) / 1.5)}`
      : standing === "offline"
        ? `Last seen ${seenAgo(t - seedboxLastSeen)}`
        : standing === "lapsed"
          ? `Offline since ${clock(seedboxLastSeen)}`
          : link;
  return {
    id: def.id,
    name,
    controller: def.controller,
    standing,
    word: standingWords[standing],
    line,
    link,
    roles,
    traffic: traffic ?? "Nothing moving",
    down,
    up,
  };
}

function nodesAt(t: number, grabs: readonly Grab[], plan: Plan): Node[] {
  const defs: NodeDef[] = [...nodeDefs];
  const chose = plan.pairing?.chose;
  if (chose && chose.at <= t)
    defs.push({
      id: den,
      controller: false,
      link: "den dials home",
      roundTrip: [2, 4],
      roles: roleGroups.filter((g) => chose.groups.includes(g.group)).flatMap((g) => g.roles),
    });
  return defs.map((d) => nodeAt(d, t, grabs, d.id === seedbox ? standingAt(t) : "online"));
}

function pairingAt(t: number, plan: Plan): Pairing | null {
  const p = plan.pairing;
  if (!p || (p.chose && p.chose.at <= t)) return null;
  const e = t - p.at;
  if (e < pairingTimes.dialing) {
    const left = Math.max(0, Math.floor(3599 - e));
    return {
      stage: "waiting",
      code: joinCode,
      expires: `Expires in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}. It pairs one Node.`,
      line: "Waiting for the new Node to pair…",
    };
  }
  if (e < pairingTimes.paired) return { stage: "dialing", code: joinCode, line: "home is dialing the new Node at 192.168.1.40." };
  const node = den as string;
  if (e < pairingTimes.choosing)
    return {
      stage: "paired",
      node,
      line: `${node} paired.`,
      key: "SHA256 9F3C 41AB 77E0 C2D5",
      link: "den dials home · 3 ms round trip",
      took: `0:${String(pairingTimes.paired).padStart(2, "0")}`,
    };
  return { stage: "choosing", node, line: `Choose what ${node} does.`, groups: roleGroups };
}

function routesAt(t: number, plan: Plan): Route[] {
  const fix = plan.tls.get(ids.seedboxUi);
  const on = fix !== undefined && t >= fix + tlsTakes;
  const issuing = fix !== undefined && !on;
  return [
    { id: ids.homeUi, exposure: "Web UI", node: home, path: "home:5055 → Internet", tls: true, dangerous: false, line: "TLS on" },
    {
      id: ids.seedboxUi,
      exposure: "Web UI",
      node: seedbox,
      path: "seedbox:8080 → Relay → Internet",
      tls: on,
      dangerous: !on,
      line: on ? "TLS on" : issuing ? "Getting a certificate for seedbox." : "TLS off",
    },
    { id: ids.nasMedia, exposure: "Media Server", node: nas, path: "nas:8096 → Relay → Internet", tls: true, dangerous: false, line: "TLS on" },
  ];
}

function healthAt(t: number): HealthItem[] {
  if (t < 60 || t >= 86) return [];
  const error = t >= 75;
  return [
    {
      id: "health-seedbox-offline" as HealthId,
      category: "Nodes",
      level: error ? "error" : "warning",
      subject: "seedbox",
      text: error
        ? "seedbox has been offline past the offline grace. Start SlipStream on it, or remove it if it is gone."
        : "seedbox is offline. Transfers from it wait until it is back.",
      action: "Open seedbox",
      since: seconds(60),
      sinceLine: `Since ${clock(seedboxLastSeen)}`,
    },
  ];
}

function requestsAt(t: number, plan: Plan, grabs: readonly Grab[]): Request[] {
  return requestDefs
    .filter((r) => r.at <= t)
    .map((r) => {
      const work = workDef(r.work);
      const decision = plan.decisions.get(r.id) ?? { kind: "pending" };
      const grab = grabs.find((g) => g.id === `grab-${r.id}`);
      let stage: RequestStage = "pending";
      if (decision.kind === "denied") stage = "denied";
      if (decision.kind === "approved" && grab) {
        const s = grab.stage.stage;
        stage = s === "searching" ? "searching" : s === "importing" || s === "converting" ? "processing" : s === "imported" ? "available" : "downloading";
      }
      const line =
        decision.kind === "denied"
          ? decision.reason
          : stage === "available"
            ? "Ready to watch"
            : stage === "pending"
              ? `Requested by ${r.requester} · ${ago(t - r.at)}`
              : grab?.line ?? "";
      return {
        id: r.id,
        work: r.work,
        title: work?.title ?? "",
        scope: r.scope,
        requester: r.requester,
        at: seconds(r.at),
        ago: ago(t - r.at),
        limit: r.limit,
        decision,
        stage,
        line,
        ...(grab ? { grab: grab.id } : {}),
      };
    });
}

function historyAt(t: number, actionGrabs: readonly GrabDef[]): HistoryEntry[] {
  const derived: HistoryDef[] = actionGrabs.flatMap((d) => {
    const scope = d.scope ? ` ${d.scope}` : "";
    const download = d.phases.find((p) => p.kind === "downloading");
    const done = d.phases.find((p) => p.kind === "imported");
    return [
      ...(download ? [{ at: download.at, kind: "grabbed" as const, work: d.work, text: `Grabbed ${d.title}${scope} from ${d.indexer}` }] : []),
      ...(done && done.kind === "imported" ? [{ at: done.at, kind: "imported" as const, work: d.work, text: `Imported ${d.title}${scope} in ${done.quality}` }] : []),
    ];
  });
  return [...storyHistory, ...derived]
    .filter((h) => h.at <= t)
    .sort((a, b) => b.at - a.at)
    .map((h) => ({
      id: `history-${h.at}-${h.kind}-${h.work ?? "system"}` as HistoryId,
      at: seconds(h.at),
      day: day(h.at),
      time: clock(h.at),
      kind: h.kind,
      ...(h.work ? { work: h.work } : {}),
      text: h.text,
    }));
}

function summaryOf(grabs: readonly Grab[], requests: readonly Request[], nodes: readonly Node[], health: readonly HealthItem[], history: readonly HistoryEntry[]): Summary {
  const moving = grabs.filter((g) => g.stage.stage !== "imported" && g.stage.stage !== "failed").length;
  const failures = grabs.filter((g) => g.stage.stage === "failed").length;
  const waiting = requests.filter((r) => r.stage === "pending").length;
  const level = health.some((h) => h.level === "error") ? "error" : health.length > 0 ? "warning" : "none";
  const top = health.find((h) => h.level === level) ?? health[0];
  const parts = [
    moving > 0 ? `${plural(moving, "job")} moving` : null,
    failures > 0 ? plural(failures, "failure") : null,
    waiting > 0 ? `${waiting} waiting for you` : null,
    top ? `${top.category} ${top.level}` : null,
  ].filter((p): p is string => p !== null);
  const today = history.filter((h) => h.day === "Today");
  const imported = today.filter((h) => h.kind === "imported").length;
  const upgraded = today.filter((h) => h.kind === "upgraded").length;
  const away = nodes.find((n) => n.standing !== "online");
  const nodesLine = !away
    ? `All ${nodes.length} Nodes are online.`
    : away.standing === "lapsed"
      ? `${away.name} has been offline too long.`
      : `${away.name} is ${away.word.toLowerCase()}.`;
  return {
    status: parts.length === 0 ? "Nothing moving" : parts.join(" · "),
    today: `Today: ${imported} imported${upgraded > 0 ? ` · ${upgraded} upgraded` : ""}`,
    nodes: nodesLine,
    health: level,
  };
}

export function worldAt(time: number, actions: readonly Action[]): World {
  const t = time;
  const { plan, grabs: actionGrabs } = interpret(actions, t);
  const defs = [...storyGrabs.map((d) => withRetry(d, plan, t)), ...actionGrabs];
  const grabs = defs
    .map((d) => grabAt(d, t))
    .filter((g): g is Grab => g !== null)
    .sort((a, b) => a.startedAt - b.startedAt);
  const works = catalog.map((def) => workAt(def, grabs));
  const nodes = nodesAt(t, grabs, plan);
  const requests = requestsAt(t, plan, grabs);
  const health = healthAt(t);
  const retried = storyGrabs.flatMap((d) => {
    const from = plan.retry.get(d.id);
    if (from === undefined) return [];
    const full = withRetry(d, plan, Infinity);
    return [{ ...full, phases: full.phases.filter((p) => p.at >= from) }];
  });
  const history = historyAt(t, [...retried, ...actionGrabs]);
  const current = plan.searches.filter((s) => s.input.at <= t).at(-1);
  return {
    now: seconds(t),
    clock: clock(t),
    works,
    grabs,
    nodes,
    requests,
    routes: routesAt(t, plan),
    health,
    history,
    search: current ? searchAt(current.input, t) : null,
    pairing: pairingAt(t, plan),
    summary: summaryOf(grabs, requests, nodes, health, history),
  };
}
