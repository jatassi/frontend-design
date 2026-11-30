# Sample app

The living reference for [`@jatassi/kit`](../../packages/kit/README.md). It has a desktop and a phone shell and six screens modelled on SlipStream's features: Home, Library, Work, Nodes, History, and Kit, which shows every component. History is styled only with Tailwind utilities through `@jatassi/kit/tailwind.css`, which the app imports in place of `styles.css`. It follows `../../taste/profile.md` for looks, motion, layout and copy. The kit's README and `docs/` describe the library itself.

The colour of the Work in view drifts into the field behind the page. The picker sets the theme, the screen and the story.

## Run

```
bun install
bun run dev          # http://localhost:4318
bun run test
bun run typecheck
```

Keys: `t` theme, `h` `l` `w` `n` `k` screen, space plays or pauses the story, `r` replays it, `⌘K` or `/` opens the command palette. The hash holds the theme and screen, for example `#dark-work`.

## Layout

- `src/shell`: the desktop and phone shells and the `Page` header.
- `src/screens`: the five screens. `screens/kit` holds the Kit screen's sections.
- `src/world`: a mock world that is a pure function of time and actions.
- `src/map`: functions that turn the world into the views the kit's features take.
- `src/art`: the artwork recipes, registered at start.
- `src/command`: the command palette's groups.
- `src/harness`: the picker, keys, the clock and the hash.

The sample imports the kit only through its package entries, and a test checks that.

## Screenshots and the single-file build

```
bun run build && node scripts/shoot.mjs --stage      # 20 shots into shots/, with stage checks
bun run build:single                                 # dist-single/index.html, runs from a file: URL
node scripts/artifact.mjs --out=page.html            # body-only page for a sandboxed host
```

`shoot.mjs` writes files such as `home-dark-desktop.png`. It takes `--screens`, `--themes`, `--sizes`, `--t` (story time), `--css` (force the CSS stage), `--motion=reduce`, `--stage`, `--single` (check `dist-single` instead), `--dist` and `--out`. Headless Chromium draws the stage with SwiftShader. Safari and Firefox are not covered by it.

`node scripts/check.mjs` drives the built sample in Chromium and checks what the kit's unit tests can't see: layout, the top layer and touch. `--only=<words>` runs the checks whose names contain them.
