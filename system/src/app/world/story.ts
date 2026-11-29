import { workId } from "./catalog";
import type { GrabDef } from "./grabs";
import type { GrabId, HistoryKind, NodeId, NodeStanding, RequestId, RoleName, RouteId, WorkId } from "./types";

export const storyLength = 95;

export const home = "home" as NodeId;
export const seedbox = "seedbox" as NodeId;
export const nas = "nas" as NodeId;
export const den = "den" as NodeId;

const gb = 1e9;
const four = [0.9, 1.7, 2.6, 3.8] as const;

const lowTide = workId("Low Tide Country");
const longOrbit = workId("The Long Orbit");
const glasswater = workId("Glasswater");
const northOfEmber = workId("North of Ember");
const saltAndSignal = workId("Salt and Signal");

const episodes = (season: number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ season, episode: from + i }));

export const ids = {
  lowTide: "grab-low-tide-country-s2" as GrabId,
  longOrbit: "grab-the-long-orbit-s1" as GrabId,
  glasswater: "grab-glasswater-1080p" as GrabId,
  northOfEmber: "grab-north-of-ember-s01e05" as GrabId,
  saltAndSignal: "grab-salt-and-signal" as GrabId,
  harbourWeather: "request-harbour-weather" as RequestId,
  ninthLamp: "request-the-ninth-lamp" as RequestId,
  paperLanterns: "request-paper-lanterns" as RequestId,
  seedboxUi: "route-seedbox-web-ui" as RouteId,
  homeUi: "route-home-web-ui" as RouteId,
  nasMedia: "route-nas-media-server" as RouteId,
};

export const failedWindow = "2 Grabs failed for this file today.";
export const failedCause = "The file name has no episode number.";

export const storyGrabs: readonly GrabDef[] = [
  {
    id: "grab-little-apogee" as GrabId,
    work: workId("Little Apogee"),
    title: "Little Apogee",
    scope: null,
    series: false,
    release: "Little.Apogee.2024.1080p.BluRay.x264-SPARKS",
    quality: "Bluray-1080p",
    indexer: "Kestrel",
    origin: "search",
    size: 6.2 * gb,
    storage: nas,
    needs: { transfer: true, conversion: false },
    covers: [{ target: "1080p" }],
    phases: [{ at: -5400, kind: "imported", quality: "Bluray-1080p" }],
  },
  {
    id: "grab-winter-relay-s01e06" as GrabId,
    work: workId("Winter Relay"),
    title: "Winter Relay",
    scope: "S01E06",
    series: true,
    release: "Winter.Relay.S01E06.1080p.WEB-DL.DDP5.1.H264-NTB",
    quality: "WEBDL-1080p",
    indexer: "Heron",
    origin: "rss",
    size: 1.4 * gb,
    storage: nas,
    needs: { transfer: true, conversion: false },
    covers: [{ season: 1, episode: 6 }],
    phases: [{ at: -18000, kind: "imported", quality: "WEBDL-1080p" }],
  },
  {
    id: ids.northOfEmber,
    work: northOfEmber,
    title: "North of Ember",
    scope: "S01E05",
    series: true,
    release: "North.of.Ember.S01E05.1080p.WEB-DL.H264-NTB",
    quality: "WEBDL-1080p",
    indexer: "Heron",
    origin: "search",
    size: 1.3 * gb,
    storage: nas,
    needs: { transfer: true, conversion: false },
    covers: [{ season: 1, episode: 5 }],
    phases: [
      { at: -1400, kind: "searching", indexers: 4, replies: four },
      { at: -1390, kind: "downloading", node: seedbox, p0: 0, p1: 1 },
      { at: -1200, kind: "transferring", from: seedbox, to: nas, p0: 0, p1: 1 },
      { at: -1090, kind: "importing", done0: 0, of: 1 },
      { at: -1080, kind: "failed", stop: "Import", code: "import_failed", cause: failedCause, window: failedWindow },
    ],
  },
  {
    id: ids.longOrbit,
    work: longOrbit,
    title: "The Long Orbit",
    scope: "Season 1",
    series: true,
    release: "The.Long.Orbit.S01.1080p.WEB-DL.DDP5.1.H264-FLUX",
    quality: "WEBDL-1080p",
    indexer: "Kestrel",
    origin: "search",
    size: 7.8 * gb,
    storage: nas,
    needs: { transfer: true, conversion: false },
    covers: episodes(1, 1, 6),
    phases: [
      { at: -2550, kind: "searching", indexers: 4, replies: four },
      { at: -2540, kind: "downloading", node: seedbox, p0: 0, p1: 1 },
      { at: -400, kind: "transferring", from: seedbox, to: nas, p0: 0, p1: 1 },
      { at: -8, kind: "importing", done0: 1, of: 6 },
      { at: 12, kind: "imported", quality: "WEBDL-1080p" },
    ],
  },
  {
    id: ids.lowTide,
    work: lowTide,
    title: "Low Tide Country",
    scope: "Season 2",
    series: true,
    release: "Low.Tide.Country.S02.1080p.WEB-DL.DDP5.1.H264-NTB",
    quality: "WEBDL-1080p",
    indexer: "Heron",
    origin: "search",
    size: 4.1 * gb,
    storage: nas,
    needs: { transfer: true, conversion: false },
    covers: episodes(2, 1, 10),
    phases: [
      { at: -610, kind: "searching", indexers: 4, replies: four },
      { at: -600, kind: "downloading", node: seedbox, p0: 0, p1: 0.34 },
      { at: 0, kind: "downloading", node: seedbox, p0: 0.34, p1: 1 },
      { at: 24, kind: "transferring", from: seedbox, to: nas, p0: 0, p1: 1 },
      { at: 36, kind: "importing", done0: 0, of: 10 },
      { at: 46, kind: "imported", quality: "WEBDL-1080p" },
    ],
  },
  {
    id: ids.glasswater,
    work: glasswater,
    title: "Glasswater",
    scope: null,
    series: false,
    release: "Glasswater.2023.2160p.BluRay.REMUX.HEVC.DTS-HD.MA-FGT",
    quality: "Bluray-2160p",
    indexer: "Kestrel",
    origin: "search",
    size: 31 * gb,
    storage: nas,
    needs: { transfer: true, conversion: true },
    covers: [{ target: "1080p" }],
    phases: [
      { at: -3000, kind: "converting", node: home, p0: 0, p1: 0.61 },
      { at: 0, kind: "converting", node: home, p0: 0.61, p1: 0.89 },
      { at: 30, kind: "converting", node: home, p0: 0.89, p1: 0.89, paused: "Paused while Living room Plex transcodes on home." },
      { at: 38, kind: "converting", node: home, p0: 0.89, p1: 1 },
      { at: 50, kind: "imported", quality: "Bluray-1080p" },
    ],
  },
  {
    id: ids.saltAndSignal,
    work: saltAndSignal,
    title: "Salt and Signal",
    scope: null,
    series: false,
    release: "Salt.and.Signal.2024.1080p.WEB-DL.DDP5.1.H264-NTB",
    quality: "WEBDL-1080p",
    indexer: "Heron",
    origin: "rss",
    size: 2.6 * gb,
    storage: nas,
    needs: { transfer: true, conversion: false },
    covers: [{ target: "1080p" }],
    phases: [
      { at: 40, kind: "downloading", node: seedbox, p0: 0, p1: 1 },
      { at: 50, kind: "transferring", from: seedbox, to: nas, p0: 0, p1: 0.41 },
      { at: 55, kind: "waiting", stop: "Transfer", reason: "Connecting to seedbox.", progress: 0.41 },
      { at: 60, kind: "waiting", stop: "Transfer", reason: "Waiting for seedbox to come back.", progress: 0.41 },
      { at: 84, kind: "waiting", stop: "Transfer", reason: "Connecting to seedbox.", progress: 0.41 },
      { at: 86, kind: "transferring", from: seedbox, to: nas, p0: 0.41, p1: 1, resumed: true },
      { at: 92, kind: "importing", done0: 0, of: 1 },
      { at: 94, kind: "imported", quality: "WEBDL-1080p" },
    ],
  },
];

export const seedboxStory: readonly (readonly [at: number, standing: NodeStanding])[] = [
  [-Infinity, "online"],
  [55, "reconnecting"],
  [60, "offline"],
  [75, "lapsed"],
  [84, "reconnecting"],
  [86, "online"],
];
export const seedboxLastSeen = 55;

export interface NodeDef {
  id: NodeId;
  controller: boolean;
  link: string;
  roundTrip: readonly [number, number] | null;
  roles: readonly RoleName[];
}

export const nodeDefs: readonly NodeDef[] = [
  { id: home, controller: true, link: "Controller", roundTrip: null, roles: ["Metadata", "Downloading", "Converting", "Notifying", "Serving"] },
  { id: seedbox, controller: false, link: "seedbox dials home", roundTrip: [36, 42], roles: ["Searching", "Downloading", "Relaying", "Serving"] },
  { id: nas, controller: false, link: "home dials nas", roundTrip: [1, 3], roles: ["Storage", "Media Server link", "Subtitles"] },
];

export interface RequestDef {
  id: RequestId;
  work: WorkId;
  scope: string;
  requester: string;
  at: number;
  limit: string;
}

export const requestDefs: readonly RequestDef[] = [
  { id: ids.harbourWeather, work: workId("Harbour Weather"), scope: "Season 1 · 8 episodes", requester: "Tomas Brandt", at: -7300, limit: "3 of 5 this week" },
  { id: ids.ninthLamp, work: workId("The Ninth Lamp"), scope: "Movie", requester: "Ines Halloran", at: -2450, limit: "1 of 5 this week" },
  { id: ids.paperLanterns, work: workId("Paper Lanterns"), scope: "Movie", requester: "Mira Okon", at: 20, limit: "2 of 5 this week" },
];

export interface HistoryDef {
  at: number;
  kind: HistoryKind;
  work?: WorkId;
  text: string;
}

export const storyHistory: readonly HistoryDef[] = [
  { at: -100800, kind: "imported", work: workId("Fieldnotes"), text: "Imported Fieldnotes Season 3 in WEBDL-1080p" },
  { at: -90200, kind: "worksAdded", work: workId("Harbour Weather"), text: "Added Harbour Weather to Series" },
  { at: -18000, kind: "imported", work: workId("Winter Relay"), text: "Imported Winter Relay S01E06 in WEBDL-1080p" },
  { at: -8700, kind: "upgraded", work: workId("Cobalt Hours"), text: "Upgraded Cobalt Hours S02E07 to WEBDL-1080p" },
  { at: -5400, kind: "imported", work: workId("Little Apogee"), text: "Imported Little Apogee in Bluray-1080p" },
  { at: -3300, kind: "grabFailed", work: northOfEmber, text: "Grab failed for North of Ember S01E05 · The file name has no episode number." },
  { at: -2550, kind: "grabbed", work: longOrbit, text: "Grabbed The Long Orbit Season 1 from Kestrel" },
  { at: -1400, kind: "grabbed", work: northOfEmber, text: "Grabbed North of Ember S01E05 from Heron" },
  { at: -1080, kind: "grabFailed", work: northOfEmber, text: "Grab failed for North of Ember S01E05 · The file name has no episode number." },
  { at: -610, kind: "grabbed", work: lowTide, text: "Grabbed Low Tide Country Season 2 from Heron" },
  { at: 12, kind: "imported", work: longOrbit, text: "Imported The Long Orbit Season 1 in WEBDL-1080p" },
  { at: 40, kind: "grabbed", work: saltAndSignal, text: "Grabbed Salt and Signal from Heron by RSS" },
  { at: 46, kind: "imported", work: lowTide, text: "Imported Low Tide Country Season 2 in WEBDL-1080p" },
  { at: 50, kind: "imported", work: glasswater, text: "Imported Glasswater in Bluray-1080p, made from 2160p" },
  { at: 60, kind: "healthNew", text: "New Health item: seedbox is offline" },
  { at: 86, kind: "healthCleared", text: "Health item cleared: seedbox is offline" },
  { at: 94, kind: "imported", work: saltAndSignal, text: "Imported Salt and Signal in WEBDL-1080p" },
];
