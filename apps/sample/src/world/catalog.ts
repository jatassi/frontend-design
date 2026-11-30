import { artworkId, imageArtwork, type ArtworkId } from "@jatassi/kit";
import violetHourPoster from "../art/violet-hour.jpg";
import { date } from "./format";
import type { CellRef, CellState, Episode, Target, WorkId } from "./types";

interface SeasonDef {
  number: number;
  episodes: number;
  first: readonly [number, number, number];
  titles?: readonly string[];
  base?: (episode: number) => CellState;
  unmonitored?: (episode: number) => boolean;
}

interface Common {
  id: WorkId;
  title: string;
  year: number;
  facts: string;
  overview: string;
  art: ArtworkId | null;
}

export type WorkDef =
  | (Common & { kind: "movie"; cells: readonly { target: Target; state: CellState }[] })
  | (Common & { kind: "series"; status: "Continuing" | "Ended"; seasons: readonly SeasonDef[] });

export const gb = 1e9;
export const dotted = (title: string): string => title.replace(/[^A-Za-z0-9]+/g, ".").replace(/\.$/, "");
export const refKey = (r: CellRef): string => ("target" in r ? r.target : `${r.season}:${r.episode}`);

const kebab = (title: string): string => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const workId = (title: string): WorkId => kebab(title) as WorkId;

const pool = [
  "Cold Open", "The Long Way Round", "Signal Fires", "A Quiet Week", "Undercurrent", "The Ferryman", "Dry Season",
  "Lamplight", "The Second Winter", "Copper Wire", "Static", "Night Shift", "A Map of Rooms", "The Tally", "Thaw",
  "Crosswind", "The Last Bus", "Overland", "Paper Walls", "Sea Glass", "The Inventory", "Small Hours", "Bellwether",
  "Driftwood", "The Pass", "Common Ground", "Glass House", "Old Roads", "The Archive", "Ember", "Half Light",
  "The Bridge Keeper", "Low Ceiling", "Stillwater", "Afterimage", "The Survey", "Fault Line", "Long Division",
  "Harvest", "The Relay", "Northbound", "White Noise", "The Orchard", "Tinder", "Homecoming", "Quiet Hands",
];

function poolTitle(id: string, season: number, episode: number): string {
  let h = 0;
  for (const c of `${id}${season}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[(h + episode) % pool.length] ?? "Untitled";
}

function movie(
  title: string,
  year: number,
  facts: string,
  overview: string,
  state: CellState,
  extra?: { art?: false | ArtworkId; cells?: readonly { target: Target; state: CellState }[] },
): WorkDef {
  return {
    kind: "movie",
    id: workId(title),
    title,
    year,
    facts: `${year} · Movie · ${facts}`,
    overview,
    art: extra?.art === false ? null : (extra?.art ?? artworkId(kebab(title))),
    cells: extra?.cells ?? [{ target: "1080p", state }],
  };
}

function series(
  title: string,
  year: number,
  status: "Continuing" | "Ended",
  rating: string,
  overview: string,
  seasons: readonly SeasonDef[],
): WorkDef {
  const n = seasons.length;
  return {
    kind: "series",
    id: workId(title),
    title,
    year,
    status,
    facts: `${year} · Series · ${n} ${n === 1 ? "season" : "seasons"} · ${rating}`,
    overview,
    art: artworkId(kebab(title)),
    seasons,
  };
}

const all = (state: CellState) => (): CellState => state;
const upTo = (last: number, below: CellState, rest: CellState) => (e: number): CellState => (e <= last ? below : rest);

export const catalog: readonly WorkDef[] = [
  series("Low Tide Country", 2022, "Continuing", "TV-14 · Drama", "A tide-flat village keeps its secrets one season at a time.", [
    {
      number: 1,
      episodes: 8,
      first: [2022, 9, 18],
      titles: ["The Flats", "Mudlark", "Spring Tide", "A House on Stilts", "Neap", "Salt Marsh", "The Causeway", "Slack Water"],
      base: all("met"),
    },
    {
      number: 2,
      episodes: 10,
      first: [2025, 9, 7],
      titles: ["Return of the Light", "Ebb", "Oyster Beds", "Shingle", "Lugworm", "The Sea Wall", "Wrack Line", "Fog Signal", "Bar and Channel", "High Water"],
      base: all("missing"),
    },
    {
      number: 3,
      episodes: 6,
      first: [2027, 3, 14],
      titles: ["Estuary", "The Lifeboat", "Undertow", "Breakwater", "Moon Pull", "Low Tide Country"],
      base: all("unreleased"),
    },
  ]),
  series("The Long Orbit", 2024, "Ended", "TV-MA · Science fiction", "Six crew, one slow ellipse, and a radio that only receives.", [
    { number: 1, episodes: 6, first: [2024, 4, 2], base: all("missing") },
  ]),
  movie("Glasswater", 2023, "2h 4m · R · Thriller", "A lake town drains its reservoir and finds a car that was never reported.", "missing", {
    cells: [
      { target: "2160p", state: "met" },
      { target: "1080p", state: "missing" },
    ],
  }),
  series("North of Ember", 2021, "Ended", "TV-14 · Fantasy", "A cartographer follows a fire that moves against the wind.", [
    { number: 1, episodes: 10, first: [2021, 1, 10], base: (e) => (e === 5 ? "failed" : "met") },
    { number: 2, episodes: 8, first: [2022, 1, 9], base: all("met") },
  ]),
  movie("Paper Lanterns", 2025, "1h 38m · PG · Animation, Family", "Two sisters float a message across a flooded city.", "missing"),
  movie("Salt and Signal", 2024, "1h 47m · PG-13 · Drama", "A lighthouse keeper's last winter, told through the logbook.", "missing"),
  series("Harbour Weather", 2025, "Continuing", "TV-PG · Comedy", "The harbourmaster's office, one forecast at a time.", [
    { number: 1, episodes: 8, first: [2025, 6, 4], base: all("missing") },
  ]),
  movie("The Ninth Lamp", 2022, "2h 11m · PG-13 · Mystery", "A lamplighter counts eight lamps on a street that has nine.", "missing"),
  movie("Quiet Arithmetic", 2020, "1h 41m · PG · Documentary", "A year inside a village school with eleven pupils.", "met", { art: false }),
  series("Fieldnotes", 2019, "Ended", "TV-G · Documentary", "A naturalist revisits the same hedgerow every month for three years.", [
    { number: 1, episodes: 6, first: [2019, 3, 3], base: all("met"), unmonitored: () => true },
    { number: 2, episodes: 6, first: [2020, 3, 1], base: all("met") },
    { number: 3, episodes: 6, first: [2021, 3, 7], base: all("met") },
  ]),
  series("Sodium Nights", 2023, "Continuing", "TV-MA · Crime", "A night-shift detective works the streets under orange light.", [
    { number: 1, episodes: 8, first: [2023, 10, 5], base: upTo(3, "met", "missing") },
  ]),
  series("Cobalt Hours", 2021, "Ended", "TV-14 · Drama", "A glassworks family over two decades of furnace light.", [
    { number: 1, episodes: 8, first: [2021, 5, 16], base: all("met") },
    { number: 2, episodes: 8, first: [2022, 5, 15], base: upTo(7, "met", "upgradable") },
  ]),
  movie("The Drowned Choir", 2023, "1h 56m · R · Horror", "A church under a reservoir still rings on Sundays.", "missing"),
  movie("Little Apogee", 2024, "1h 29m · G · Animation", "A small satellite decides not to come down.", "met"),
  series("Winter Relay", 2024, "Continuing", "TV-14 · Thriller", "Radio operators on an ice station pass one message south.", [
    {
      number: 1,
      episodes: 12,
      first: [2026, 9, 21],
      base: (e) => (e <= 6 ? "met" : e <= 9 ? "missing" : "unreleased"),
      unmonitored: (e) => e === 7,
    },
  ]),
  movie("Orchard Line", 2021, "1h 50m · PG-13 · Romance", "Two pickers, one season, a row of trees between them.", "upgradable"),
  movie("Violet Hour", 2024, "1h 44m · PG-13 · Drama", "A night ferry crosses the bay while the sun refuses to set.", "met", { art: imageArtwork(violetHourPoster) }),
];

export const workDef = (id: WorkId): WorkDef | undefined => catalog.find((w) => w.id === id);

export function episodesOf(work: WorkDef & { kind: "series" }, season: SeasonDef): Omit<Episode, "state" | "progress">[] {
  const [y, m, d] = season.first;
  return Array.from({ length: season.episodes }, (_, i) => {
    const e = i + 1;
    return {
      code: episodeCode(season.number, e),
      season: season.number,
      number: e,
      title: season.titles?.[i] ?? poolTitle(work.id, season.number, e),
      airs: date(y, m, d + 7 * i),
      monitored: !(season.unmonitored?.(e) ?? false),
    };
  });
}

export const episodeCode = (season: number, episode: number): string =>
  `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`;
