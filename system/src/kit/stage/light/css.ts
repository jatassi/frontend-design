import { oklchCss } from "../../palette/palette";
import type { LightSpec } from "../model";
import type { Player } from "./engine";
import { radiusOf, tintOf } from "./engine";
import { timing } from "./timeline";

const svgNs = "http://www.w3.org/2000/svg";
const pad = 32;

const div = (className: string, parent: HTMLElement): HTMLDivElement => {
  const el = document.createElement("div");
  el.className = className;
  parent.append(el);
  return el;
};

function paint(root: HTMLElement, spec: LightSpec): void {
  const hues = tintOf(spec.kind);
  hues.slice(0, 3).forEach((c, i) => root.style.setProperty(`--light-${i + 1}`, oklchCss(c)));
  const first = hues[0];
  if (first) root.style.setProperty("--light-hot", oklchCss({ l: 0.97, c: 0.02, h: first.h }));
}

function beam(root: HTMLElement, spec: Extract<LightSpec, { kind: "dangerous" }>, reduced: boolean): void {
  const xs = spec.path.map((p) => p.x);
  const ys = spec.path.map((p) => p.y);
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  const w = Math.max(...xs) + pad - x;
  const h = Math.max(...ys) + pad - y;
  root.replaceChildren();
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("class", "k-light-beam");
  svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  Object.assign(svg.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  const points = spec.path.map((p) => `${p.x},${p.y}`).join(" ");
  for (const part of reduced ? ["base"] : ["base", "pulse"]) {
    const line = document.createElementNS(svgNs, "polyline");
    line.setAttribute("points", points);
    line.setAttribute("pathLength", "100");
    line.setAttribute("class", `k-light-beam-${part}`);
    svg.append(line);
  }
  root.append(svg);
}

export function playCss(host: HTMLElement, spec: LightSpec, reduced: boolean): Player {
  let live = true;
  const root = div("k-light-css", host);
  root.setAttribute("aria-hidden", "true");
  root.dataset.kind = spec.kind;
  root.dataset.shape = spec.shape;
  if (spec.kind === "alive" && spec.shape === "edge") root.dataset.edge = spec.edge ?? "top";
  if (reduced) root.dataset.reduced = "";
  root.style.borderRadius = `${radiusOf(host, host.offsetWidth, host.offsetHeight)}px`;
  paint(root, spec);
  const finish = (): void => {
    live = false;
    root.remove();
  };
  let fading: Animation | null = null;
  const fade = (to: number, ms: number): Animation => {
    const from = Number(getComputedStyle(root).opacity);
    fading?.cancel();
    fading = root.animate([{ opacity: from }, { opacity: to }], { duration: ms * Math.abs(to - from), easing: "ease", fill: "forwards" });
    return fading;
  };

  if (spec.kind === "precious") {
    const runs: Animation[] = [];
    if (reduced) {
      div("k-light-ring", root);
      const hold = timing.reducedHold / (timing.reduced * 2 + timing.reducedHold);
      const third = timing.reduced / (timing.reduced * 2 + timing.reducedHold);
      runs.push(root.animate([{ opacity: 0 }, { opacity: 1, offset: third }, { opacity: 1, offset: third + hold }, { opacity: 0 }], { duration: timing.reduced * 2 + timing.reducedHold, easing: "ease" }));
    } else {
      for (const glow of [false, true]) {
        const ring = div(glow ? "k-light-ring k-light-sweep is-glow" : "k-light-ring k-light-sweep", root);
        runs.push(
          ring.animate([{ "--a": "0deg", opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.75 }, { "--a": "360deg", opacity: 0 }], {
            duration: timing.arc,
            delay: timing.breathe,
            easing: "cubic-bezier(.4,0,.2,1)",
            fill: "both",
          }),
        );
      }
      const wash = div("k-light-wash", root);
      const band = div("k-light-wash-band", wash);
      runs.push(
        band.animate([{ transform: "translateX(-110%)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { transform: "translateX(200%)", opacity: 0 }], {
          duration: timing.wash,
          delay: timing.breathe,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "both",
        }),
      );
    }
    void Promise.all(runs.map((a) => a.finished)).then(finish, () => undefined);
    return {
      mode: "css",
      toggle(on) {
        if (on || !live) return;
        for (const a of runs) a.updatePlaybackRate(-1 / timing.reverse);
      },
      update: () => undefined,
      stop() {
        for (const a of runs) a.cancel();
        finish();
      },
      playing: () => live,
    };
  }

  if (spec.kind === "dangerous") beam(root, spec, reduced);
  else if (spec.shape === "edge") div("k-light-edge", root);
  else {
    div("k-light-ring", root);
    div("k-light-ring is-glow", root);
  }
  root.style.opacity = "0";
  fade(1, spec.kind === "alive" && !reduced ? timing.aliveIn : timing.reduced);
  return {
    mode: "css",
    toggle(on) {
      if (!live) return;
      const out = spec.kind === "alive" ? (reduced ? timing.reduced * timing.reverse : timing.aliveOut) : timing.draw * timing.reverse;
      const anim = fade(on ? 1 : 0, on ? (spec.kind === "alive" && !reduced ? timing.aliveIn : timing.reduced) : out);
      if (!on) void anim.finished.then(() => live && fading === anim && finish(), () => undefined);
    },
    update(next) {
      if (next.kind === "dangerous") beam(root, next, reduced);
    },
    stop: finish,
    playing: () => live,
  };
}
