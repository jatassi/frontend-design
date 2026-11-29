import type { GlassReach } from "../variant";
import type { Env, Material, SurfaceRole, SurfaceSpec } from "./model";

type Row = Readonly<Record<GlassReach, Material>>;
const row = (floats: Material, chrome: Material, all: Material): Row => ({ floats, chrome, all });
const same = (m: Material): Row => row(m, m, m);

const table: Readonly<Record<SurfaceRole, Row>> = {
  topbar: same("none"),
  sidebar: row("none", "none", "canvas"),
  panel: row("solid", "canvas", "canvas"),
  tray: row("solid", "solid", "frost"),
  card: row("solid", "solid", "frost"),
  capsule: row("solid", "solid", "canvas"),
  float: row("frost", "frost-lens", "frost-lens"),
  toast: row("frost", "frost-lens", "frost-lens"),
  dialog: row("solid", "frost", "frost-lens"),
  tooltip: same("solid"),
  sheet: same("frost"),
  "m-topbar": same("frost"),
  "m-tabbar": same("frost"),
  art: same("canvas"),
  scrim: same("canvas"),
};

const phoneTable: Partial<Readonly<Record<SurfaceRole, Row>>> = {
  capsule: row("solid", "frost-lens", "frost-lens"),
};

export const drawnOnly = (role: SurfaceRole): boolean => role === "art" || role === "scrim";

function wantedMaterial(spec: SurfaceSpec, glass: GlassReach, env: Pick<Env, "device">): Material {
  if (spec.role === "panel" && spec.stage && glass === "all") return "none";
  const rows = env.device === "phone" ? (phoneTable[spec.role] ?? table[spec.role]) : table[spec.role];
  return rows[glass];
}

export function resolveMaterial(spec: SurfaceSpec, glass: GlassReach, env: Env): Material {
  const wanted = wantedMaterial(spec, glass, env);
  if (env.reduceTransparency) return drawnOnly(spec.role) || wanted === "none" ? "none" : "solid";
  if (wanted === "canvas") {
    if (env.mode !== "gl") return drawnOnly(spec.role) ? "none" : "frost";
    if (spec.motion === "scrolls" && !drawnOnly(spec.role)) return "frost";
  }
  if (wanted === "frost-lens" && env.engine !== "blink") return "frost";
  return wanted;
}
