# Taste profile: Jackson

This document is for the agent that will build Jackson's design system and component library on top of [UI SDK](https://github.com/vercel-labs/ui). UI SDK handles behaviour (focus, keyboard, dismissal, popups, ARIA). Every visual and motion decision below is ours.

**Status:** Jackson approved this profile on 2026-11-28 after reviewing `reference.html` (*"Yes, it's me"*). Items marked *proposed* are consistent defaults he never confirmed individually.

It was distilled in one long session (2026-11-28) from 18 bookmarked pieces (see `examples.md`) and about 40 side-by-side comparisons (`comparisons/`). Every principle traces to something Jackson chose, said or confirmed. Where a principle is my inference and he hasn't confirmed it, it says so.

**How to use it:**
- Read the one-line identity and the split between everyday and signature first.
- Then work area by area. Each principle has three parts: a plain statement, **why** it's right for Jackson, and the design **term** for it.
- Each area ends with its **core** (the same in every project) and its **dials** (turned per project).
- `reference.html` shows all of it rendered. When this text and that page disagree, the page wins on looks and this document wins on rules.

---

## In one breath

**Interfaces that show their work and stay calm while they do it.** A near-black, colourless frame. Small, precise Geist type. Colour only where something has a status. Objects that change shape instead of being swapped. Light appears only when something is precious or alive.

## Everyday feel vs. signature moments

This is the most important split in the system. Get it wrong and everything feels either dead or noisy.

**Everyday: every screen, all day. You shouldn't notice it.**
- Neutral, near-black surfaces that separate by tone and hairlines.
- Colour appears only as status.
- Motion is fast (about 220ms), decelerating, and continuous. Things morph and expand instead of cutting.
- Hover is instant. Presses give slightly. Menus grow from their trigger.
- Running work reports itself with live, specific numbers.
- Completion and failure are *quiet*: a mark, a fact, a next step.

**Signature: rare, earned, never ambient. Light is the signature material.** Light (a glow, a sweep, a beam, particles) appears in exactly two kinds of moment:
1. **Precious.** A rare, consequential completion: money moved, a first-ever launch. It plays once and leaves.
2. **Alive.** The system is acting for you right now: thinking, listening. It lasts exactly as long as the state, then fades as the result arrives.

A standing risk, such as something exposed that shouldn't be, is **not** a light moment. It gets the danger status colour, a specific fact and the fix. (Revised 2026-11-29. Jackson, on seeing a light for danger built: *"I also don't love the association between light and danger."*)

Never light for:
- routine success (a deploy going live, saving, copying)
- things that already happened (a failure is information, not drama)
- requests for attention (an approval request gets a status chip, not a glowing nag)

The ceiling on playfulness: delight must be **small, contained, and responding to real input**. Particles inside a voice input that react to your voice are fine. A whole chart glowing and twinkling is too much. (Jackson: the voice visualiser is "about as playful as I'd go"; the patient funnel is "a bit too playful".)

---

## Colour

**Colour means status, and nothing else.**
- *Statement:* surfaces, text and controls are achromatic. Colour appears only on the small marks that carry meaning: passed, failed, running, warning, risk.
- *Why:* given a tinted layout or a brand-accent layout, Jackson said *"the others don't let my eyes land in a natural place on first glance."* Scarce colour lets the one important thing win.
- *Term:* semantic colour; visual hierarchy through colour scarcity.

**The primary action is ink, not a hue.**
- *Statement:* the main button is the text colour turned into a fill (near-white on dark, near-black on light). Secondary buttons are a faint neutral fill.
- *Why:* he chose it over an accent-coloured or grey primary. It matches nearly every primary button in his bookmarks ("Run pipeline", "Save rule", "Done"). It keeps colour free to mean status.
- *Term:* inverted (monochrome) primary.

**Status colours are clear and true, not pastel and not neon.**
- *Statement:* use recognisable greens, reds, ambers and blues (close to Apple's system colours), with their strength tuned to the surface they sit on.
- *Why:* he picked "vivid or softened, depending on background" and rejected pastel.
- *Term:* simultaneous contrast; tuning chroma per surface.

**Danger is a status.**
- *Statement:* destructive actions may use the danger colour: a red-tinted trigger, a solid red confirm button.
- *Why:* it follows from "colour means status". Shown in the whole-page check; he didn't object. *Not separately tested.*

**Core:** achromatic surfaces and text; colour only as status; ink primary; status set = success, danger, warning/running, info.

**Dials:**
- *Proposed, not confirmed:* a project may carry a brand hue in its logo mark and as the tint of its signature light moments, never on buttons, links or surfaces.

## Surfaces and depth

**Dark is the default, and it's near-black, not pure black.**
- *Statement:* the ground is a deep neutral near-black. Pure black, charcoal and graphite were rejected.
- *Why:* Jackson: *"I do genuinely prefer dark interfaces."* Pure black leaves no room below it for wells and shadows, and it glares against light text.
- *Term:* dark-first; elevated near-black.

**Greys are neutral, with no warm or cool tint.**
- *Statement:* every grey is achromatic.
- *Why:* he chose neutral over Claude-like warm and Linear-like cool. Tinted greys would make every surface a small colour statement.
- *Term:* achromatic neutrals.

**Raised means lighter, in both themes.**
- *Statement:* each level up (page panel, section, card, floating overlay) is one even, moderate tonal step lighter. The step is between "gentle" and "clear": visible layers, but still one calm surface.
- *Why:* chosen directly. In light mode he rejected the mechanical flip, where raised gets darker.
- *Term:* elevation by tone; tonal steps.

**Separation follows height.**
- *Statement:*
  - Surfaces that meet the page get a **hairline**.
  - Surfaces nested inside another are separated by **tone only**.
  - Only things that truly float (menus, popovers, dialogs, toasts, tooltips) get a hairline plus **one soft, dark halo** underneath.
- *Why:* chosen in steps. He liked tone, hairline and layered, then dropped layered ("Mix of tone only and hairline"), then chose a "light shadow" for floating things.
- *Term:* elevation system; "shadows mean height".

**No hard borders. No stacked shadows. In either theme.**
- *Statement:* never an opaque, high-contrast border, and never multi-layer "realistic" shadows or top-edge shine.
- *Why:* he rejected the hard border outright and rejected stacked shadows in dark *and* in light, even though light shows them well and his RAG bookmark uses them. What he took from that bookmark is its composition, not its shadow.
- *Term:* theme-consistent elevation.

**Light mode is tuned, not flipped.**
- *Statement:* a soft grey ground, a white page panel, light-grey section bands and white content. Status colours are deepened for contrast on white. The ink primary becomes near-black.
- *Why:* he chose "tuned" over the mechanical flip. It follows his light bookmarks (RAG, agent plan, Japan trip).

**Core:** all of the above. **Dials:** none. Dark is the default theme and light is the tuned alternative, in every project.

## Shape

**Pills are for things you act on. Rounded rectangles are for things that hold content.**
- *Statement:*
  - Pills: buttons, filter chips, segmented controls, sidebar nav items, toggles.
  - Rounded rectangles: text fields, selects, search, cards, sections, menus, dialogs, toasts.
- *Why:* he chose pill buttons, then said wide pill-shaped fields "look odd" and chose rounded fields. Together that's one rule: shape signals role.
- *Term:* shape as affordance.

**Surface corners are restrained.**
- *Statement:* surfaces use tight corners (about 10px) at page scale. Menus are a little tighter. Dialogs are a little rounder. Text fields are tighter still. The softness of the system comes from its pills, not from big radii.
- *Why:* he first picked "round" (about 20px) on an isolated widget, then on full screens said *"I might want tighter corner radii"* and chose 10. Big radii read as friendly on one floating card and as puffy across a page.
- *Term:* radius scale.

**Nested corners stay concentric.**
- *Statement:* when one rounded surface sits inside another, inner radius = outer radius − padding, so the curves stay parallel.
- *Why:* part of the "things that feel like objects" claim he confirmed ("yes, definitely this").
- *Term:* concentric radii.

**Core:** all shape rules. **Dials:** none.

## Typography

**Geist, small and calm.**
- *Statement:* Geist for everything.
  - Everyday body text is 13px.
  - Labels and secondary lines run 12–12.5px.
  - Chips and keyboard hints are 11px.
  - Page titles are about 20px, and stat numbers are about 20px semibold.
  - Weights are 400 for body, 500 for emphasis and names, 600 for titles and section headers.
- *Why:* he picked Geist (Vercel's face) over Inter, SF and Manrope. Default size, "gentle" weight contrast. Small, dense type with room around it was confirmed early ("I think this is right").
- *Term:* information density; gentle hierarchy.

**Use the face's own letter spacing.**
- *Statement:* no tightening at body sizes. Only large titles get a hair of negative tracking.
- *Why:* he chose "normal" over slightly tight and tight. This revised my early hypothesis, taken from the RAG demo's −0.025em.

**Numbers never jiggle.**
- *Statement:* tabular (fixed-width) figures everywhere, so timers, counters and columns stay still as values change.
- *Why:* chosen directly.
- *Term:* tabular figures.

**Sentence case everywhere.**
- *Statement:* titles, buttons, menu items, labels. See Copy.

**No serif. Ever.**
- *Statement:* not as a display face, not as a dial.
- *Why:* Jackson: *"Nah, no serif."*

**Core:** Geist; the scale and weights; tabular figures; sentence case; no serif.

**Dials:**
- **Density:** compact body at 12px with tighter rows, for data-heavy projects. *Inferred from "compact or default". He picked default as everyday.*
- **Mono for data:** Geist Mono for numbers, paths, timings and hashes, on in developer-flavoured projects and off elsewhere ("possibly C if it fits the tone of the project"; "not necessarily" core).

## Iconography

**Thin outline icons.**
- *Statement:* a 16px grid, a thin stroke (about 1.15), round caps and joins, neutral colour. Icons say *what* a thing is.
- *Why:* he chose "Thin" over regular, medium and bold on full screens.

**Status gets a mark. Quantity gets a small picture, only when the concept earns it.**
- *Statement:*
  - Status shows as a small coloured mark: a dot, or a check/cross in a tinted circle.
  - A tiny data picture (dot grid, step dots, mini bars, sparkline) is added *next to* the icon, never replacing it.
  - Add one only when the thing has a **quantity, a sequence or a comparison** inside it that the picture shows faster than words. Examples: a test run (pass/fail mix), a deploy (stages, where it stopped), usage against a limit, build time against usual.
  - Binary events get no picture: merged, paid, shared, saved.
  - The picture stays after the thing finishes, because the result is still information.
- *Why:* Jackson: *"I do like visual illustrations of status, but not necessarily in place of icons"*, then *"it's more about what concepts earn a visualization vs the state the rows are in"*. He agreed to this rule as written.
- *Term:* sparklines / data glyphs; Tufte's data-ink ratio.

**Core:** all of the above.

## Motion and interaction feel

**One object, many states. Never a cut, never a swap.**
- *Statement:* when something changes state, the same object changes shape. Its size glides and the new content settles into place. Examples:
  - loading → loaded
  - collapsed → expanded
  - input → confirmation
  - "Deploy" → "Deploying 0:12" → "✓ Live"
- *Why:* his strongest motion signal, named twice in his own notes (*"love the seamless transition between loading and loaded states"*). He picked "definitely morph" over cut and crossfade.
- *Term:* state continuity; morphing; shared-element transition.

**Snappy and decelerating.**
- *Statement:*
  - State changes take about 220ms (up to about 350ms for big moves) on a strong ease-out curve: fast start, gentle landing.
  - No springs or bounce in everyday UI.
  - Opacity fades use plain `ease`.
  - Everything is interruptible from its current value.
- *Why:* *"probably prefer 220. snappy is good"*. He picked "quick settle" over even, symmetric, spring and bouncy spring.
- *Term:* ease-out / deceleration; interruptibility.

**The more often it happens, the less it animates.**
- *Statement:*
  - Hover highlights are **instant**.
  - Presses give **slightly** (about 0.97 scale).
  - Menus and popovers **grow from their trigger's corner**: open in about 160ms, close faster.
  - Dialogs **grow** from centre (or **rise** from the bottom edge as a sheet, *proposed*): open in about 220ms, close faster.
  - Toasts **pile** into a compact stack, newest in front, and **fan out on hover**.
- *Why:* each was chosen directly: subtle give, instant, grow from button, grow or rise, pile and fan out.
- *Term:* the frequency rule; origin-aware popovers.

**When several things arrive, they ripple.**
- *Statement:* a short stagger between items, never all at once.
- *Why:* he picked "ripple or cascade".
- *Proposed, not confirmed:* the stagger scales with rarity. A ripple (about 30ms) for frequent things, a cascade (about 60–80ms) for rare, bigger arrivals like a first page load.

**Interfaces narrate their work.**
- *Statement:* long-running work reports itself live:
  - **Focused views** show a **step trail**. Finished steps fold to one line with their duration. The running step expands with live detail.
  - **Compact places** (a toast, a sidebar row, a status pill) show only the **current step**. *(The split by context is proposed; he picked "current step or step trail".)*
  - Never a bare spinner. Never a raw log.
  - Live counters **snap** to new values. Rolling, odometer-style digits are reserved for a calm, prominent number that changes rarely.
  - What the time line says is a **dial** (see below).
- *Why:* claim 1 of the first read: *"1000% this"*, his strongest reaction of the whole session.
- *Term:* visibility of system status; progressive disclosure.

**Completion and failure are quiet.**
- *Statement:*
  - Done = the check settles in and the header morphs to the done state.
  - Failed = a red mark, the specific error, and an inline Retry.
  - No pulses, shakes, alarms or confetti.
- *Why:* chosen directly for both.

**Signature light.** Follow the two kinds of moment and the "never" list in the everyday/signature section above. Implementation notes from his bookmarks' code:
- light hugs the container's edge (rims, rings)
- light paints several layers of a component and reaches the components around it (Jackson, 2026-11-29: *"Light should paint multiple layers of components and interact with components around them."*)
- glows are layered (a crisp core, soft inner light, a blurred bloom)
- banding is a bug
- reversing runs faster than playing forward
- every effect needs a reduced-motion path that still communicates (for example a 300ms crossfade)

**Core:** all of the above.

**Dials:**
- **The time line on running work:** nothing, elapsed (the default for developer tools), time left, or versus usual ("52s, usually 1m 26s").
- *Open:* reduced-motion behaviour hasn't been designed beyond "every effect keeps a reduced path that still communicates".

## Layout and spacing

**The shell: a global top bar, a page sidebar, the page in an inset panel.**
- *Statement:*
  - A slim **top bar** on the ground holds context: the brand mark, workspace and project switchers as breadcrumb pills, search (⌘K) and the account.
  - A **sidebar** lists the current object's pages (Overview, Deployments, Logs, Settings…) and **collapses to an icon rail**.
  - The **page lives in one raised inset panel** beside it.
- *Why:* this was Jackson's own proposal, built and then chosen over a workspace sidebar plus page tabs. He insisted that *"side nav needs expand/collapse."*
- *Term:* primary vs. secondary navigation; inset content panel.

**Content is wide but capped, with balanced spacing.**
- *Statement:*
  - Page content caps at about 1200px and centres. Settings-style pages use a narrower column (about 880px).
  - Rhythm: list rows about 52px, about 16px between sections side by side, about 32px page padding, about 28px between page sections.
- *Why:* "wide" and "balanced" were chosen directly.

**Collections sit in flush trays. Summaries sit on the page.**
- *Statement:*
  - Lists, feeds and tables sit in one surface: a header band (title and count) on top, the body flush to the edges below a hairline, and an optional footer band.
  - Summary stats sit flat on the page as a band, with hairline dividers between stats.
  - The page header (title, status line, actions) is flat.
  - Forms sit in flush trays as rows: label and help on the left, the control on the right. *(Shown in the whole-page check, not separately tested.)*
- *Why:* *"only stats flat looks best"*, then *"flush tray"* over a tray with a rim around a nested card.
- *Note:* a rim around a nested card (the RAG "tray holding a card") stacked up into too many layers inside the page panel. It survives only for a **standalone widget floating on an open field**, such as an embeddable status card or a hero demo.
- *Term:* containment by role.

**Composition: dense inside, generous outside.**
- *Statement:* a lot of precise information in a contained object, given open space around it.
- *Why:* the shared trait of his light bookmarks: *"It's more the layout of the light examples that I like."*

**Core:** the shell, containment rules and composition.

**Dials:** density (compact), which pairs with the compact type dial.

## Copy

**Terse by default.**
- *Statement:*
  - Facts first, specific numbers, fragments allowed, and a comparison when it adds meaning.
  - "Deploy failed · Migration timed out after 30s."
  - "Build minutes almost used · 5,400 of 6,000 · resets in 9 days."
- *Why:* *"I like all of terse better"*, over plain, warm and witty.

**The more it costs to get wrong, the more words it earns.**
- *Statement:*
  - Destructive confirmations switch to complete, plain sentences that spell out the consequence.
  - The confirm button names the verb *and* the object: "Remove member", "Delete project". Never just "Remove".
- *Why:* *"…except the destructive confirmation. I like plain's there."*
- *Term:* proportional verbosity.

**Errors are actionable.**
- *Statement:* say what happened, why, and what to do next when there's something to do. Never "Something went wrong."
- *Why:* *"what, why, what to do next (if applicable)."*

**Sentence case. No jokes, no emoji, no cheerleading.**
- *Why:* sentence case was chosen over title case. Witty and warm were rejected.

**Core:** all of the above.

---

## Where context changes the answer

| Situation | Answer |
|---|---|
| Standalone widget on an open field vs. a section inside the page | The widget may use a rim around a nested card. Sections use flush trays. |
| Things you act on vs. things that hold content | Pills vs. rounded rectangles. |
| Frequent vs. rare interactions | Instant or subtle (hover, press, ripple) vs. fuller motion (menus, dialogs, *proposed:* cascade). |
| Compact vs. focused view of running work | Current step vs. step trail *(proposed)*. |
| Routine vs. precious/alive moments | Quiet vs. signature light. |
| Past failure vs. ongoing exposure | Quiet facts and Retry vs. a persistent danger status with its fix. |
| Everyday copy vs. destructive confirmation | Terse vs. plain full sentences. |
| Busy counters vs. a calm headline number | Snap vs. rolling digits. |
| Centred dialog vs. bottom sheet | Grow vs. rise *(proposed)*. |

## Core and dials, in one place

The split was settled area by area as he chose. Items marked *proposed* need Jackson's yes.

- **Core (identical in every project):**
  - dark-first near-black neutral surfaces
  - the elevation and separation rule
  - the tuned light theme
  - colour = status only
  - the ink primary
  - Geist and its scale
  - tabular figures
  - sentence case and no serif
  - thin outline icons
  - earned data pictures
  - the shape rules and radius scale
  - all motion feel
  - process narration
  - the signature-light rules
  - the shell and containment rules
  - the copy principles
- **Dials (set per project):**
  - **density:** default / compact
  - **mono for data:** off / on
  - **time line on running work:** none / elapsed / left / versus usual
  - *proposed:* **brand hue**, limited to the logo mark and the tint of signature light

## What I'm not

These were rejected in the comparisons. The reason is Jackson's where he gave one.

- **Not colourful.**
  - No tinted rows, tiles or category colours. "The others don't let my eyes land in a natural place."
  - No brand-accent buttons.
  - No pastel status colours.
- **Not pure black, not tinted greys.** No warm Claude-style or cool Linear-style greys.
- **Not boxed-in.**
  - No hard, opaque borders.
  - No stacked "realistic" shadows or shine, in either theme.
  - No rims-within-rims inside the page.
- **Not puffy.**
  - No big radii on page-scale surfaces.
  - No pill-shaped text fields.
- **Not bouncy or slow.**
  - No springs or overshoot in everyday UI.
  - No linear or symmetric easing.
  - Nothing near 600ms for UI state.
  - No fading hovers, no deep press squish, no big zoom on dialogs.
- **Not swapping.** No hard cuts or crossfades where the same object could morph.
- **Not opaque about work, and not a firehose.**
  - No spinner-only progress.
  - No raw logs as the primary view.
- **Not dramatic.**
  - No confetti.
  - No shake or alarm states.
  - No glow for routine success or for asking his attention.
  - No full-surface "playful" shows ("probably even a bit too playful").
- **Not chatty.**
  - No witty or warm copy, no emoji, no title case.
  - No "Something went wrong."
- **Not editorial.** No serif ("Nah, no serif").
- **Not heavy.**
  - No bold weight jumps for hierarchy.
  - No medium or bold icons.
  - No tight tracking at body sizes.
- **Not a top-bar-only or icon-rail-only app.** No full-bleed content, and no narrow single column for overview pages.

---

## Calibration values

These come from the comparisons. They're starting points to tune, not a spec. Everything is rendered in `reference.html`.

- **Dark surfaces (OKLCH lightness, chroma 0):**
  - ground .15 → panel .182 → section band .214 → content .246 → floating overlay .278
  - hairlines: white at 6–9% alpha
  - floating halo: `0 16px 40px -12px` black at about 75%
- **Light surfaces:**
  - ground .955 → panel 1.0 → section band .968 → content 1.0 → overlay 1.0
  - hairlines: black at 5–8%
  - halo: black at about 18%
- **Text (dark):** .95 / .72 / .55. **Text (light):** .20 / .45 / .62.
- **Status:**
  - dark: green #4cc38a, red #e5615a, amber #d9a24a
  - light: deepened to oklch(.6 .14 155), oklch(.58 .19 25), oklch(.7 .15 70)
- **Radii:**
  - page panel 10, section and card 10, menu 8, dialog 12, toast 10, field 6, controls 999
  - nested: outer − padding
- **Type:**
  - Geist 13 / 12.5 / 12 / 11, titles 20, weights 400/500/600, normal tracking, tabular-nums
  - compact dial: body 12, rows about 42
- **Spacing:** rows 52, gaps 16, page padding 32, section gap 28, content max 1200 (settings 880), sidebar 208 → 56 collapsed, top bar 52.
- **Motion:**
  - ease-out `cubic-bezier(.23, 1, .32, 1)`
  - state changes 220ms (up to 350)
  - menus 160 open / 110 close
  - dialogs 220 / 150
  - toasts 340 entry
  - press scale .97 over 160ms
  - hover 0ms
  - stagger 30ms (60–80 for rare arrivals, *proposed*)
  - opacity on `ease`
- **Icons:** 16px grid, 1.15 stroke, round caps and joins.

## Component recipes

These come from rereading this profile as a builder. Each recipe applies the rules above to one component, so you don't have to re-derive it. `reference.html` renders each of them.

- **Button.**
  - Pill, about 30px tall (26 small), 500 weight.
  - Variants: *ink* (the primary, one per view), *secondary* (faint neutral fill), *ghost* (no fill, muted text), *danger* (red-tinted; solid red only inside a destructive confirm), *icon* (a round, transparent icon button that shows a fill on hover).
  - Hover: an instant fill change. Press: scale .97. Disabled: about 45% opacity.
  - Loading: the *same button* morphs its label and width ("Deploy" → spinner "Deploying 0:03" → ✓ "Live"). Never a swap.
- **Field.**
  - A rounded rectangle (about 6px), a recessed well fill one step *darker* than its surface, a hairline inset.
  - Label above (12px, 500, muted), help below (12px, faint).
  - Error: the hairline turns danger-tinted and an actionable message replaces the help line.
  - Focus: a hairline in the focus tone plus a soft 3px ring, keyboard and focus-visible only for buttons.
- **Checkbox, radio, switch.** Use ink when on: an ink fill with the on-ink check, dot or knob. Off is a faint ring, or a faint track for the switch. The switch knob slides about 200ms on the ease-out curve.
- **Segmented control.** A pill track. The selected segment is a raised pill that slides between options. Use it for modes and views. The theme toggle is one.
- **Tabs.** Views *within* one page only (page navigation lives in the sidebar). Text tabs on a hairline, with a 2px ink underline that slides.
- **Menu, popover, select list.**
  - Floating overlay surface, about 8px corners, hairline plus halo, 4px inner padding.
  - Items are pill-shaped rows with instant hover. Shortcuts go right-aligned as small keycaps. Destructive items use danger text, below a separator.
  - Grows from the trigger's corner (scale .96 → 1) in 160ms and closes in 110ms.
- **Tooltip.** Small floating label. The first one waits about 450ms. Neighbours hovered right after appear instantly with no animation.
- **Dialog and alert dialog.**
  - Overlay surface, about 12px corners, hairline plus halo, over a dimming scrim.
  - Grows from centre in 220ms and closes in about 150ms.
  - Title 15px/600, body 12.5px muted, actions right-aligned: the cancel action (secondary) on the left, the confirm on the right.
  - Destructive: plain full-sentence copy that names the consequence, and a solid danger button that names verb plus object.
  - Non-destructive confirms use the ink primary.
- **Toast.**
  - Overlay surface, about 10px corners, bottom-right, about 340px wide.
  - Anatomy: a status mark or neutral icon tile, a terse title (12.5/600), one fact line, an optional single action, and dismiss.
  - Rises in about 340ms ease-out.
  - Stacks into a pile (newest in front, two peeking behind, slightly scaled) that fans into a list on hover. Auto-dismisses after a few seconds.
  - Routine success is quiet: no light.
- **Table / list.**
  - A flush tray: a band header (title plus count chip), then the body on the content surface below a hairline, then an optional footer band (selection count, pagination as secondary pills).
  - Header row: 12px faint labels, no fill, about 36px.
  - Rows: about 52px (42 when compact), hairline separators, instant hover fill.
  - Status as dot plus word. Numbers tabular (and mono if that dial is on). Row actions behind a ⋯ icon button that opens a menu.
  - Selection checkboxes in ink.
- **Stats.** Flat on the page in a band. Each stat: a 12px muted label, a 20px/600 value, a 12px faint fact line. A hairline divides neighbouring stats. Add a sparkline only if the stat has a trend worth seeing (the earned-picture rule).
- **Progress and meter.** A 6px pill track with an ink fill. Approaching a limit turns the fill amber and the copy says it plainly ("5,400 of 6,000 · resets in 9 days").
- **Skeleton.** Bones cut to the real text's shape, appearing after about 150ms, crossfading off row by row (30ms ripple) as data lands.
- **Step trail / timeline.** See "Interfaces narrate their work". Rows about 42px, a status mark per step, the running step expanded with live detail and an earned picture, a quiet finish.
- **Empty state.** Centred in its container: a neutral icon tile, a terse title, one line saying how to get started, one ink action.
- **Standalone widget.** Only for something floating alone on open space: a band rim (about 5px) around a nested content card, with concentric corners.

## Gaps the system will have to fill

These areas weren't explored. Decide them in the spirit of the rules above, and flag them to Jackson.
- Tooltip and hover-card timing. Suggested: a 400–500ms first delay, instant after that, no animation on the follow-ups.
- Focus rings. In the reference: a 1px ink-tinted inner ring plus a soft 3px outer ring, keyboard-only via `:focus-visible`.
- Calendar, date picker, colour picker, slider, carousel, tree and other specialised components: none were reviewed.
- Mobile and touch specifics beyond his Safari bookmark (see `examples.md` → Seamless Safari: bake in theme-colour and edge-strip techniques).
- Reduced-motion specifics, chart styling, and empty-state illustration (out of scope: imagery).
