import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Artwork, Button, Checkbox, Facts, IconButton, Menu, MenuContent, MenuItem, MenuTrigger, PopoverClose, Tray } from "@jatassi/kit";
import {
  EpisodeStrip, Poster, SeasonSection, WorkHero, type CellStatus, type EpisodeRow, type PosterView, type SeasonMatrix, type SeasonView, type StripCell,
} from "@jatassi/kit/features";
import { heroView, posterView, seasonViews, type Monitoring } from "../../../map/work";
import { worldAt, type Work } from "../../../world";
import { markEdge } from "../../library";
import { seasonCopy, stripCopy } from "../../../map/copy";
import type { KitSection } from "../section";
import "./work.css";

function Block({ title, note, children }: { title: string; note: string; children: ReactNode }): ReactNode {
  return (
    <div className="fd-block">
      <h3>{title}</h3>
      <p>{note}</p>
      {children}
    </div>
  );
}

const states: readonly { status: CellStatus; word: string; progress?: number; monitored?: boolean }[] = [
  { status: "met", word: "Met" },
  { status: "downloading", word: "Downloading 62%", progress: 0.62 },
  { status: "importing", word: "Importing" },
  { status: "converting", word: "Converting 38%", progress: 0.38 },
  { status: "upgradable", word: "Upgrade available" },
  { status: "failed", word: "Failed" },
  { status: "missing", word: "Missing" },
  { status: "unreleased", word: "Unreleased" },
  { status: "met", word: "Not monitored", monitored: false },
];

const specimen: StripCell[] = states.map((s, i) => ({
  key: `s${i}`,
  code: `S01E${String(i + 1).padStart(2, "0")}`,
  title: s.word,
  status: s.status,
  word: s.word,
  monitored: s.monitored ?? true,
  ...(s.progress !== undefined ? { progress: s.progress } : {}),
}));

const longSeason: StripCell[] = Array.from({ length: 60 }, (_, i) => {
  const e = i + 1;
  const status: CellStatus = e <= 38 ? "met" : e === 39 ? "failed" : e <= 41 ? "downloading" : e <= 52 ? "missing" : "unreleased";
  const progress = e === 40 ? 0.8 : e === 41 ? 0.22 : undefined;
  const code = `S01E${String(e).padStart(2, "0")}`;
  const word = status === "downloading" ? `Downloading ${Math.round((progress ?? 0) * 100)}%` : status[0]?.toUpperCase() + status.slice(1);
  return { key: code, code, status, word, monitored: true, ...(progress !== undefined ? { progress } : {}) };
});

const byId = (w: { works: readonly Work[] }, id: string): Work => {
  const found = w.works.find((x) => x.id === id);
  if (!found) throw new Error(`The Kit expects ${id} in the world.`);
  return found;
};

function Strips(): ReactNode {
  const [t, setT] = useState(36);
  const lowTide = useMemo(() => seasonViews(byId(worldAt(t, []), "low-tide-country"), new Map()).find((s) => s.number === 2), [t]);
  return (
    <Tray
      title="Episode strip"
      count={`${states.length} states`}
      actions={
        <Button size="sm" variant="ghost" icon="play" onClick={() => setT((x) => (x >= 46 ? 34 : x + 2))}>
          {t >= 46 ? "Replay import" : "Import 2 episodes"}
        </Button>
      }
    >
      <div className="wks-pad">
        <div className="wks-spec">
          <span>States</span>
          <EpisodeStrip copy={stripCopy} groups={[specimen]} label="Every cell state" />
        </div>
        <ul className="wks-legend">
          {states.map((s, i) => (
            <li key={i}>
              <span className="wk-dot" data-status={s.status} data-off={s.monitored === false ? "" : undefined} />
              {s.word.replace(/ \d+%$/, "")}
            </li>
          ))}
        </ul>
        <div className="wks-spec">
          <span>Season pack</span>
          {lowTide ? <EpisodeStrip copy={stripCopy} groups={[lowTide.cells]} label={`Low Tide Country Season 2, ${lowTide.tally}`} /> : null}
        </div>
        <div className="wks-spec">
          <span>60 episodes</span>
          <EpisodeStrip copy={stripCopy} groups={[longSeason]} label="A long season, folded" />
        </div>
      </div>
    </Tray>
  );
}

function Seasons(): ReactNode {
  const world = useMemo(() => worldAt(42, []), []);
  const [monitoring, setMonitoring] = useState<Monitoring>(new Map());
  const lowTideWork = byId(world, "low-tide-country");
  const lowTide = seasonViews(lowTideWork, monitoring);
  const glass = seasonViews(byId(world, "glasswater"), new Map());
  return (
    <div className="wks-stack">
      {lowTide.map((s) => (
        <SeasonSection
          copy={seasonCopy}
          key={s.number}
          view={s}
          defaultOpen={s.number === 2}
          art={<Artwork id={lowTideWork.art} title={s.label} kind="poster" />}
          onMonitorChange={(on) => setMonitoring((m) => new Map(m).set(s.number, on))}
          actions={
            <Button size="sm" variant="ghost" icon="search">
              Search
            </Button>
          }
        />
      ))}
      {glass.map((s) => (
        <SeasonSection key="targets" view={{ ...s, cells: undefined, tally: undefined, count: undefined }} copy={seasonCopy} defaultOpen />
      ))}
    </div>
  );
}

interface TargetRow extends EpisodeRow {
  hd: string;
  uhd: string;
}

const targetWords: Readonly<Record<CellStatus, string>> = {
  met: "Met",
  failed: "Failed",
  missing: "Missing",
  downloading: "Downloading",
  importing: "Importing",
  converting: "Converting",
  upgradable: "Upgrade available",
  unreleased: "Unreleased",
};

const targets: SeasonMatrix<TargetRow> = {
  episode: "Episode",
  columns: [
    {
      id: "hd",
      header: "1080p",
      cell: (r) => r.hd,
      detail: (r) =>
        r.hd === "Met"
          ? {
              label: `Details of ${r.code} 1080p`,
              hover: true,
              content: (
                <div className="wks-detail">
                  <Facts items={[{ label: "File", value: `${r.code}.1080p.mkv` }, { label: "Size", value: "2.4 GB" }]} />
                  <PopoverClose render={<Button size="sm">Manual search</Button>} />
                </div>
              ),
            }
          : null,
    },
    { id: "uhd", header: "2160p", cell: (r) => r.uhd },
  ],
  span: (r) => (r.status === "unreleased" ? `Airs ${r.airs}. SlipStream searches once it airs.` : null),
};

function RowMenu({ row }: { row: EpisodeRow }): ReactNode {
  return (
    <Menu>
      <MenuTrigger render={<IconButton icon="more" size="sm" label={`Actions for ${row.code}`} />} />
      <MenuContent align="end">
        <MenuItem value="search" icon="search">
          Search
        </MenuItem>
        <MenuItem value="manual" icon="search-list">
          Manual search
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function MatrixSeason(): ReactNode {
  const world = useMemo(() => worldAt(42, []), []);
  const [monitored, setMonitored] = useState<boolean | "indeterminate">("indeterminate");
  const [s1] = seasonViews(byId(world, "winter-relay"), new Map());
  if (!s1) return null;
  const view: SeasonView<TargetRow> = {
    ...s1,
    rows: s1.rows.map((r, i) => ({ ...r, hd: r.word, uhd: targetWords[i % 3 === 0 && r.status === "met" ? "upgradable" : r.status] })),
  };
  return (
    <SeasonSection
      view={view}
      copy={seasonCopy}
      defaultOpen
      matrix={targets}
      rowActions={(r) => <RowMenu row={r} />}
      monitor={<Checkbox aria-label={`Monitor ${view.label}`} checked={monitored} onCheckedChange={(on) => setMonitored(on === true)} />}
    />
  );
}

const rowHeight = 44;
const longRows: EpisodeRow[] = Array.from({ length: 1200 }, (_, i) => {
  const code = `E${String(i + 1).padStart(4, "0")}`;
  return { key: code, code, title: `Episode ${i + 1}`, airs: "", status: i < 1100 ? "met" : "missing", word: i < 1100 ? "Met" : "Missing", monitored: true };
});

function VirtualSeason(): ReactNode {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [first, setFirst] = useState(0);
  useEffect(() => {
    if (!box || !body) return;
    const place = (): void => {
      const seen = box.getBoundingClientRect().top - body.getBoundingClientRect().top;
      setFirst(Math.max(0, Math.min(longRows.length - 20, Math.floor(seen / rowHeight) - 4)));
    };
    place();
    box.addEventListener("scroll", place, { passive: true });
    return () => box.removeEventListener("scroll", place);
  }, [box, body]);
  const shown = longRows.slice(first, first + 20);
  const view: SeasonView = {
    number: 1,
    label: "Season 1",
    count: "1,200 episodes",
    tally: "1,100 of 1,200 met",
    monitored: true,
    cells: longRows,
    rows: shown,
  };
  return (
    <div ref={setBox} className="wks-scroll">
      <SeasonSection
        view={view}
        copy={seasonCopy}
        defaultOpen
        virtual={{ height: longRows.length * rowHeight, count: longRows.length, first, ref: setBody }}
        rowProps={(_, i) => ({ style: { transform: `translateY(${(first + i) * rowHeight}px)` } })}
      />
    </div>
  );
}

const titleArt = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="88" viewBox="0 0 360 88"><text x="0" y="62" font-family="Georgia, serif" font-size="52" font-style="italic" fill="#c9a86a">North of Ember</text></svg>',
)}`;

const cast: readonly { id: string; t: number }[] = [
  { id: "fieldnotes", t: 42 },
  { id: "sodium-nights", t: 42 },
  { id: "paper-lanterns", t: 42 },
  { id: "low-tide-country", t: 0 },
  { id: "the-long-orbit", t: 0 },
  { id: "north-of-ember", t: 42 },
];

const undated: PosterView = {
  id: "undated",
  title: "Harbour Lights",
  year: null,
  art: null,
  tone: "missing",
  met: 0,
  progress: null,
  line: "Not out yet",
  label: "Harbour Lights, not out yet",
};

const storyEnd = 60;

function useStory(playing: boolean): number {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setOffset((o) => (o >= storyEnd ? 0 : o + 1)), 160);
    return () => window.clearInterval(id);
  }, [playing]);
  return offset;
}

function Posters(): ReactNode {
  const [playing, setPlaying] = useState(false);
  const offset = useStory(playing);
  return (
    <div className="wks-posters">
      <div className="wks-bar">
        <span>Complete, partly met, missing, a pack downloading, a pack importing, one failed episode, and a Work with no year yet.</span>
        <Button size="sm" variant="ghost" icon={playing ? "pause" : "play"} onClick={() => setPlaying((p) => !p)}>
          {playing ? `Story ${offset} s` : "Play the story"}
        </Button>
      </div>
      <div className="wks-row">
        {cast.map(({ id, t }) => {
          const work = byId(worldAt(t + offset, []), id);
          return <Poster key={id} view={posterView(work)} markEdge={markEdge(work.art)} href="#kit" />;
        })}
        <Poster view={undated} href="#kit" />
      </div>
    </div>
  );
}

function Heroes(): ReactNode {
  const world = useMemo(() => worldAt(12, []), []);
  return (
    <div className="wks-stack wks-heroes">
      {(["low-tide-country", "north-of-ember"] as const).map((id) => (
        <WorkHero
          key={id}
          view={heroView(byId(world, id))}
          titleImage={id === "north-of-ember" ? titleArt : undefined}
          actions={
            <>
              <Button variant="ink" icon="search">
                Search
              </Button>
              <Button>Manual search</Button>
            </>
          }
        />
      ))}
    </div>
  );
}

function WorkSpecimen(): ReactNode {
  return (
    <div className="fd">
      <Block title="Poster" note="Only the title below. A mark on the art for anything not complete, and nothing when the Work needs nothing. It reads out on hover or focus.">
        <Posters />
      </Block>
      <Block title="Episode strip" note="One cell per episode, coloured by status. Met is ink so a finished season stays calm. Hover any cell.">
        <Strips />
      </Block>
      <Block title="Season section" note="Poster, tally, Monitor switch and Search in the band. The strip stays when the episodes fold away. A movie's Targets have no strip or tally.">
        <Seasons />
      </Block>
      <Block title="Season matrix" note="One column per Target. A met cell opens its file's details on hover or press, each episode has its own menu, an episode yet to air says so across the row, and a mixed checkbox monitors a partly monitored season. Cards on a phone.">
        <MatrixSeason />
      </Block>
      <Block title="Long season" note="1,200 episodes. Only the rows in view render; the rest keep their place.">
        <VirtualSeason />
      </Block>
      <Block title="Work hero" note="A poster beside the title, or the title's own artwork in its place.">
        <Heroes />
      </Block>
    </div>
  );
}

export const section: KitSection = {
  id: "work",
  title: "Work",
  description: "The poster, the episode strip, seasons and the hero.",
  order: 40,
  Component: WorkSpecimen,
};
