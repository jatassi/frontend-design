import { useMemo, useState, type ReactNode } from "react";
import { Button, Tray } from "../../../../kit";
import { EpisodeStrip, Poster, SeasonSection, WorkHero, type CellStatus, type StripCell } from "../../../../kit/features/work";
import { heroView, posterView, seasonViews, type Monitoring } from "../../../map/work";
import { worldAt, type Work } from "../../../world";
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
          <EpisodeStrip groups={[specimen]} label="Every cell state" />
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
          {lowTide ? <EpisodeStrip groups={[lowTide.cells]} label={`Low Tide Country Season 2, ${lowTide.tally}`} /> : null}
        </div>
        <div className="wks-spec">
          <span>60 episodes</span>
          <EpisodeStrip groups={[longSeason]} label="A long season, folded" />
        </div>
        <div className="wks-spec">
          <span>Poster, 4px</span>
          <div className="wks-small">
            <EpisodeStrip size="sm" groups={[specimen.slice(0, 4), specimen.slice(4)]} label="Every cell state, small" />
          </div>
        </div>
      </div>
    </Tray>
  );
}

const posterIds = ["low-tide-country", "north-of-ember", "glasswater", "cobalt-hours", "quiet-arithmetic", "winter-relay"] as const;

function Posters(): ReactNode {
  const world = useMemo(() => worldAt(42, []), []);
  return (
    <div className="wks-posters">
      {posterIds.map((id) => (
        <Poster key={id} view={posterView(byId(world, id))} href="#kit" />
      ))}
    </div>
  );
}

function Seasons(): ReactNode {
  const world = useMemo(() => worldAt(42, []), []);
  const [monitoring, setMonitoring] = useState<Monitoring>(new Map());
  const lowTide = seasonViews(byId(world, "low-tide-country"), monitoring);
  const glass = seasonViews(byId(world, "glasswater"), new Map());
  return (
    <div className="wks-stack">
      {lowTide.map((s) => (
        <SeasonSection
          key={s.number}
          view={s}
          defaultOpen={s.number === 2}
          onMonitorChange={(on) => setMonitoring((m) => new Map(m).set(s.number, on))}
          actions={
            <Button size="sm" variant="ghost" icon="search">
              Search
            </Button>
          }
        />
      ))}
      {glass.map((s) => (
        <SeasonSection key="targets" view={s} defaultOpen />
      ))}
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
          layout="poster"
          plane={false}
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
      <Block title="Episode strip" note="One cell per episode, coloured by status. Met is ink so a finished season stays calm. Hover any cell.">
        <Strips />
      </Block>
      <Block title="Poster" note="The Library tile. Its 4px strip mirrors every season; it paints on idle, skeleton first.">
        <Posters />
      </Block>
      <Block title="Season section" note="Tally, Monitor switch and Search in the band. The strip stays when the episodes fold away.">
        <Seasons />
      </Block>
      <Block title="Work hero" note="Room's layout: a poster beside the title. Window and Liquid draw the artwork into the stage, so they live on the Work screen.">
        <Heroes />
      </Block>
    </div>
  );
}

export const section: KitSection = {
  id: "work",
  title: "Library and Work",
  description: "Posters, the hero, seasons and the episode strip.",
  order: 40,
  Component: WorkSpecimen,
};
