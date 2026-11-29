import type { ReactNode } from "react";
import { glassReaches, Icon, iconNames, resolveMaterial, useEnv, type GlassReach, type IconName, type Material, type SurfaceRole } from "../../../../kit";
import { useHarness } from "../../../harness/store";
import { useRole } from "../../../shell";
import type { KitSection } from "../section";

interface Tone {
  token: string;
  name: string;
  dark: number;
  light: number;
  use: string;
}

const surfaces: readonly Tone[] = [
  { token: "--well", name: "Well", dark: 0.13, light: 0.975, use: "Recessed fields" },
  { token: "--ground", name: "Ground", dark: 0.15, light: 0.955, use: "The room" },
  { token: "--panel", name: "Panel", dark: 0.182, light: 1, use: "The page" },
  { token: "--band", name: "Band", dark: 0.214, light: 0.968, use: "Tray headers" },
  { token: "--content", name: "Content", dark: 0.246, light: 1, use: "Rows and cards" },
  { token: "--overlay", name: "Overlay", dark: 0.278, light: 1, use: "Menus and dialogs" },
];

const inks: readonly Tone[] = [
  { token: "--text", name: "Text", dark: 0.95, light: 0.2, use: "Names, values, body" },
  { token: "--muted", name: "Muted", dark: 0.72, light: 0.45, use: "Secondary lines" },
  { token: "--faint", name: "Faint", dark: 0.55, light: 0.62, use: "Tertiary, never on the field" },
];

interface TypeRow {
  name: string;
  spec: string;
  className: string;
  sample: string;
}

const typeScale: readonly TypeRow[] = [
  { name: "Large title", spec: "28 / 600 · phone", className: "fd-t-large", sample: "Low Tide Country" },
  { name: "Page title", spec: "20 / 600", className: "fd-t-title", sample: "Low Tide Country" },
  { name: "Stat", spec: "20 / 600 · tabular", className: "fd-t-stat", sample: "1,284 · 3 imported" },
  { name: "Dialog title", spec: "15 / 600", className: "fd-t-dialog", sample: "Blocklist this Release?" },
  { name: "Body", spec: "13 / 400", className: "fd-t-body", sample: "Downloading 41% · 1.2 GB of 2.9 GB · 8.4 MB/s" },
  { name: "Emphasis", spec: "13 / 500", className: "fd-t-strong", sample: "The Long Orbit" },
  { name: "Label", spec: "12.5 / 400", className: "fd-t-label", sample: "Season 2 · 10 episodes" },
  { name: "Small", spec: "12 / 400", className: "fd-t-small", sample: "Imported in WEBDL-1080p · just now" },
  { name: "Chip", spec: "11 / 500", className: "fd-t-chip", sample: "7 of 10 met" },
  { name: "Mono", spec: "Geist Mono 12", className: "fd-t-mono", sample: "The.Long.Orbit.2024.1080p.WEB-DL" },
];

interface Status {
  id: "ok" | "bad" | "run" | "info";
  name: string;
  word: string;
  icon: IconName;
}

const statuses: readonly Status[] = [
  { id: "ok", name: "Success", word: "Imported", icon: "check" },
  { id: "bad", name: "Danger", word: "Failed at Import", icon: "close" },
  { id: "run", name: "Warning", word: "Waiting for seedbox", icon: "exclamation" },
  { id: "info", name: "Info", word: "Upgrade available", icon: "info-letter" },
];

const radii: readonly { name: string; token: string; px: string; pill?: boolean }[] = [
  { name: "Panel", token: "--r-surface", px: "10" },
  { name: "Card, toast", token: "--r-card", px: "10" },
  { name: "Menu", token: "--r-menu", px: "8" },
  { name: "Dialog", token: "--r-dialog", px: "12" },
  { name: "Field", token: "--r-field", px: "6" },
  { name: "Control", token: "--r-pill", px: "999", pill: true },
];

const roles: readonly SurfaceRole[] = [
  "topbar", "sidebar", "panel", "tray", "card", "capsule", "float", "toast",
  "dialog", "tooltip", "sheet", "m-topbar", "m-tabbar", "art", "scrim",
];

const glassNames: Record<GlassReach, string> = { floats: "Floats", chrome: "Chrome", all: "All" };

function Tray({ title, count, children }: { title: string; count?: string; children: ReactNode }): ReactNode {
  const [ref, attrs] = useRole<HTMLDivElement>({ role: "tray", motion: "scrolls" });
  return (
    <div ref={ref} className="fd-tray" {...attrs}>
      <div className="fd-tray-head">
        <b>{title}</b>
        {count ? <span className="fd-count">{count}</span> : null}
      </div>
      <div className="fd-tray-body">{children}</div>
    </div>
  );
}

const lightness = (l: number): string => (l === 1 ? "1" : String(l).replace(/^0/, ""));

function Ladder({ tones, swatch }: { tones: readonly Tone[]; swatch: "fill" | "ink" }): ReactNode {
  const { theme } = useHarness();
  return (
    <div className="fd-ladder">
      {tones.map((t) => (
        <figure key={t.token} className="fd-tone">
          {swatch === "fill" ? (
            <span className="fd-swatch" style={{ background: `var(${t.token})` }} />
          ) : (
            <span className="fd-ink" style={{ color: `var(${t.token})` }}>
              Aa
            </span>
          )}
          <figcaption>
            <b>{t.name}</b>
            <span>L {lightness(theme === "dark" ? t.dark : t.light)}</span>
            <span className="fd-use">{t.use}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function MaterialPane({ name, material, note }: { name: string; material: Material; note: string }): ReactNode {
  return (
    <figure className="fd-pane">
      <div className="fd-field" aria-hidden="true">
        <span className="fd-field-word">Aa</span>
        <div className="fd-glass" data-role="float" data-material={material}>
          <b>{name}</b>
          <span>{note}</span>
        </div>
      </div>
      <figcaption>data-material="{material}"</figcaption>
    </figure>
  );
}

function Materials(): ReactNode {
  const env = useEnv();
  const { glass } = useHarness();
  return (
    <>
      <div className="fd-panes">
        <MaterialPane name="Solid" material="solid" note="Overlay tone, hairline, halo." />
        <MaterialPane name="Frost" material="frost" note="Overlay tone over a blur." />
        <MaterialPane
          name="Canvas"
          material={env.mode === "gl" ? "canvas" : "frost"}
          note={env.mode === "gl" ? "Drawn by the GL stage." : "Frost until the GL stage runs."}
        />
      </div>
      <Tray title="Material by role" count={`Stage ${env.mode} · ${env.engine} · ${env.device}`}>
        <div className="fd-table" role="table" aria-label="Material by role and glass reach">
          <div className="fd-tr fd-th" role="row">
            <span role="columnheader">Role</span>
            {glassReaches.map((g) => (
              <span key={g} role="columnheader" data-current={g === glass || undefined}>
                {glassNames[g]}
              </span>
            ))}
          </div>
          {roles.map((role) => (
            <div key={role} className="fd-tr" role="row">
              <span role="rowheader">{role}</span>
              {glassReaches.map((g) => (
                <span key={g} role="cell" data-current={g === glass || undefined}>
                  {resolveMaterial({ role }, g, env)}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Tray>
    </>
  );
}

function Foundations(): ReactNode {
  return (
    <div className="fd">
      <div className="fd-block">
        <h3>Surfaces</h3>
        <p>Raised means lighter. One even step per level, no tint.</p>
        <Ladder tones={surfaces} swatch="fill" />
      </div>

      <div className="fd-block">
        <h3>Text and lines</h3>
        <p>Ink is the primary action. Hairlines for what meets the page, a halo only for what floats.</p>
        <div className="fd-row2">
          <Ladder tones={inks} swatch="ink" />
          <div className="fd-lines">
            <div className="fd-line-sample">
              <span className="fd-hair" />
              <span>Hairline · 7%</span>
            </div>
            <div className="fd-line-sample">
              <span className="fd-float" />
              <span>Float · 9% and halo</span>
            </div>
            <div className="fd-line-sample">
              <span className="fd-inkbtn">Grab 2</span>
              <span>Ink primary</span>
            </div>
          </div>
        </div>
      </div>

      <div className="fd-block">
        <h3>Type</h3>
        <p>Geist at the face's own spacing. Tabular figures everywhere.</p>
        <Tray title="Scale" count={`${typeScale.length} styles`}>
          {typeScale.map((t) => (
            <div key={t.name} className="fd-type">
              <span className="fd-type-name">
                <b>{t.name}</b>
                <span>{t.spec}</span>
              </span>
              <span className={`fd-type-sample ${t.className}`}>{t.sample}</span>
            </div>
          ))}
        </Tray>
      </div>

      <div className="fd-block">
        <h3>Status</h3>
        <p>Colour means status and nothing else.</p>
        <Tray title="Marks" count="4 hues">
          {statuses.map((s) => (
            <div key={s.id} className="fd-status" data-status={s.id}>
              <span className="fd-status-name">{s.name}</span>
              <span className="fd-dotword">
                <span className="fd-dot" />
                {s.word}
              </span>
              <span className="fd-chip">{s.word}</span>
              <span className="fd-mark">
                <Icon name={s.icon} size={12} />
              </span>
            </div>
          ))}
        </Tray>
      </div>

      <div className="fd-block">
        <h3>Icons</h3>
        <p>Thin outline on a 16px grid, 1.15 stroke, round caps. Icons say what a thing is.</p>
        <div className="fd-icons">
          {iconNames.map((name) => (
            <figure key={name} className="fd-icon">
              <Icon name={name} />
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="fd-block">
        <h3>Shape</h3>
        <p>Pills for what you act on, rounded rectangles for what holds content.</p>
        <div className="fd-radii">
          {radii.map((r) => (
            <figure key={r.token} className="fd-radius">
              <span className={r.pill ? "fd-shape fd-shape-pill" : "fd-shape"} style={{ borderRadius: `var(${r.token})` }} />
              <figcaption>
                <b>{r.name}</b>
                <span>{r.px}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="fd-block">
        <h3>Materials</h3>
        <p>Every surface names a role. The variant and the browser decide its material.</p>
        <Materials />
      </div>
    </div>
  );
}

export const section: KitSection = {
  id: "foundations",
  title: "Foundations",
  description: "Tokens, type, status, shape and materials.",
  order: 0,
  Component: Foundations,
};
