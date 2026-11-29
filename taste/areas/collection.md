# Whole-collection read

Session 1 (2026-11-28). Page: `comparisons/00-first-read.html`.

## What I showed Jackson (my hypotheses, not yet confirmed)

Thesis: **interfaces that show their work and stay calm while they do it.** Eight of the 18 pieces are status displays for a running process. Around that core is a smaller set of showpieces where light (glow, shader, particles) is the effect, and the light fires at state changes.

Six claims:
1. **Narrating a process**: observable state, progressive disclosure. Evidence: RAG pipeline, agent trail, tests visualised, agent plan, toasts.
2. **One object, many states, never a hard cut**: state continuity, morphing, shared-element transitions. Evidence: OTP cells merging into a Verified button, Skullet, the toast stack fanning out, trail expand/collapse, Japan cards, wallet steps collapsing into a checklist. Jackson named this himself twice in his notes.
3. **A quiet frame, loud facts**: semantic-only color (saturated when used), mono for data, small data glyphs instead of icons. Evidence: toasts, access map, Japan trip.
4. **Small, tight type with room around it**. Measured on the RAG demo: Inter at 15/12.5/12px, about −0.025em tracking, Geist Mono at 11/10.5px. The card is dense and the field around it is generous.
5. **Things that feel like objects**: a tray holding a card with concentric radii (RAG: a 28px tray around a 16px card), layered soft shadow (6 layers plus a 1px ring plus an inset top highlight), physical behaviour (voice tilt, glow spill).
6. **Light marks a change**: the waves fire on success, the dictation glow fires while generating, the access beam marks the risky path.

Tensions raised:
- **Dark vs. light.** He asked for a dark default, but the calm everyday pieces are mostly light, and the dark pieces are mostly effect-heavy. My proposal: a dark mode that *feels like the light pieces* (soft greys, tonal steps, glow kept rare). The agent trail ships both themes and is the closest reference.
- **Playfulness.** "Too playful" (funnel) vs. "as far as I'd go" (voice). My read is that the line is about scope (small, contained, reacting to real input) and not about colour. I asked whether the funnel would pass if its particles appeared only on hover.
- **The serif.** Anatomy's editorial serif is the only serif in the set. Is it noise, or a display-font dial?

First draft of the split between everyday and signature: see section 02 of the page.

Asks: two or three everyday apps he likes the feel of; one dense table or settings page he likes; any app whose writing stuck with him.

## Code-level craft: patterns across the pieces with source

Full notes are in `sources/code-craft-notes.md`. These patterns are inputs for the motion, depth and color areas. Jackson hasn't confirmed any of them yet.
- **Springs.** Physical things (voice pixels, OTP digits, anatomy parts) use underdamped springs at ζ ≈ 0.5–0.66, so you see a little life. Calm settles use no overshoot.
- **Movement and opacity.** Movement eases out strongly (quint or expo, e.g. `cubic-bezier(0.22,1,0.36,1)`). Opacity fades use plain `ease` at 200–600ms.
- **Interruption.** Every piece restarts motion from where it currently is. Skullet: "so the two never dip together".
- **Loading.** Skullet holds the skeleton back 150ms so fast data never flashes a skeleton. Bars are measured from the real text (Range.getClientRects). Reveals go in screen order over 320ms, and height eases over 280ms on `cubic-bezier(0.2,0,0,1)`. One diagonal shimmer is shared across the whole screen.
- **Light.** Light hugs the container's edge: rims, rings, hairlines. Glows are layered (crisp core, soft inner light, blurred bloom) rather than one blur. Banding counts as a bug.
- **Distortion waves.** It breathes in (0.5s) before launching. The distortion settles early while the color lingers. Reversing runs 1.45× faster. Reduced motion or no WebGL falls back to a 300ms crossfade.
- **Voice glow.** The particles and the container's border share one light. On close, the real pixels fly into the button, "slow to leave, fast at the end".
- **Reduced motion.** Every piece has a reduced-motion path that still tells you what happened.
- **OTP caveat.** The d3motion OTP is a video render and not a real input. It has no caret and no error state. What it does show: digits roll like an odometer with a 60ms stagger and about 12% spring overshoot, the focus is a 1.5px ring plus a soft halo, and the cells are 36px with radius 10. We'll have to design the real interaction states ourselves.
- **AffectUI trail.** The source is paid, so this comes from the docs. Rows have fixed heights (32px steps, 24px sub-steps) so live text never moves other rows. Long lists fold to five rows centered on the running one. A comet-tail light runs down the branch to the active step.
- **Safari.** Safari 26 ignores `theme-color` and samples fixed elements near each edge instead. The full catalog is in section 7 of the notes. This goes in the system as a requirement.

## Jackson's reactions

Session 1, reacting to the six claims (he hadn't read sections 02–06 yet):
- **1 (narrating a process): "1000% this."** Confirmed, and the strongest reaction of the set. The design term is *visibility of system status*.
- **2 (one object, many states): "I'm onboard with this."** Confirmed.
- **3 (quiet frame, loud facts): "not sold… feels like a conglomeration of assertions… rather than a singular theme. Not fully in agreement with any of the statements. I do like visual illustrations of status, but not necessarily in place of icons."** Rejected as written. Follow-up: claim 3 is split into four separate questions (how much color, color strength, how numbers are set, status visuals vs. icons) in `comparisons/01-claim3-split.html`.
- **4 (small, tight type with room around it): "I think this is right."** Confirmed, fairly firmly.
- **5 (things that feel like objects): "yes, definitely this."** Confirmed strongly.
- **6 (light marks a change): "yes, well-captured."** Confirmed.

Session 1, the rest of the page:
- **Section 02 (everyday vs. signature split):** *"honestly agreed with the rest"*, with one exception. On "small, tight type with mono for data" he said *"not necessarily"*, which matches Q3 of the claim-3 test, where mono for data is a per-project dial. Every other line of the split stands.
- **Dark vs. light:** *"No, I do genuinely prefer dark interfaces. It's more the layout of the light examples that I like than anything else."* So my push was wrong. Dark is a real preference. What the light pieces contribute is **composition** (a single card on an open field, a tray holding a card, generous outer space), not their light palette.
- **Playfulness:** *"agreed fully."* Delight is fine when it's small, contained and responds to real input. It's too much when it takes over a whole surface.
- **Serif:** *"Nah, no serif."* No display serif, not even as a dial.
- **Reference apps (whole screens):** *"Latest claude desktop app/claude.ai layout, linear, vercel, cloudflare."* He confirmed these as good examples of the dense or settings screens I asked about. No apps come to mind for copy tone (*"I'll know this when I see it"*), so copy will be tested by showing options.

## Open

Everything above is waiting for reactions.
