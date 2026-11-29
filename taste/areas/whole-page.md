# Whole-page check

## In progress: `comparisons/11-whole-page.html`

Everything settled, put together on three realistic screens in his shell (global top bar, collapsible page sidebar, inset panel):
- **Overview:** stats band, deployments tray with row menus, activity tray.
- **Members:** a dense table with search, filter pills, a selected row, role dropdowns, two-factor status dots, row menus and pagination.
- **Settings** (narrow 880px column): form rows with the label on the left and the control on the right, inside trays (General with Save in the tray footer; Build and deploy with switches; Delete project with a red-tinted button that opens a plain-copy confirmation dialog with a solid red "Delete project").

Controls on the page: Screen (overview / members / settings), Theme (dark / light), Check (overall feel / icon weight). Interactions: sidebar collapse, menus that grow from their trigger, Save and Invite toasts, switches, the delete dialog. A "Hide" link shrinks the harness label.

**Overall feel** (the picker):
- *As settled*: the direct result.
- *Quieter*: smaller tonal steps, fainter hairlines, lower-contrast secondary text, titles at weight 500.
- *Richer*: bigger tonal steps, stronger hairlines, 22px titles, 56px rows, icon tiles in the sidebar, sparklines in the stats.

**Icon weight** (the picker in icon mode): outline strokes at 1.15 / 1.4 (default) / 1.7 / 2.0.

**Untested choices introduced here** (call out for reaction):
- the settings form layout (label left, control right, rows in trays)
- switches that use the ink colour when on
- destructive actions in red (a tinted trigger and a solid confirm), which follows "colour means status", danger being a status
- table header styling (12px faint labels, no fill)
- the selected-row checkbox in ink

## Jackson's reactions

*"As settled mostly looks good. I think I might want tighter corner radii actually. The cards (e.g., "Deployments" on Overview page) and tables (e.g., table on Members page) look odd. On the settings page, the full-width inputs look odd. Thin icons."*

- **Overall feel: as settled.** Neither quieter nor richer.
- **Icons: thin** (outline stroke about 1.15 at 16px). This lands in `iconography.md`.
- **Corners: "tighter."** The round scale (20px trays), chosen on isolated widgets, feels too soft at page scale. It needs re-testing on full screens.
- **Cards and tables "look odd."** My diagnosis: **too much nesting at page scale**. The page panel holds a tray, which has a 5px rim, which holds a card, so there are three nested surfaces around one list. The tray-holding-card worked for a single floating widget (his RAG and agent-plan bookmarks) but stacks up inside the inset panel. To test: tray + card / a single card with its header inside / a flush tray (header band on top, no side rim).
- **Full-width inputs "look odd."** Wide pill-shaped text fields look like capsules. His own shape rule predicts this: *pills are things you act on, rounded rectangles hold content*. A text field holds content, so it should be a rounded rectangle. Buttons, filter chips and segmented controls stay pills. To test: pill vs. rounded inputs.

### Reactions to the fixes

- **Corners: "10."** At page scale, surfaces use tight corners: about 10px for trays and cards, 10px for the page panel, 8px for menus, 12px for dialogs, 10px for toasts. This **revises** the "round, about 20px" chosen earlier on isolated widgets.
- **Lists: "flush tray."** A collection sits in one surface: a grey header band (title and count) on top, then the list body flush to the sides, separated by a hairline, with a footer band below if needed. No 5px rim around a nested card. This **revises** the tray-holding-a-card at page scale.
- **Fields: "rounded."** Text fields, selects and search are rounded rectangles (about 6px at the tight scale). Buttons, filter chips and toggles stay pills. This confirms the rule *pills act, rectangles hold*.

Added to the page as checks: **Corners** (round 20 / soft 14 / tight 10 / crisp 6), **Containers** (tray + card / single card / flush tray), **Inputs** (pill / rounded). All three can be mixed live.
