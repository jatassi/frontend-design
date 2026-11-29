import type { ReactNode } from "react";
import { frosts, posterStatuses, themes, tints } from "../../kit";
import { screens, screenIds } from "../screens/meta";
import { replay, setSpeed, toggle, useClock, useStoryTime } from "./clock";
import { setHarness, useHarness } from "./store";
import "./picker.css";

const word = (s: string): string => `${s[0]?.toUpperCase() ?? ""}${s.slice(1)}`;

interface Option<T extends string> {
  id: T;
  label: string;
  hint?: string;
}

function Row<T extends string>({ label, options, value, onPick }: { label: string; options: readonly Option<T>[]; value: T | ""; onPick: (id: T) => void }): ReactNode {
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

  if (s.picker === "collapsed")
    return (
      <div className="pk pk-min" data-harness="">
        <button type="button" className="pk-show" onClick={() => setHarness({ picker: "open" })}>
          <b>{s.theme === "dark" ? "Dark" : "Light"}</b>
          <span>{screens[s.screen].title}</span>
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
        label="Theme"
        value={s.theme}
        options={themes.map((t) => ({ id: t, label: t === "dark" ? "Dark" : "Light", hint: "T" }))}
        onPick={(theme) => setHarness({ theme })}
      />
      <Row
        label="Screen"
        value={s.screen}
        options={screenIds.map((id) => ({ id, label: screens[id].title, hint: screens[id].key.toUpperCase() }))}
        onPick={(screen) => setHarness({ screen })}
      />
      <Row label="Tint" value={s.tint} options={tints.map((id) => ({ id, label: word(id) }))} onPick={(tint) => setHarness({ tint })} />
      <Row label="Frost" value={s.frost} options={frosts.map((id) => ({ id, label: word(id) }))} onPick={(frost) => setHarness({ frost })} />
      <Row label="Posters" value={s.poster} options={posterStatuses.map((id) => ({ id, label: word(id) }))} onPick={(poster) => setHarness({ poster })} />
      <Story />
    </div>
  );
}
