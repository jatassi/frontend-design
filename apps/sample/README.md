# System

A component library on [UI SDK](https://github.com/vercel-labs/ui) with a WebGL colour field behind the page, frosted floats and signature light, shown in a sample app modelled on Slipstream's features. It follows `../../taste/profile.md` for looks, motion, layout and copy.

The colour of the Work in view drifts into the field behind the page. The page panel lets a trace of that field through, and floats (menus, popovers, selects, toasts, dialogs, sheets, the command palette and the phone bars) are frost over whatever passes under them. Everything else is solid.

A quarter of the field shows through the page panel. Floats are frost at 70% overlay, blur 12 and saturate 2. The spinner is the comet, progress is the bar with its shimmer, and a Library poster says what its Work needs with a mark on the art. The mark sits on the edge of the art clear of its title (`markEdge`), shows the percent while a download runs and the failure when one failed, and reads out in full on hover or focus.

The picker sets the theme, the screen and the story.

## Run

```
bun install
bun run dev          # http://localhost:4318
bun run test
bun run typecheck
```

Keys: `t` theme, `h` `l` `w` `n` `k` screen, space plays or pauses the story, `r` replays it, `⌘K` or `/` opens the command palette. The hash holds the theme and screen, for example `#dark-work`.

## Layout

- `../../packages/kit/src` is the library. It imports UI SDK and never the app (a test checks this).
  - `look.ts` themes and the colour of light
  - `css` tokens, reset and materials: each surface names a `data-role`, and the role sets its material
  - `primitives`, `motion` and `icons` the components, shared motion helpers and the icon set
  - `Skeleton` is [Skullet](https://skullet.lochie.me): it measures the real content into bones, themed from the kit's tokens in `primitives/skeleton.css`
  - `stage` the colour field and the tone map that keeps text readable over it, with a CSS fallback
  - `light` precious and alive light: a source moves along its host's rim, and each receiver (`data-rx`) paints its own response in CSS
  - `palette`, `artwork`, `ambient` colour sampling, poster painting and which Work tints the field
  - `features` components for Slipstream features: journey, request, work, search-plan, nodes, command
- `src` is the sample: shells for desktop and phone, five screens, a mock world that is a pure function of time and actions, and the picker.

## Frost and tint

Frost is `backdrop-filter` blur and saturation under the overlay tone at 70% opacity, with a hairline and a halo. A lower opacity would let bright or dark content behind a menu fight its muted text, so the same filter also compresses what passes under it: in dark it dims highlights, in light it lifts shadows. `../../packages/kit/src/stage/tone.ts` holds the numbers and a test checks muted text keeps 4.5:1 against any content behind the frost and the tint in both themes, and that the CSS matches them.

The tint makes the page panel partly transparent over the fixed field. Trays on the panel lift it with a white or black overlay rather than painting their own tone, so they carry the same tint and keep the surface steps.

Without WebGL2, or after a lost context, the field is painted on the CPU and blurred by CSS; the tint works the same over it. Reduced transparency turns frost solid and the tint off. Reduced motion replaces morphs with crossfades.

## Screenshots and the single-file build

```
bun run build && node scripts/shoot.mjs --stage      # 20 shots into shots/, with stage checks
bun run build:single                                 # dist-single/index.html, runs from a file: URL
node scripts/artifact.mjs --out=page.html            # body-only page for a sandboxed host
```

`shoot.mjs` writes files such as `home-dark-desktop.png`. It takes `--screens`, `--themes`, `--sizes`, `--t` (story time), `--css` (force the CSS stage), `--motion=reduce`, `--stage`, `--single` (check `dist-single` instead), `--dist` and `--out`. Headless Chromium draws the stage with SwiftShader. Safari and Firefox are not covered by it.
