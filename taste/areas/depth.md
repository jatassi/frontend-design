# Depth (surfaces, layers, shadows) — dark first

## Landed (from earlier sessions)

- **Surfaces feel like objects.** Claim 5 of the first read: *"yes, definitely this."* That means a tray holding a card, nested radii, and soft layered shadows rather than one hard drop shadow. The reference is the RAG demo: a 28px tray (zinc-100) holding a 16px white card, with a shadow built from six faint stacked layers, a 1px ring and an inset top highlight.
- **Dark is the genuine default** (see `color.md`).
- **Reference apps:** Claude desktop / claude.ai, Linear, Vercel, Cloudflare (see `layout.md`).

## In progress: `comparisons/02-surfaces.html`

One realistic dark scene: a deployments page with a sidebar, a filter input, an ink "Deploy" button, a tray holding a card of deploy rows, a usage tray with meters, an open row menu and a toast. Only one quality changes per question (switch with `?q=1..4`, flip variants with the picker or the number keys):

1. **How dark the ground is:** pure black / near-black (L .15) / charcoal (L .20) / graphite (L .26). Neutral grey.
2. **Temperature:** blue-tinted / cool / neutral / warm, at L .19. Warm is roughly the claude.ai direction, cool roughly Linear's.
3. **How a surface separates:** tone only / hairline ring / layered (ring + top highlight + soft shadow) / hard border (the "wrong" end).
4. **Step size between layers:** whisper (+.012 L) / gentle (+.025) / clear (+.04) / strong (+.065).

All of the tokens come from one `pal()` function in OKLCH. Every layer is the ground lightness plus N steps.

## Jackson's reactions

- **Q1, ground: "near black"** (about oklch L .15, roughly #0f0f0f to #121212). Not pure black. Pure black leaves no room to go darker (wells, shadows) and makes light text glare. Not charcoal or graphite either.
- **Q2, temperature: "neutral."** The greys carry no tint, neither warm like claude.ai nor cool like Linear. This fits colour meaning status only: the surfaces stay achromatic.
- **Q3, separation: "I like tone-only, hairline, and layered tbh. don't like hard border."** Three of four pass and only the hard border fails. My read is that the answer depends on context (see Q5 below).
- **Q4, step size: "gentle or clear"** (+.025 to +.04 L per layer). Whisper is too faint and strong too stepped.

- **Q5: "actually, I think I don't like layered. Mix of tone only and hairline."** No stacked shadows or top highlights in dark mode. Surfaces separate with tonal lift plus a hairline. Note on claim 5 ("things that feel like objects", confirmed): in dark mode the object feel comes from tone and edges, not from shadow. That's a known dark-UI principle: elevation reads as *lighter surface*, because shadows barely show on near-black. Shadows may come back in light mode (to test later).
- **Q6: "between"**, a step of about +.032 L per layer on near-black (L .15). So the ladder is ground .15, tray .182, card .214, overlay .246.

- **Q7: "light shadow."** Floating things (menus, toasts, and by extension popovers, dialogs and tooltips) get a hairline plus one soft dark halo underneath: a single shadow, no stacked layers, no top highlight. Things that don't float get no shadow.

## Settled direction for dark surfaces (my synthesis; Jackson considers the area settled pending a whole-page check)

- **Ground:** near-black, neutral (achromatic) grey. Not pure black.
- **Layers** step up in lightness by one even, moderate step (between gentle and clear) per level: page, raised surface (sidebar, tray), nested card, floating overlay.
- **Separation follows height:**
  - Surfaces that meet the page get a hairline.
  - Surfaces nested inside another are tone only.
  - Surfaces that float get a hairline plus one soft halo.
  - Never a hard, opaque border. Never stacked or "layered" shadows or shine in dark mode.
- **Principle:** in dark mode, height reads as a lighter surface, and shadow is reserved for things that truly float. (Term: elevation system.)
- **Values used** (illustration, not spec): ground oklch L .15, step about +.032; hairline white at 6–9% alpha; halo `0 16px 40px -12px` black at about 75%.

## Light mode, in progress: `comparisons/10-light-mode.html`

The scene is the settled app screen (global top bar, page sidebar, inset panel, stats band, deployments tray with an open menu, activity tray, toast).
1. **How light relates to dark:**
   - Dark (reference)
   - Mechanical flip: the dark lightness ladder inverted, so raised layers get *darker*
   - Tuned light: following his light bookmarks; a grey ground (L .955), a white panel, grey trays (.968) holding white cards, raised = lighter, status colours darkened for contrast
2. **Do shadows come back in light?** Tuned light with tone plus hairline (the dark rule), vs. tuned light with soft stacked shadows (RAG-bookmark style).

### Reactions (light mode)

- **Q1: "tuned."** Light mode is a separately tuned theme, not an inversion. Its key traits:
  - The ground is soft grey (about L .955), not white.
  - The page panel is white. Trays are a light grey rim (about .968) holding white cards.
  - **Raised = lighter in both themes.**
  - Status colours are deepened for contrast on white.
  - The ink primary inverts to near-black with white text.
  - The mechanical flip (raised = darker) was rejected.
- **Q2: "tone + hairline."** The separation rule is **the same in both themes**:
  - tonal steps plus hairlines
  - one soft halo only for things that truly float
  - no stacked shadows, even in light, where they'd show
  
  So the RAG bookmark's six-layer shadow was *not* adopted in either theme. What he took from RAG is the tray-and-card composition, not its shadow.

## Follow-ups (added to the same page)

- **Q5, separation by height** (on his base: near-black, neutral, step .032): all tone / all hairline / all layered / **by height** (my idea). In the last option, trays on the page get a hairline, the card inside a tray is tone only (it's already contained), and only floating things (menus, toasts) get the layered shadow. The principle is *shadows mean height*: only things that float cast them. The design term is an **elevation system**.
- **Q7, do floating things need any shadow?** Proposed mix: trays meeting the page get a hairline, a card nested in a tray is tone only, and menus and toasts get a hairline. The only variable is whether overlays also get one soft dark halo underneath (no stacking, no highlight). Waiting on his answer.
- **Q6, gentle vs. clear on his base:** .025 / .032 / .04, with by-height separation. The perceived step size changes with base darkness, so I'm re-checking it on near-black.
