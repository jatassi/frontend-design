import type { ExposureView, NodeRowView, PairingView, RoleChipView } from "@jatassi/kit/features";
import type { Grab, HealthItem, Node, Pairing, Route, World } from "../world";

export interface NodesView {
  status: string;
  roster: readonly NodeRowView[];
  routes: readonly ExposureView[];
  pairing: PairingView;
}

function lineOf(n: Node): string {
  const prefix = `${n.word} · `;
  if (!n.line.startsWith(prefix)) return n.line.replace(/^Offline since /, "Last seen ");
  const own = n.line.slice(prefix.length);
  return own.charAt(0).toUpperCase() + own.slice(1);
}

function activityOf(n: Node, grabs: readonly Grab[]): string {
  if (n.standing === "online" || n.standing === "restarting") return n.traffic;
  const waiting = grabs.filter((g) => g.stage.stage === "waiting" && g.node === n.id);
  const [first] = waiting;
  if (!first || first.stage.stage !== "waiting") return "Nothing moving";
  if (waiting.length > 1) return `${waiting.length} jobs wait for ${n.name}`;
  const at = first.stage.progress === undefined ? "" : ` at ${Math.round(first.stage.progress * 100)}%`;
  return `${first.title} waits${at} for ${n.name}`;
}

function rolesOf(n: Node): RoleChipView[] {
  return n.roles.map((r) => {
    if (r.state === "covering") return { key: `covering:${r.role}:${r.for ?? ""}`, label: r.word, state: "covering", note: r.line };
    if (r.coveredBy) return { key: r.role, label: r.word, state: "covered", note: `${r.coveredBy} is doing this while ${n.name} is offline.` };
    return { key: r.role, label: r.word, state: "holding" };
  });
}

function rowOf(n: Node, grabs: readonly Grab[], health: readonly HealthItem[]): NodeRowView {
  const item = health.find((h) => h.category === "Nodes" && h.subject === n.name);
  return {
    id: n.id,
    name: n.name,
    standing: n.standing,
    word: n.word,
    line: lineOf(n),
    activity: activityOf(n, grabs),
    roles: rolesOf(n),
    ...(item ? { notice: { level: item.level, text: item.text } } : {}),
  };
}

function exposureOf(r: Route): ExposureView {
  const state = r.tls ? "safe" : r.line === "TLS off" ? "exposed" : "fixing";
  return {
    id: r.id,
    title: `${r.exposure} on ${r.node}`,
    hops: r.path.split(" → "),
    path: r.path.split(" → ").join(" to "),
    state,
    verdict: r.tls ? "TLS on" : "TLS off",
    risk: `${r.node}'s ${r.exposure} is open to the internet without TLS. Its password and API key cross the internet in plain text.`,
    fix: state === "fixing" ? r.line.replace(/\.$/, "") : "Turn on TLS",
  };
}

function pairingOf(p: Pairing | null, host: string): PairingView {
  if (!p) return { stage: "idle", host };
  if (p.stage === "choosing") return { ...p, groups: p.groups.map((g) => ({ group: g.group, roles: g.roles })) };
  return p;
}

export function nodesView(w: World): NodesView {
  const host = w.nodes.find((n) => n.controller)?.name ?? "The Controller";
  const open = w.routes.filter((r) => r.dangerous).length;
  return {
    status: open === 0 ? w.summary.nodes : `${w.summary.nodes.replace(/\.$/, "")} · ${open} ${open === 1 ? "route" : "routes"} without TLS`,
    roster: w.nodes.map((n) => rowOf(n, w.grabs, w.health)),
    routes: w.routes.map(exposureOf),
    pairing: pairingOf(w.pairing, host),
  };
}
