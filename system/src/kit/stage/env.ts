import type { Device, Engine, Env, EnvOverrides, StageMode } from "./model";

export const phoneQuery = "(max-width: 720px)";
const motionQuery = "(prefers-reduced-motion: reduce)";
const transparencyQuery = "(prefers-reduced-transparency: reduce)";

export function engineFromUserAgent(ua: string): Engine {
  if (/\b(CriOS|FxiOS|EdgiOS)\//.test(ua) || /\b(iPhone|iPad|iPod)\b/.test(ua)) return "webkit";
  if (/(Chrome|Chromium|Edg|OPR)\//.test(ua)) return "blink";
  if (/\bFirefox\//.test(ua)) return "gecko";
  return "webkit";
}

interface Probed {
  engine: Engine;
  device: Device;
  reduceMotion: boolean;
  reduceTransparency: boolean;
}

let stageMode: StageMode = "css";
let overrides: EnvOverrides = {};
let current: Env | undefined;
const listeners = new Set<() => void>();

const media = (q: string): MediaQueryList => window.matchMedia(q);

function probe(): Probed {
  return {
    engine: engineFromUserAgent(navigator.userAgent),
    device: media(phoneQuery).matches ? "phone" : "desktop",
    reduceMotion: media(motionQuery).matches,
    reduceTransparency: media(transparencyQuery).matches,
  };
}

function compose(p: Probed): Env {
  return {
    mode: overrides.forceMode ?? stageMode,
    engine: overrides.engine ?? p.engine,
    device: overrides.device ?? p.device,
    reduceMotion: overrides.reduceMotion ?? p.reduceMotion,
    reduceTransparency: overrides.reduceTransparency ?? p.reduceTransparency,
  };
}

function same(a: Env, b: Env): boolean {
  return a.mode === b.mode && a.engine === b.engine && a.device === b.device && a.reduceMotion === b.reduceMotion && a.reduceTransparency === b.reduceTransparency;
}

function refresh(): void {
  const next = compose(probe());
  if (current && same(current, next)) return;
  current = next;
  for (const fn of listeners) fn();
}

let watching = false;
function watch(): void {
  if (watching) return;
  watching = true;
  for (const q of [phoneQuery, motionQuery, transparencyQuery]) media(q).addEventListener("change", refresh);
}

export function getEnv(): Env {
  if (!current) {
    watch();
    current = compose(probe());
  }
  return current;
}

export function subscribeEnv(fn: () => void): () => void {
  watch();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setEnvOverrides(next: EnvOverrides): void {
  overrides = next;
  refresh();
}

export function setStageMode(mode: StageMode): void {
  stageMode = mode;
  refresh();
}
