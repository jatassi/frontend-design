# Layout

## Landed

- **The composition of his light-mode bookmarks is what he likes about them, not their light palette.** *"It's more the layout of the light examples that I like than anything else."* Those pieces (RAG pipeline, agent plan, Japan trip, toasts) share a single focused card on an open field, a tray holding a card, a header and footer that live on the tray, and generous space outside a dense inside.
- **Reference apps for whole screens:** the latest Claude desktop app / claude.ai layout, Linear, Vercel, and the Cloudflare dashboard. He said these are also good examples of dense or settings screens.

## In progress: `comparisons/09-layout.html` (layout plus spacing and density)

The scene is a project overview page in all the settled styles: a header with ink Deploy and a pill Visit, four stats, a deployments list and an activity feed. One quality changes per question:
1. **Shell:**
   - sidebar (Cloudflare-like)
   - inset panel (my idea: the whole page sits in one raised panel beside a sidebar on the ground, as in the newer Claude desktop app and Linear; the tray idea at app scale)
   - top bar with tabs (Vercel-like)
   - icon rail
2. **Content width** (sidebar shell): full / wide 1200 / focused 880.
3. **Spacing rhythm:** compact (42px rows, 12px gaps, 24px page padding) / balanced (52 / 16 / 32) / airy (64 / 24 / 48).
4. **Section framing:** trays everywhere / mixed (the main list in a tray; stats and side content flat on the page) / flat (headings and dividers only).

### Reactions

- **Q1, shell: "I like sidebar and inset panel. Top bar I feel is better for sub-page navigation. side nav needs expand/collapse."**
  - Primary navigation is a **sidebar**, either flush or with the page in an inset panel (follow-up Q5 decides).
  - The **sidebar must collapse**, to an icon rail.
  - **Tabs belong to the page:** top-of-page tabs are for moving between sub-pages of one thing (a project's Overview / Deployments / Logs / Settings), not for app-level navigation. (Terms: primary vs. secondary navigation.)
- **Q2, width: "wide."** Content caps at about 1200px and centres in wide windows. Not full-bleed, not a narrow column.
- **Q3, spacing: "balanced."** About 52px rows, 16px gaps between cards, 32px page padding, about 28px between page sections. Compact density can still be a dial (it pairs with the compact type dial).
- **Q4, framing: "I feel like the right answer is mixed but I don't like the look of the particular demo page for mixed."** The principle stands: not every section gets a tray. The first execution failed. My diagnosis: the flat stats floated with nothing tying them together, and the flat activity column didn't line up with the tray beside it. Follow-up Q6 tries three better executions of "mixed".

### Follow-ups on the same page

- **Q5, sidebar vs. inset**, now as he described them: the sidebar collapses to a 56px icon rail (220ms, quick settle) and holds workspace-level navigation plus a projects list, while the page has its own tabs (Overview / Deployments / Logs / Analytics / Settings). The content is wide and the spacing balanced.
- **Q6, three better versions of "mixed":**
  - stats as a flat band with hairline dividers, with the activity feed flat and aligned to the tray's header line
  - all four stats inside a single tray, divided by hairlines
  - only the stats flat (both the list and the feed in trays)

### Reactions to the follow-ups

- **Q6: "only stats flat looks best to me."** Settled framing: **collections (lists, feeds) sit in trays, and the summary numbers sit flat on the page** as a band with hairline dividers between the stats. So "mixed" means that only the summary is flat, not that only one section gets a tray.
- **Q5: "hmmm what about inset panel with a top bar and sidebar as page-level navigation instead of tabs."** His own proposal:
  - A **top bar** on the ground carries global context: workspace and project switchers, search, account.
  - The **sidebar** carries the current object's sub-pages, replacing page tabs.
  - The **page sits in an inset panel**.
  - Built as Q7 and compared against inset with a workspace sidebar plus page tabs. Note that this inverts his earlier "top bar for sub-page navigation" and is worth confirming.

- **Q7: "I like the top bar + page sidebar."** His own shell idea wins over a workspace sidebar plus page tabs.

## Settled: the app shell and page layout

- **The shell is three parts on the near-black ground:**
  - A **slim global top bar** (about 52px) for context: brand mark, workspace switcher / project switcher as breadcrumb pills, search (⌘K), account.
  - A **sidebar for the current object's pages** (Overview, Deployments, Logs, Analytics, Domains, Members, Settings). It **collapses to a 56px icon rail** (220ms quick settle), with Collapse at the bottom.
  - The **page in an inset panel**: one raised surface, about 16px radius, a hairline, with an 8px gap to the window edge. This is his tray-holding-a-card idea at app scale. Surfaces inside the panel step up one level.
- No page tabs in this shell. The sidebar *is* the page-level navigation. (His earlier "top bar is better for sub-page navigation" was superseded by his own proposal. Tabs remain available *inside* a page for switching views of one thing, such as a chart's 7d/30d, but that's untested.)
- **Width:** content caps at about 1200px and centres in the panel.
- **Spacing:** balanced. About 52px list rows, 16px between cards, 32px page padding, about 28px between page sections. A compact dial pairs with compact type.
- **Framing:**
  - **Collections** (lists, feeds, tables) sit in trays. **Revised in the whole-page check:** at page scale a tray is a *flush tray*. A grey header band carries the title and count, the list body runs flush to the edges below a hairline, and a footer band follows if needed. There's no 5px rim and no nested card. The tray-holding-a-card with a rim stays for standalone widgets floating on an open field (the RAG and agent-plan look), not for sections inside the page panel.
  - **Summary numbers** sit flat on the page as a band, with hairline dividers between stats.
  - The page header (title, status line, actions) is flat.
  - Not every section gets a tray.

## Open

- Nothing has been explored yet: app shell (sidebar, header), page widths, how the tray-and-card composition scales from one widget to a full page.
- How the reference apps differ from each other is worth testing. Vercel and Cloudflare are cool and monochrome. claude.ai has warm greys. Linear is cool with a single accent.
