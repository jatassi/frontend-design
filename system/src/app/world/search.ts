import { episodeCode, type WorkDef } from "./catalog";
import { clock, plural } from "./format";
import {
  seconds,
  type CellRef,
  type LostStep,
  type Quality,
  type Release,
  type ReleaseId,
  type SearchId,
  type SearchIndexer,
  type SearchRun,
} from "./types";

interface Candidate {
  key: string;
  title: string;
  quality: Quality;
  group: string;
  size: number;
  seeders: number;
  indexer: string;
  age: string;
  freeleech: boolean;
  covers: readonly CellRef[];
  refusal?: string;
}

interface IndexerDef {
  name: string;
  reply: number;
  limited?: boolean;
}

const indexers: readonly IndexerDef[] = [
  { name: "Heron", reply: 0.9 },
  { name: "Kestrel", reply: 1.7 },
  { name: "Marlin", reply: 2.6 },
  { name: "Wren", reply: 3.8, limited: true },
];

export const grabbingFor = 0.8;

const tiers: Record<Quality, number> = {
  "HDTV-720p": 0,
  "WEBDL-720p": 1,
  "WEBDL-1080p": 2,
  "Bluray-1080p": 3,
  "WEBDL-2160p": 4,
  "Bluray-2160p": 5,
};

const gb = 1e9;
const dotted = (title: string): string => title.replace(/[^A-Za-z0-9]+/g, ".").replace(/\.$/, "");
const refKey = (r: CellRef): string => ("target" in r ? r.target : `${r.season}:${r.episode}`);

function seriesCandidates(work: WorkDef, season: number, episodes: number, wanted: readonly CellRef[]): Candidate[] {
  const name = dotted(work.title);
  const s = `S${String(season).padStart(2, "0")}`;
  const last = wanted[wanted.length - 1];
  const packed = wanted.length > 1 ? wanted.slice(0, -1) : [];
  const lastCode = last && !("target" in last) ? episodeCode(last.season, last.episode) : episodeCode(season, episodes);
  const single: readonly CellRef[] = last ? [last] : [];
  const packSize = episodes * 0.42 * gb;
  return [
    { key: "a", title: `${name}.${s}.1080p.WEB-DL.DDP5.1.H264-NTB`, quality: "WEBDL-1080p", group: "NTB", size: packSize, seeders: 12, indexer: "Heron", age: "3 days", freeleech: false, covers: packed },
    {
      key: "b", title: `${name}.${s}.2160p.WEB-DL.DV.HDR.H265-FLUX`, quality: "WEBDL-2160p", group: "FLUX", size: packSize * 3.1, seeders: 40, indexer: "Heron", age: "3 days", freeleech: false, covers: wanted,
      refusal: "Score -5 is below the minimum of 0 at HD.",
    },
    {
      key: "c", title: `${name}.Revisited.${s}E03.1080p.WEB-DL.H264-NTB`, quality: "WEBDL-1080p", group: "NTB", size: 0.44 * gb, seeders: 6, indexer: "Heron", age: "9 days", freeleech: false, covers: [],
      refusal: "This Release names another Work.",
    },
    { key: "d", title: `${name}.${s}.1080p.AMZN.WEB-DL.DDP5.1.H264-FLUX`, quality: "WEBDL-1080p", group: "FLUX", size: packSize * 1.08, seeders: 48, indexer: "Kestrel", age: "2 days", freeleech: true, covers: packed },
    { key: "e", title: `${name}.${lastCode}.1080p.WEB-DL.H264-NTB`, quality: "WEBDL-1080p", group: "NTB", size: 0.43 * gb, seeders: 9, indexer: "Kestrel", age: "5 h", freeleech: false, covers: single },
    { key: "f", title: `${name}.${s}.720p.HDTV.x264-KILLERS`, quality: "HDTV-720p", group: "KILLERS", size: episodes * 0.21 * gb, seeders: 30, indexer: "Kestrel", age: "6 days", freeleech: false, covers: packed },
  ];
}

function movieCandidates(work: WorkDef, wanted: readonly CellRef[]): Candidate[] {
  const name = `${dotted(work.title)}.${work.year}`;
  return [
    { key: "a", title: `${name}.1080p.WEB-DL.DDP5.1.H264-NTB`, quality: "WEBDL-1080p", group: "NTB", size: 5.4 * gb, seeders: 31, indexer: "Heron", age: "12 days", freeleech: false, covers: wanted },
    {
      key: "b", title: `${name}.2160p.WEB-DL.DV.HDR.H265-FLUX`, quality: "WEBDL-2160p", group: "FLUX", size: 17.2 * gb, seeders: 40, indexer: "Heron", age: "12 days", freeleech: false, covers: wanted,
      refusal: "Score -5 is below the minimum of 0 at HD.",
    },
    { key: "d", title: `${name}.1080p.BluRay.x264-SPARKS`, quality: "Bluray-1080p", group: "SPARKS", size: 9.8 * gb, seeders: 22, indexer: "Kestrel", age: "1 month", freeleech: true, covers: wanted },
    { key: "f", title: `${name}.720p.WEB-DL.H264-NTB`, quality: "WEBDL-720p", group: "NTB", size: 2.9 * gb, seeders: 60, indexer: "Kestrel", age: "12 days", freeleech: false, covers: wanted },
  ];
}

interface Ranked {
  candidate: Candidate;
  chosen: boolean;
  why?: string;
  lost?: { step: LostStep; own: string; ref: string; line: string };
}

function rank(found: readonly Candidate[], wanted: readonly CellRef[], series: boolean): Ranked[] {
  const open = new Set(wanted.map(refKey));
  const usable = found.filter((c) => c.refusal === undefined);
  const chosen: { candidate: Candidate; gain: number; why: string }[] = [];
  for (;;) {
    const gain = (c: Candidate): number => c.covers.filter((r) => open.has(refKey(r))).length;
    const best = usable
      .filter((c) => !chosen.some((x) => x.candidate === c) && gain(c) > 0)
      .sort((x, y) => gain(y) - gain(x) || tiers[y.quality] - tiers[x.quality] || y.seeders - x.seeders)[0];
    if (!best) break;
    const g = gain(best);
    const allOpen = g === open.size;
    let why: string;
    if (!series) {
      const rivals = usable.filter((c) => c !== best && gain(c) > 0);
      why = rivals.length > 0 ? `Chosen because ${best.quality} is the best tier here.` : "Chosen because it is the only Release that fits 1080p.";
    } else if (g > 1) {
      why = allOpen && chosen.length === 0 ? `Chosen because it has all ${g} missing episodes.` : `Chosen because it has ${g} of the missing episodes.`;
    } else {
      const ref = best.covers[0];
      const code = ref && !("target" in ref) ? episodeCode(ref.season, ref.episode) : "the last episode";
      const others = usable.filter((c) => c !== best && c.covers.some((r) => refKey(r) === (ref ? refKey(ref) : "")));
      why = others.length === 0 ? `Chosen because it is the only Release with ${code}.` : `Chosen because it fills ${code}.`;
    }
    chosen.push({ candidate: best, gain: g, why });
    for (const r of best.covers) open.delete(refKey(r));
  }
  return found.map((candidate) => {
    const pick = chosen.find((x) => x.candidate === candidate);
    if (pick) return { candidate, chosen: true, why: pick.why };
    if (candidate.refusal !== undefined) return { candidate, chosen: false };
    const rival = chosen
      .map((x) => ({ x, overlap: x.candidate.covers.filter((r) => candidate.covers.some((o) => refKey(o) === refKey(r))).length }))
      .sort((a, b) => b.overlap - a.overlap)[0]?.x.candidate;
    if (!rival) return { candidate, chosen: false };
    if (tiers[candidate.quality] < tiers[rival.quality])
      return { candidate, chosen: false, lost: lostLine("tier", candidate.quality, rival.quality) };
    if (candidate.covers.length < rival.covers.length)
      return { candidate, chosen: false, lost: lostLine("fewer_releases", String(candidate.covers.length), String(rival.covers.length)) };
    return { candidate, chosen: false, lost: lostLine("seeders", String(candidate.seeders), String(rival.seeders)) };
  });
}

const stepWords: Record<LostStep, string> = { tier: "tier", seeders: "seeders", fewer_releases: "fewer releases", score: "score" };
const lostLine = (step: LostStep, own: string, ref: string) => ({ step, own, ref, line: `Lost at ${stepWords[step]} · ${own} vs ${ref}` });

function planSentence(chosen: readonly Ranked[], wanted: readonly CellRef[], series: boolean): string {
  const m = wanted.length;
  if (m === 0) return series ? "Every episode here is met." : "This movie is met.";
  const filled = new Set(chosen.flatMap((r) => r.candidate.covers.map(refKey))).size;
  const g = chosen.length;
  if (g === 0) return "No Release fits a Target yet.";
  const grabs = `${g} ${g === 1 ? "Grab gets" : "Grabs get"} you`;
  return filled >= m ? `${grabs} everything.` : `${grabs} ${filled} of the ${plural(m, "file")} you're missing.`;
}

export interface SearchInput {
  id: SearchId;
  work: WorkDef;
  season: number | null;
  episodes: number;
  wanted: readonly CellRef[];
  at: number;
  grabbed: number | null;
}

export function searchAt(input: SearchInput, t: number): SearchRun {
  const u = t - input.at;
  const series = input.work.kind === "series";
  const candidates = series ? seriesCandidates(input.work, input.season ?? 1, input.episodes, input.wanted) : movieCandidates(input.work, input.wanted);
  const answered = indexers.filter((i) => i.reply <= u);
  const found = candidates.filter((c) => answered.some((i) => i.name === c.indexer));
  const ranked = rank(found, input.wanted, series).sort((a, b) => Number(b.chosen) - Number(a.chosen));
  const chosen = ranked.filter((r) => r.chosen);
  const releases: Release[] = ranked.map((r) => ({
    id: `${input.id}-${r.candidate.key}` as ReleaseId,
    title: r.candidate.title,
    quality: r.candidate.quality,
    group: r.candidate.group,
    size: r.candidate.size,
    seeders: r.candidate.seeders,
    indexer: r.candidate.indexer,
    age: r.candidate.age,
    freeleech: r.candidate.freeleech,
    covers: r.candidate.covers,
    chosen: r.chosen,
    ...(r.chosen ? { fills: "1080p" as const } : {}),
    ...(r.why !== undefined ? { why: r.why } : {}),
    ...(r.lost !== undefined ? { lost: r.lost } : {}),
    ...(r.candidate.refusal !== undefined ? { refusal: r.candidate.refusal } : {}),
  }));
  const states: SearchIndexer[] = indexers.map((i) => {
    if (i.reply > u) return { name: i.name, state: "searching", line: "Searching" };
    if (i.limited) return { name: i.name, state: "limit", line: `Limit reached until ${clock(input.at + 4200)}` };
    const n = candidates.filter((c) => c.indexer === i.name).length;
    return n === 0 ? { name: i.name, state: "none", line: "No Releases" } : { name: i.name, state: "found", line: `Found ${plural(n, "Release")}` };
  });
  const total = `Searching ${plural(indexers.length, "Indexer")}.`;
  const narration =
    answered.length === indexers.length
      ? `${indexers.length} Indexers responded.`
      : answered.length === 0
        ? total
        : `${total} ${answered.length} ${answered.length === 1 ? "has" : "have"} responded.`;
  const rest = releases.length - chosen.length;
  const status: SearchRun["status"] =
    input.grabbed !== null && t >= input.grabbed
      ? t - input.grabbed < grabbingFor
        ? "grabbing"
        : "grabbed"
      : answered.length === indexers.length
        ? "settled"
        : "streaming";
  return {
    id: input.id,
    work: input.work.id,
    season: input.season,
    label: series ? `Manual search · Season ${input.season ?? 1}` : "Manual search",
    at: seconds(input.at),
    indexers: states,
    narration,
    releases,
    plan: planSentence(chosen, input.wanted, series),
    fold: rest === 0 ? "" : `SlipStream wouldn't grab ${rest} more ${rest === 1 ? "Release" : "Releases"}.`,
    status,
    button: status === "grabbing" ? "Grabbing" : status === "grabbed" ? "Grabbed." : chosen.length === 0 ? "Grab" : `Grab ${chosen.length}`,
  };
}
