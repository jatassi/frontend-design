# System

A component library on [UI SDK](https://github.com/vercel-labs/ui) with a WebGL backdrop, liquid glass and signature light, shown in a sample app modelled on Slipstream's features. It follows `../taste/profile.md` for looks, motion, layout and copy.

Three variants answer two questions: how far artwork colour reaches, and how much of the interface is glass.

| Variant | Key | Colour reaches | Glass on |
|---|---|---|---|
| Room | 1 | the ground behind the page | menus, popovers, toasts |
| Window | 2 | the ground, seen through glass | floats and the page panel |
| Liquid | 3 | the whole stage | floats, panel, sidebar, capsules |

The two axes can also be mixed in the picker.

## Run

```
bun install
bun run dev          # http://localhost:4318
bun run test
bun run typecheck
```

Keys: `1` `2` `3` variant, `←` `→` step through the variants, `t` theme, `h` `l` `w` `n` `k` screen, space plays or pauses the story, `r` replays it, `⌘K` or `/` opens the command palette. The page state lives in the hash, for example `#liquid-dark-work`.

## Layout

- `src/kit` is the library. It imports UI SDK and never the app (a test checks this).
  - `css` tokens, reset and materials
  - `primitives` and `motion` the components and shared motion helpers
  - `stage` the backdrop, canvas glass, art planes and the tone map that keeps text readable
  - `stage/light` precious, alive and dangerous light
  - `palette`, `artwork`, `ambient` colour sampling, poster painting and which Work tints the field
  - `features` components for Slipstream features: journey, request, work, search-plan, nodes, command
- `src/app` is the sample: shells for desktop and phone, five screens, a mock world that is a pure function of time and actions, and the picker.

## Glass in each browser

Glass over the kit's own canvas (panel, sidebar) is drawn by the stage shader, so it refracts the same way in every browser with WebGL2, mobile Safari included. Glass over live page content (menus, bars, sheets) is frost: `backdrop-filter` blur with a tint and a hairline. Chromium adds an SVG displacement lens to small floats; Safari and Firefox drop a `backdrop-filter` that names an SVG filter, so the lens is chosen by engine in script. `../docs/research/liquid-glass.md` has the sources.

Without WebGL2, or after a lost context, the stage falls back to CSS gradients and canvas glass becomes frost. Reduced transparency turns every material solid. Reduced motion replaces morphs with crossfades.

## Screenshots and the single-file build

```
bun run build && node scripts/shoot.mjs --stage      # 60 shots into shots/, with stage checks
bun run build:single                                 # dist-single/index.html, runs from a file: URL
node scripts/artifact.mjs --out=page.html            # body-only page for a sandboxed host
```

`shoot.mjs` takes `--screens`, `--presets`, `--themes`, `--sizes`, `--t` (story time), `--css` (force the CSS stage), `--motion=reduce`, `--stage`, `--single` (check `dist-single` instead), `--dist` and `--out`. Headless Chromium draws the stage with SwiftShader. Safari and Firefox are not covered by it.
