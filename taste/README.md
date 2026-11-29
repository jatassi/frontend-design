# Taste discovery: index

The goal is to put Jackson's interface taste into words so that an agent can build a design system on top of [UI SDK](https://github.com/vercel-labs/ui). The sources are listed in `docs/examples/design-bookmark-sources.md`.

## The deliverables (read these first)

- **`profile.md`.** The taste profile, organised by area. Each principle has a plain statement, why it fits Jackson, and the design term. It also covers the split between everyday feel and signature moments, core vs. dials, where context changes the answer, "What I'm not", component recipes and calibration values.
- **`reference.html`.** The visual reference: foundations, about 20 UI SDK components, signature light, dials, and a realistic app screen. Dark by default, with a light toggle. Everything is interactive.
- **`examples.md`.** The annotated collection: what each bookmark contributed and what it didn't.

Serve with the `taste` config in `.claude/launch.json` (`python -m http.server 4317 --directory taste`), then open `http://localhost:4317/reference.html`.

## Supporting material

- `areas/`: one file per area, holding the full record (Jackson's words, which comparison decided what, revisions). `collection.md` is the first read. The others are `color`, `depth` (surfaces plus light mode), `shape`, `typography`, `iconography`, `motion`, `layout`, `copy` and `whole-page`.
- `comparisons/`: the 12 comparison pages, 00–11, in session order.
- `sources/` (gitignored): downloaded media, contact sheets, clips and `code-craft-notes.md`.

## Status

**Done.** On 2026-11-28, after seeing `reference.html`, Jackson said *"Yes, it's me."* Every area is settled and the whole-page check is done.

**Still marked *proposed* in `profile.md`.** He never confirmed these individually. They're consistent with his choices, but treat them as defaults he may overturn:
- the brand hue dial
- stagger scaling with rarity
- dialogs grow, sheets rise
- current step vs. step trail by context
- red for destructive actions
- compact as a density dial

**Not explored (listed in `profile.md` › Gaps):** tooltip timing details, specialised components (calendar, slider, tree…), mobile and touch specifics, reduced-motion specifics, charts.
