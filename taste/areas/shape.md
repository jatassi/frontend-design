# Shape (corners, borders, outlines)

## Landed (from earlier sessions)

- **A tray holding a card, with nested radii.** This is from claim 5 ("yes, definitely this") and the RAG reference: a 28px tray holds a 16px card, and the inner radius equals the outer radius minus the padding, so the curves stay parallel. (Term: concentric radii.)
- **Edges:** hairlines only where a surface meets the page or floats, never hard borders (see `depth.md`).

## In progress: `comparisons/07-shape-type.html` (Q1–Q2)

The scene is the settled dark deployments page. Nested radii always stay concentric.
1. **Overall roundness:** sharp (tray 8 / control 5) / soft (14 / 7) / round (20 / 9) / very round (28 / pill controls).
2. **Control shape on round cards:** squared (5) / matched (9) / pill.

## Jackson's reactions

- **Q1, overall roundness: "soft or round"** (tray about 14–20px, cards inside are concentric). Not sharp, not very round. Follow-up Q7 settles it on his full combination.
- **Q7 (follow-up, with pills and Geist): "round."** Surfaces use the round scale: tray about 20px, nested card about 15px (concentric with 5px padding), menus about 12px, rows and small tiles about 8px. Controls are pills.
- **Revised in the whole-page check (`11-whole-page.html`): "10."** At page scale the round scale looked too soft. Final scale: page panel about 10px, trays and cards about 10px, menus about 8px, dialogs about 12px, toasts about 10px, text fields about 6px. The concentric rule still holds wherever one surface sits inside another. **Principle:** corners are restrained. Softness comes from pills on controls, not from big radii on surfaces. The earlier "round" pick was made on a single isolated widget, where bigger radii read as friendly, but they read as puffy across a full screen.
- **Fields are rounded rectangles, not pills** (whole-page check). Wide pill-shaped text fields looked odd. Final rule: **pills for things you act on** (buttons, filter chips, segmented controls, nav items, toggles); **rounded rectangles for things that hold content** (text fields, selects, search, cards, menus, dialogs).
- **Q2, controls: "pill."** Buttons and inputs are fully rounded (pill) while surfaces stay rounded rectangles. So shape signals role: **pills are things you act on, rounded rectangles are things that hold content.** This is my reading of the split, and it matches the agent-plan and RAG bookmarks (pill chips and buttons inside rounded cards).
