import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { Light, lightTint, oklchCss, type ArtworkId, type LightKind, type Point } from "../../../../kit";
import { useAmbient, useAmbientPalette, type AmbientSource } from "../../../../kit/ambient";
import { Artwork } from "../../../../kit/artwork";
import { Button, IconButton, Segmented, Sheet, SheetClose, SheetContent, SheetTrigger, StandaloneCard } from "../../../../kit/primitives";
import { getStageConfig, subscribeStageConfig } from "../../../../kit/stage";
import { timing } from "../../../../kit/stage/light";
import { artEntries } from "../../../art";
import type { KitSection } from "../section";
import "./light.css";

type Surface = "card" | "frost";

const picks = ["cobalt-hours", "sodium-nights", "north-of-ember"] as const;
const rooms = [
  { value: "neutral", label: "Neutral" },
  ...picks.map((id) => ({ value: id, label: artEntries.find((e) => e.id === id)?.title ?? id })),
] as const;
type Room = (typeof rooms)[number]["value"];

const sourceOf = (room: Room): AmbientSource => (room === "neutral" ? { kind: "neutral" } : { kind: "artwork", id: room as string as ArtworkId });

function Frame({ surface, title, note, children }: { surface: Surface; title: string; note: string; children: ReactNode }): ReactNode {
  if (surface === "card")
    return (
      <StandaloneCard title={title} count={note}>
        {children}
      </StandaloneCard>
    );
  return (
    <section className="k-card kl-frost" data-role="card" data-material="frost">
      <header className="k-card-head">
        <b>{title}</b>
        <span className="kl-note">{note}</span>
      </header>
      <div className="k-card-inner">{children}</div>
    </section>
  );
}

function Precious({ surface }: { surface: Surface }): ReactNode {
  const [on, setOn] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const replay = (): void => {
    clearTimeout(timer.current);
    setOn(false);
    requestAnimationFrame(() => {
      setOn(true);
      timer.current = window.setTimeout(() => setOn(false), timing.precious + 250);
    });
  };
  const stop = (): void => {
    clearTimeout(timer.current);
    setOn(false);
  };
  return (
    <Light kind="precious" shape="rim" active={on} className="kl-host">
      <Frame surface={surface} title="Precious" note="Plays once">
        <div className="kl-body">
          <b>home-2 paired</b>
          <span>First pairing for this machine · Worker · 12 ms</span>
        </div>
        <div className="kl-actions">
          <Button size="sm" onClick={replay}>
            Replay
          </Button>
          <Button size="sm" variant="ghost" onClick={stop} disabled={!on}>
            Stop
          </Button>
        </div>
      </Frame>
    </Light>
  );
}

function Alive({ surface, shape }: { surface: Surface; shape: "rim" | "edge" }): ReactNode {
  const [on, setOn] = useState(false);
  const [ran, setRan] = useState(false);
  const toggle = (): void => {
    setOn(!on);
    setRan(true);
  };
  return (
    <Light kind="alive" shape={shape} edge="bottom" active={on} className="kl-host">
      <Frame surface={surface} title="Alive" note={shape === "edge" ? "Bottom edge" : "While it lasts"}>
        <div className="kl-body">
          <b>{on ? "Searching 4 Indexers" : ran ? "4 Indexers responded" : "Manual search"}</b>
          <span>{on ? "3 have responded." : ran ? "2 Grabs get you everything." : "Season 2 · 10 episodes"}</span>
        </div>
        <div className="kl-actions">
          <Button size="sm" variant={on ? "secondary" : "ink"} onClick={toggle}>
            {on ? "Stop" : "Start"}
          </Button>
        </div>
      </Frame>
    </Light>
  );
}

interface Route {
  row: RefObject<HTMLDivElement | null>;
  stops: RefObject<(HTMLElement | null)[]>;
  path: readonly Point[];
}

function useRoute(): Route {
  const row = useRef<HTMLDivElement>(null);
  const stops = useRef<(HTMLElement | null)[]>([]);
  const [path, setPath] = useState<readonly Point[]>([]);
  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = (): void => {
      const next = stops.current.flatMap((dot) => (dot ? [{ x: dot.offsetLeft + dot.offsetWidth / 2, y: dot.offsetTop + dot.offsetHeight / 2 }] : []));
      setPath((prev) => (prev.length === next.length && prev.every((p, i) => p.x === next[i]?.x && p.y === next[i]?.y) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { row, stops, path };
}

const route = ["seedbox:8080", "Relay", "Internet"] as const;

function Dangerous({ surface }: { surface: Surface }): ReactNode {
  const [exposed, setExposed] = useState(false);
  const { row, stops, path } = useRoute();
  return (
    <Frame surface={surface} title="Dangerous" note="Until fixed">
      <div className="kl-body">
        <b>{exposed ? "Web UI is exposed" : "Web UI is private"}</b>
        <span>{exposed ? "TLS off · reachable from the internet" : "TLS on"}</span>
      </div>
      <Light kind="dangerous" shape="beam" path={path} active={exposed && path.length > 1} className="kl-route-host">
        <div ref={row} className="kl-route">
          {route.map((name, i) => (
            <span key={name} className="kl-stop">
              <i
                ref={(el) => {
                  stops.current[i] = el;
                }}
              />
              {name}
            </span>
          ))}
        </div>
      </Light>
      <div className="kl-actions">
        <Button size="sm" variant={exposed ? "ink" : "secondary"} onClick={() => setExposed(!exposed)}>
          {exposed ? "Turn on TLS" : "Turn off TLS"}
        </Button>
      </div>
    </Frame>
  );
}

function Cards({ surface, alive }: { surface: Surface; alive: "rim" | "edge" }): ReactNode {
  return (
    <>
      <Precious surface={surface} />
      <Alive surface={surface} shape={alive} />
      <Dangerous surface={surface} />
    </>
  );
}

const useConfig = () => useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig);

const dangerGap = (h: number): number => {
  const d = Math.abs((((h - 25) % 360) + 360) % 360);
  return Math.min(d, 360 - d);
};

function Tints(): ReactNode {
  const palette = useAmbientPalette();
  const { colour, theme } = useConfig();
  const kinds: readonly LightKind[] = ["precious", "alive", "dangerous"];
  const note =
    colour === "ground"
      ? "Room keeps status hues. Set Colour to Glass or Spill to light with the artwork."
      : palette.colourless
        ? "A colourless room keeps status hues."
        : dangerGap(palette.key.h) <= 25
          ? `Key hue ${Math.round(palette.key.h)}° is within 25° of danger, so art light turns warm white.`
          : `Key hue ${Math.round(palette.key.h)}°.`;
  return (
    <div className="kl-tints">
      {kinds.map((k) => (
        <span key={k} className="kl-tint">
          {lightTint(k, colour, palette, theme).map((c, i) => (
            <i key={i} style={{ background: oklchCss(c) }} />
          ))}
          {k[0]?.toUpperCase()}
          {k.slice(1)}
        </span>
      ))}
      <span className="kl-tint-note">{note}</span>
    </div>
  );
}

function LightGallery(): ReactNode {
  const [room, setRoom] = useState<Room>("neutral");
  useAmbient(sourceOf(room));
  const art = (room === "neutral" ? picks[0] : room) as string as ArtworkId;
  return (
    <div className="kl">
      <div className="kl-bar">
        <Segmented options={rooms} value={room} onValueChange={setRoom} size="sm" aria-label="Artwork" />
        <Tints />
      </div>

      <div className="kl-block">
        <h3>On a card</h3>
        <p>Light hugs the rim: a crisp core, a soft inner light and a bloom that is never clipped by the card's corners.</p>
        <div className="kl-grid">
          <Cards surface="card" alive="rim" />
        </div>
      </div>

      <div className="kl-block">
        <h3>On frost</h3>
        <p>The same lights over artwork, through frost. Alive here runs along the bottom edge.</p>
        <div className="kl-plate">
          <Artwork id={art} title="" kind="backdrop" className="kl-plate-art" />
          <div className="kl-grid">
            <Cards surface="frost" alive="edge" />
          </div>
        </div>
      </div>

      <div className="kl-block">
        <h3>In a sheet</h3>
        <p>Host canvases live inside their host, so light works in the top layer and scrolls with it.</p>
        <Sheet>
          <SheetTrigger render={<Button icon="sidebar">Open sheet</Button>} />
          <SheetContent title="Signature light" description="Three kinds, inside a sheet" actions={<SheetClose render={<IconButton icon="close" label="Close" size="sm" />} />}>
            <div className="kl-stack">
              <Cards surface="card" alive="rim" />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}

export const section: KitSection = {
  id: "light",
  title: "Signature light",
  description: "Rare by design. Precious plays once, alive lasts as long as its state, dangerous stays until fixed.",
  order: 30,
  Component: LightGallery,
};
