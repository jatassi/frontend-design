# @jatassi/kit

Jackson's design system as a React 19 component library. It builds on [UI SDK](https://github.com/vercel-labs/ui) for behaviour and adds the look: near-black neutral surfaces, colour only for status, a WebGL colour field behind the page that artwork tints, frosted floats, and light for rare moments. The [taste profile](https://github.com/jatassi/frontend-design/blob/main/taste/profile.md) is the source of every rule it encodes.

## Install

```sh
bun add github:jatassi/frontend-design#kit-v0.2.0
bun add @fontsource-variable/geist @fontsource-variable/geist-mono
```

Put the release you want after `#kit-v`. Each release is a tag `kit-v<version>` on the `kit` branch. The package needs `react` and `react-dom` 19, a bundler that reads `exports` (Vite), and `"moduleResolution": "bundler"` in `tsconfig.json`. Its types also check under `exactOptionalPropertyTypes`.

The kit ships no font files and loads nothing from another origin. Self-host Geist and Geist Mono, for example with the Fontsource packages above. The kit's `--font` and `--mono` tokens name both `Geist` and `Geist Variable`, so either build works without a change.

## A minimal app

These four files are a complete screen: the field, a page panel, a tray of rows, a theme switch and a toast. [`docs/guide.md`](docs/guide.md) says what breaks when a step is missing.

```html
<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0b0b0b" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```tsx title="src/main.tsx"
import "@jatassi/kit/styles.css";
import "./app.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { applyTheme } from "./theme";

applyTheme("dark");

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element.");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

```ts title="src/theme.ts"
import { configureStage, type Theme } from "@jatassi/kit";

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  configureStage({ theme });
}
```

```tsx title="src/App.tsx"
import { useState, type ReactNode } from "react";
import { Button, Chip, Segmented, StageCanvas, StatusMark, toast, Toasts, Tray, TrayRow, type Theme } from "@jatassi/kit";
import { applyTheme } from "./theme";

export function App(): ReactNode {
  const [theme, setTheme] = useState<Theme>("dark");
  const pick = (next: Theme): void => {
    applyTheme(next);
    setTheme(next);
  };
  return (
    <>
      <StageCanvas />
      <div className="app">
        <main className="page" data-role="panel">
          <header className="page-head">
            <div>
              <h1>Downloads</h1>
              <p>2 running · 1 failed</p>
            </div>
            <Segmented
              size="sm"
              aria-label="Theme"
              value={theme}
              onValueChange={pick}
              options={[
                { value: "dark", label: "Dark" },
                { value: "light", label: "Light" },
              ]}
            />
          </header>
          <Tray title="Queue" count={3} actions={<Button size="sm" variant="ink" onClick={() => toast({ title: "Queue refreshed", description: "3 items · 1 failed", status: "ok" })}>Refresh</Button>}>
            <TrayRow>
              <StatusMark status="run" />
              <b className="row-title">Low Tide Country</b>
              <Chip>2160p</Chip>
            </TrayRow>
            <TrayRow>
              <StatusMark status="ok" />
              <b className="row-title">The Long Orbit</b>
              <Chip>1080p</Chip>
            </TrayRow>
            <TrayRow>
              <StatusMark status="bad" />
              <b className="row-title">North of Ember</b>
              <Chip status="bad">Import failed</Chip>
            </TrayRow>
          </Tray>
        </main>
      </div>
      <Toasts label="Notifications" dismissLabel="Dismiss" />
    </>
  );
}
```

```css title="src/app.css"
@import "@fontsource-variable/geist";
@import "@fontsource-variable/geist-mono";

@layer app {
  .app { position: relative; z-index: 1; min-height: 100dvh; padding: var(--panel-inset); }
  .page { display: grid; align-content: start; gap: var(--section-gap); max-width: var(--content-max); min-height: calc(100dvh - 2 * var(--panel-inset)); margin: 0 auto; padding: var(--page-pad-y) var(--page-pad-x); border-radius: var(--r-surface); }
  .page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--gap); }
  .page-head h1 { font-size: var(--fs-title); letter-spacing: var(--track-title); }
  .page-head p { color: var(--muted); font-size: var(--fs-label); }
  .row-title { flex: 1; min-width: 0; font-weight: var(--fw-strong); }
  @media (max-width: 720px) { .page { padding: 20px var(--m-gutter); } }
}
```

## Entry points

| Import | What it is for |
| --- | --- |
| `@jatassi/kit` | Primitives (buttons, fields, menus, dialogs, sheets, trays, toasts), the colour field, artwork, light, icons and motion helpers. |
| `@jatassi/kit/features` | Composites for SlipStream screens: journey and request rows, posters, the Work hero, seasons, the search plan, Nodes and the command palette. |
| `@jatassi/kit/styles.css` | Every style the kit needs, in CSS layers. Import it once, before your own CSS. |
| `@jatassi/kit/tailwind.css` | The kit's styles plus Tailwind 4's theme and utilities, with every token as a theme variable (`text-muted`, `bg-panel`, `rounded-card`), one layer order for both, no preflight and a `phone:` variant. Import it in place of `styles.css` in an app that uses Tailwind. [`docs/guide.md`](docs/guide.md#tailwind) lists the utilities. |
| `@jatassi/kit/tokens.css` | The design tokens alone, for a page that uses the kit's look without its components. `styles.css` already includes them. |
| `@jatassi/kit/stage` | Internals of the colour field. The sample's Kit screen uses them to show the field. An app does not need them. |

## Theming

- **Theme.** `dark` is the default and `light` is the tuned alternative. Set `data-theme` on `<html>` and call `configureStage({ theme })` together, every time the theme changes. The attribute switches the CSS tokens. The call switches the colour field and the colour of light.
- **Tokens.** Style your own elements with the custom properties in `tokens.css`: surfaces (`--panel`, `--band`, `--content`), text (`--text`, `--muted`, `--faint`), status (`--ok`, `--bad`, `--run`, `--info`), radii (`--r-*`), type (`--fs-*`, `--fw-*`), spacing and motion (`--t-*`, `--ease`). [`docs/guide.md`](docs/guide.md) lists them.
- **Reduced motion.** `<StageCanvas />` follows `prefers-reduced-motion` and writes `data-motion="reduce"` on `<html>`. CSS transitions and animations then run in 0 ms, size morphs jump and the new content fades in, and the field changes colour in 300 ms instead of 1100 ms.
- **Reduced transparency.** With `prefers-reduced-transparency`, frost turns solid and the page panel stops letting the field through.
- **Overrides.** `configureStage({ theme, overrides: { reduceMotion: true, reduceTransparency: true, device: "phone", forceMode: "css" } })` forces any of these, for a settings screen or a test.

## Docs for building screens

The package ships its docs in `docs/`. An agent working in another repo reads them from `node_modules/@jatassi/kit/docs/`.

- [`docs/guide.md`](docs/guide.md): setup and what breaks without each step, how the system works, and the rules a screen must follow.
- [`docs/components.md`](docs/components.md): every export, with its props and an example.
- [`docs/recipes.md`](docs/recipes.md): a page of trays, a job row, a poster grid and a float over the field.

[`apps/sample`](https://github.com/jatassi/frontend-design/tree/main/apps/sample) is the living reference. Its Kit screen shows every component, and its other screens are full SlipStream pages built from the kit.

## Develop and release

The library lives in `packages/kit/src`. It imports only React, UI SDK and Skullet, and a test checks that.

- `look.ts`: the themes and the colour of light.
- `css`: tokens, the reset and the materials. Each surface names a `data-role`, and the role sets its material.
- `primitives`, `motion` and `icons`: the components, the shared motion helpers and the icon set. `Skeleton` is [Skullet](https://skullet.lochie.me), themed from the tokens in `primitives/skeleton.css`.
- `stage`: the colour field, its CSS fallback, and the tone map that keeps text readable over it.
- `light`: precious and alive light. A source moves along its host's rim, and each receiver (`data-rx`) paints its own response in CSS.
- `palette`, `artwork` and `ambient`: colour sampling, poster painting, and which Work tints the field.
- `features`: the composites behind `@jatassi/kit/features`: journey, request, work, search-plan, nodes and command.

Frost is a `backdrop-filter` blur and saturation under the overlay tone at 70% opacity, with a hairline and a halo. At a lower opacity, bright or dark content behind a menu would fight its muted text, so the same filter also compresses what passes under it: in dark it dims highlights, and in light it lifts shadows. A quarter of the field shows through the page panel. Trays on the panel lift it with a white or black overlay instead of painting their own tone, so they carry the same tint and keep the surface steps. `src/stage/tone.ts` holds the numbers. A test checks that muted text keeps 4.5:1 against any content behind the frost and the tint, in both themes, and that the CSS matches the numbers.

Without WebGL2, or after a lost context, the field is painted and blurred on the CPU once per palette change, with no CSS filter left for the compositor to rerun each frame, and the tint works the same over it.

```sh
bun run typecheck
bun run test
bun run check:docs   # compiles every tsx and ts block in README.md and docs/
bun run build        # dist/ with JS, CSS and declaration files
```

To release, run the **Release kit** workflow on GitHub with a version such as `0.2.0`. It runs `scripts/release.mjs`, which builds, typechecks, tests and checks the docs, then commits the built package with this README, `LICENSE` and `docs/` to the `kit` branch and tags it `kit-v0.2.0`. Run `node scripts/release.mjs 0.2.0 --dry` to assemble the commit without pushing.

`check:docs` writes each code block to `.docs-check/` and type-checks it against the kit's source under the kit's `tsconfig.json`, which is `strict`. The blocks of one file go into one folder, each at its `title="..."` path, so they can import each other and the minimal app above is checked as one app. A block that is a fragment on purpose says so in its fence: ` ```tsx fragment`. The check also fails when an export of `@jatassi/kit` or `@jatassi/kit/features` has no entry in `docs/components.md`.

## License

MIT, copyright Jackson Atassi. See [`LICENSE`](LICENSE).
