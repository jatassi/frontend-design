import { glassDials, type GlassReach, type Theme } from "../../variant";
import type { SurfaceRole } from "../model";
import { surfaceTones, type ToneName } from "../tone";

export interface Optics {
  tone: number;
  tint: number;
  bezel: number;
  refract: number;
  lod: number;
  heroLod: number;
  heroTint: number;
  disp: number;
  sat: number;
  rimClear: number;
  spec: number;
  edge: number;
  sheen: number;
  shadow: number;
}

export type GlassRole = Extract<SurfaceRole, "panel" | "sidebar" | "capsule">;

const isGlassRole = (role: SurfaceRole): role is GlassRole => role === "panel" || role === "sidebar" || role === "capsule";

const tones: Readonly<Record<GlassRole, ToneName>> = { panel: "panel", sidebar: "panel", capsule: "overlay" };

export function opticsFor(role: SurfaceRole, glass: GlassReach, theme: Theme): Optics | null {
  if (!isGlassRole(role)) return null;
  const dials = glassDials(glass);
  const panel = dials.panel;
  if (!panel) return null;
  const tone = surfaceTones[theme][tones[role]];
  const dark = theme === "dark";
  const spec = dials.specular * (dark ? 1 : 0.6);
  const sheen = dials.specularBezelOnly ? 0 : dials.specular * (dark ? 0.03 : 0.012);
  const base: Optics = {
    tone,
    tint: panel.tint,
    bezel: panel.bezel,
    refract: panel.refract,
    lod: panel.lod + 1,
    heroLod: panel.heroLod,
    heroTint: 0.2,
    disp: 0.06,
    sat: 1.25,
    rimClear: 0.5,
    spec,
    edge: 1.2,
    sheen,
    shadow: 0,
  };
  if (role === "panel") return base;
  if (role === "sidebar") return { ...base, bezel: 22, refract: 11, shadow: dark ? 0.22 : 0.07 };
  const capsule = dials.capsule;
  if (!capsule) return null;
  return {
    ...base,
    tint: dark ? 0.34 : 0.5,
    bezel: capsule.bezel,
    refract: capsule.refract,
    lod: 3.5,
    rimClear: 1,
    spec: spec * 0.8,
    edge: 0.35,
    sheen: 0,
    shadow: 0,
  };
}
