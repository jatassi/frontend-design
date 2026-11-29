import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { getEnv } from "../env";
import type { LightSpec } from "../model";
import { playCss } from "./css";
import { lightEngine, type Player } from "./engine";
import "./light.css";

interface Slot {
  set(spec: LightSpec, active: boolean): void;
  dispose(): void;
}

function createSlot(host: HTMLElement): Slot {
  const engine = lightEngine();
  let player: Player | null = null;
  let spec: LightSpec | null = null;
  let on = false;
  let seen = false;

  const start = (s: LightSpec): Player => {
    const reduced = getEnv().reduceMotion;
    return (engine.available() ? engine.play(host, s, reduced) : null) ?? playCss(host, s, reduced);
  };

  const offMode = engine.onMode(() => {
    if (!spec || !on || spec.kind === "precious") return;
    const want = engine.available() ? "gl" : "css";
    if (player?.playing() && player.mode === want) return;
    player?.stop();
    player = start(spec);
  });

  return {
    set(next, active) {
      const first = !seen;
      seen = true;
      if (spec && spec.kind !== next.kind) {
        player?.stop();
        player = null;
        on = false;
      }
      if (spec !== next && player?.playing()) player.update(next);
      spec = next;
      const rising = active && !on;
      const falling = !active && on;
      on = active;
      if (rising) {
        if (next.kind === "precious") {
          if (first) return;
          player?.stop();
          player = start(next);
        } else if (player?.playing()) player.toggle(true);
        else player = start(next);
      } else if (falling) player?.toggle(false);
    },
    dispose() {
      offMode();
      player?.stop();
      player = null;
    },
  };
}

const keyOf = (s: LightSpec): string =>
  s.kind === "dangerous" ? `beam:${s.path.map((p) => `${p.x},${p.y}`).join(" ")}` : s.kind === "alive" ? `alive:${s.shape}:${s.edge ?? ""}` : "precious";

export function useLight(ref: RefObject<HTMLElement | null>, spec: LightSpec, active: boolean): void {
  const slot = useRef<Slot | null>(null);
  const key = keyOf(spec);
  const stable = useMemo(() => spec, [key]);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const s = createSlot(host);
    slot.current = s;
    return () => {
      s.dispose();
      slot.current = null;
    };
  }, [ref]);
  useEffect(() => {
    slot.current?.set(stable, active);
  }, [stable, active]);
}

export type LightProps = LightSpec & { active: boolean; className?: string; children: ReactNode };

function specOf(p: LightProps): LightSpec {
  if (p.kind === "precious") return { kind: "precious", shape: "rim" };
  if (p.kind === "alive") return { kind: "alive", shape: p.shape, edge: p.edge };
  return { kind: "dangerous", shape: "beam", path: p.path };
}

export function Light(props: LightProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  useLight(ref, specOf(props), props.active);
  return (
    <div ref={ref} data-slot="light" data-light={props.kind} data-active={props.active || undefined} className={props.className}>
      {props.children}
    </div>
  );
}
