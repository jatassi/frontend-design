import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  artworkId,
  Button,
  Chip,
  Light,
  lightColour,
  oklchCss,
  Segmented,
  Tray,
  TrayRow,
  useAmbient,
  useAmbientPalette,
  type AmbientSource,
} from "@jatassi/kit";
import { NodeRoster, PairingCard, type PairingView } from "@jatassi/kit/features";
import { getStageConfig, subscribeStageConfig } from "@jatassi/kit/stage";
import { artEntries } from "../../../art";
import { nodesView } from "../../../map/nodes";
import { pairingTimes, seconds, worldAt, type Action } from "../../../world";
import { pairingCopy, rosterCopy } from "../../../map/copy";
import type { KitSection } from "../section";
import "./light.css";

const picks = ["cobalt-hours", "sodium-nights", "north-of-ember"] as const;
const tones = [
  { value: "neutral", label: "Neutral" },
  ...picks.map((id) => ({ value: id, label: artEntries.find((e) => e.id === id)?.title ?? id })),
] as const;
type Tone = (typeof tones)[number]["value"];

const sourceOf = (tone: Tone): AmbientSource => (tone === "neutral" ? { kind: "neutral" } : { kind: "artwork", id: artworkId(tone) });
const useTheme = () => useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig).theme;

function Swatch(): ReactNode {
  const palette = useAmbientPalette();
  const theme = useTheme();
  const c = lightColour(palette, theme);
  return (
    <span className="kl-swatch">
      <i style={{ background: oklchCss(c.wash) }} />
      {palette.colourless ? "Neutral light" : "The Work's key colour, lifted to light"}
    </span>
  );
}

const pair: Action = { type: "startPairing", at: seconds(0) };
const stages = { idle: -1, waiting: 1, dialing: pairingTimes.dialing, paired: pairingTimes.paired } as const;
type Stage = keyof typeof stages;
const pairingAt = (stage: Stage): PairingView => nodesView(worldAt(stages[stage], [pair])).pairing;

function useFixtures() {
  const [f] = useState(() => ({ roster: nodesView(worldAt(12, [])).roster, views: { idle: pairingAt("idle"), waiting: pairingAt("waiting"), dialing: pairingAt("dialing"), paired: pairingAt("paired") } }));
  return f;
}

function PairingScene(): ReactNode {
  const { roster, views } = useFixtures();
  const [stage, setStage] = useState<Stage>("idle");
  useEffect(() => {
    if (stage !== "dialing") return;
    const id = requestAnimationFrame(() => setStage("paired"));
    return () => cancelAnimationFrame(id);
  }, [stage]);
  const waiting = stage === "waiting";
  return (
    <div className="kl-block">
      <div className="kl-head">
        <div>
          <h3>Pairing, among its neighbours</h3>
          <p>Alive while a code waits. Precious once when the Node pairs: the light runs the rim, gathers in a corner and leaves as a wave across the roster.</p>
        </div>
        <div className="kl-actions">
          <Button size="sm" variant={stage === "idle" || stage === "paired" ? "ink" : "secondary"} onClick={() => setStage(waiting ? "idle" : "waiting")}>
            {waiting ? "Stop" : "Start"}
          </Button>
          <Button size="sm" onClick={() => setStage("paired")} disabled={!waiting}>
            Pair
          </Button>
          <Button size="sm" variant="ghost" icon="retry" onClick={() => setStage("dialing")} disabled={stage !== "paired"}>
            Replay
          </Button>
        </div>
      </div>
      <div className="kl-scene">
        <NodeRoster copy={rosterCopy} nodes={roster} />
        <div className="kl-side">
          <PairingCard copy={pairingCopy} view={views[stage]} onStart={() => setStage("waiting")} />
          <Tray title="This Node" footer={<span className="kl-buttons"><Button size="sm">Rename</Button><Button size="sm">Logs</Button></span>}>
            <TrayRow className="kl-kv">
              <span>Name</span>
              <b>home</b>
            </TrayRow>
            <TrayRow className="kl-kv">
              <span>Address</span>
              <b className="kl-mono">10.0.4.12</b>
            </TrayRow>
          </Tray>
        </div>
      </div>
    </div>
  );
}

const results = [
  { title: "Saltmarsh.S02.1080p.WEB-DL.DDP5.1", facts: "NZBgeek · 14.2 GB · 3 days", quality: "WEBDL-1080p" },
  { title: "Saltmarsh.S02.2160p.WEB.H265", facts: "DrunkenSlug · 31.8 GB · 3 days", quality: "WEBDL-2160p" },
  { title: "Saltmarsh.S02E07-10.1080p.WEB", facts: "NZBgeek · 6.1 GB · 2 days", quality: "WEBDL-1080p" },
  { title: "Saltmarsh.S02.720p.HDTV.x264", facts: "Nyaa · 4.4 GB · 5 days", quality: "HDTV-720p" },
  { title: "Saltmarsh.S02.Complete.1080p.WEBRip", facts: "AltHub · 12.9 GB · 9 days", quality: "WEBRip-1080p" },
] as const;
const lands = [0.6, 1.2, 1.8, 2.5, 3.2];
const done = 3.9;
const episodes = [
  { code: "S02E07", title: "Spring Tide" },
  { code: "S02E08", title: "Neap" },
  { code: "S02E09", title: "Wrack Line" },
  { code: "S02E10", title: "The Long Ebb" },
] as const;

function useRun(): [number | null, () => void] {
  const [t0, setT0] = useState<number | null>(null);
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    if (t0 === null) return;
    const tick = (): void => setT((performance.now() - t0) / 1000);
    tick();
    const id = window.setInterval(tick, 50);
    return () => window.clearInterval(id);
  }, [t0]);
  return [t, () => setT0(performance.now())];
}

function SearchScene(): ReactNode {
  const [t, start] = useRun();
  const shown = t === null ? 0 : lands.filter((x) => t >= x).length;
  const searching = t !== null && t < done;
  const answered = t === null ? 0 : Math.min(4, Math.floor((t / done) * 4 + 0.2));
  const line = t === null ? "4 Indexers · nothing searched yet" : searching ? `Searching 4 Indexers · ${answered} ${answered === 1 ? "has" : "have"} answered` : `${results.length} Releases from 4 Indexers in ${done} s`;
  return (
    <div className="kl-block">
      <div className="kl-head">
        <div>
          <h3>Search, among the episodes it fills</h3>
          <p>Alive while Indexers answer. The light rides the panel's edge down to each Release as it lands, reaches the rows beside it, and fades as the last result arrives.</p>
        </div>
        <div className="kl-actions">
          <Button size="sm" variant="ink" icon="search" onClick={start} disabled={searching}>
            Start
          </Button>
        </div>
      </div>
      <div className="kl-scene kl-scene-search">
        <Tray title="Season 2" count="4 missing">
          {episodes.map((e) => (
            <TrayRow key={e.code}>
              <span className="kl-code">{e.code}</span>
              <span className="kl-grow">{e.title}</span>
              <Chip>Missing</Chip>
            </TrayRow>
          ))}
        </Tray>
        <Light kind="alive" active={searching} follow={shown > 0 ? `[data-kl-res="${shown - 1}"]` : "[data-kl-line]"} className="kl-host">
          <Tray title="Search Season 2" count={shown > 0 ? `${shown} found` : undefined}>
            <p className="kl-line" data-kl-line="">
              {line}
            </p>
            {results.slice(0, shown).map((r, i) => (
              <TrayRow key={r.title} className="kl-res" data-kl-res={String(i)}>
                <span className="kl-grow kl-res-main">
                  <b className="kl-mono">{r.title}</b>
                  <span>{r.facts}</span>
                </span>
                <Chip>{r.quality}</Chip>
              </TrayRow>
            ))}
          </Tray>
        </Light>
      </div>
    </div>
  );
}

function LightGallery(): ReactNode {
  const [tone, setTone] = useState<Tone>("neutral");
  useAmbient(sourceOf(tone));
  return (
    <div className="kl">
      <div className="kl-bar">
        <Segmented options={tones} value={tone} onValueChange={setTone} size="sm" aria-label="Light colour" />
        <Swatch />
      </div>
      <PairingScene />
      <SearchScene />
    </div>
  );
}

export const section: KitSection = {
  id: "light",
  title: "Signature light",
  description: "Two kinds, both rare. Precious plays once when something consequential completes. Alive lasts while the system works for you. Light falls on the surfaces around its source.",
  order: 35,
  Component: LightGallery,
};
