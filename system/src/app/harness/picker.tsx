import type { ReactNode } from "react";
import { colourReaches, glassReaches, presetOf, themes, variants, type ColourReach, type GlassReach } from "../../kit";
import { screens, screenIds } from "../screens/meta";
import { replay, setSpeed, toggle, useClock, useStoryTime } from "./clock";
import { setHarness, useHarness } from "./store";
import "./picker.css";

const colourNames: Record<ColourReach, string> = { light: "Light", ground: "Ground", glass: "Glass", spill: "Spill" };
const glassNames: Record<GlassReach, string> = { floats: "Floats", chrome: "Chrome", all: "All" };

interface Option {
  id: string;
  label: string;
  hint?: string;
}

function Row({ label, options, value, onPick }: { label: string; options: readonly Option[]; value: string; onPick: (id: string) => void }): ReactNode {
  return (
    <div className="pk-row" role="group" aria-label={label}>
      <span className="pk-label">{label}</span>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="pk-opt"
          aria-pressed={o.id === value}
          title={o.hint}
          onClick={() => onPick(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const clockLabel = (t: number): string => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

function Story(): ReactNode {
  const clock = useClock();
  const t = useStoryTime(4);
  return (
    <div className="pk-row" role="group" aria-label="Story">
      <span className="pk-label">Story</span>
      <button type="button" className="pk-opt" onClick={toggle} title="Space">
        {clock.playing ? "Pause" : "Play"}
      </button>
      <span className="pk-time">{clockLabel(t)}</span>
      {([1, 4] as const).map((s) => (
        <button key={s} type="button" className="pk-opt" aria-pressed={clock.speed === s} onClick={() => setSpeed(s)}>
          {s}×
        </button>
      ))}
      <button type="button" className="pk-opt" onClick={replay} title="R">
        Replay
      </button>
    </div>
  );
}

export function Picker(): ReactNode {
  const s = useHarness();
  if (s.picker === "hidden") return null;
  const preset = presetOf(s.colour, s.glass);
  const look = preset ? preset.name : `${colourNames[s.colour]} × ${glassNames[s.glass]}`;

  if (s.picker === "collapsed")
    return (
      <div className="pk pk-min" data-harness="">
        <button type="button" className="pk-show" onClick={() => setHarness({ picker: "open" })}>
          <b>{look}</b>
          <span>{s.theme === "dark" ? "Dark" : "Light"}</span>
          <span className="pk-link">Show</span>
        </button>
      </div>
    );

  return (
    <div className="pk" data-harness="" role="region" aria-label="Harness">
      <div className="pk-head">
        <b>Harness</b>
        <button type="button" className="pk-link" onClick={() => setHarness({ picker: "collapsed" })}>
          Hide
        </button>
      </div>
      <Row
        label="Preset"
        value={preset?.id ?? ""}
        options={variants.map((v) => ({ id: v.id, label: v.name, hint: v.key }))}
        onPick={(id) => {
          const v = variants.find((x) => x.id === id);
          if (v) setHarness({ colour: v.colour, glass: v.glass });
        }}
      />
      <Row
        label="Colour"
        value={s.colour}
        options={colourReaches.map((c) => ({ id: c, label: colourNames[c] }))}
        onPick={(id) => setHarness({ colour: id as ColourReach })}
      />
      <Row
        label="Glass"
        value={s.glass}
        options={glassReaches.map((g) => ({ id: g, label: glassNames[g] }))}
        onPick={(id) => setHarness({ glass: id as GlassReach })}
      />
      <Row
        label="Theme"
        value={s.theme}
        options={themes.map((t) => ({ id: t, label: t === "dark" ? "Dark" : "Light", hint: "T" }))}
        onPick={(id) => setHarness({ theme: id === "light" ? "light" : "dark" })}
      />
      <Row
        label="Screen"
        value={s.screen}
        options={screenIds.map((id) => ({ id, label: screens[id].title, hint: screens[id].key.toUpperCase() }))}
        onPick={(id) => setHarness({ screen: screenIds.find((x) => x === id) ?? s.screen })}
      />
      <Story />
    </div>
  );
}
