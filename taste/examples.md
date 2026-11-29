# The annotated collection

Jackson's 18 bookmarked pieces (sources and links are in `docs/examples/design-bookmark-sources.md`). For each one: his note, what it contributed to `profile.md`, and which parts matter and which don't. Code-level craft notes for the pieces with source are in `sources/code-craft-notes.md` (gitignored).

**What the collection taught overall:**
- His everyday taste lives in the *calm, process-narrating* pieces.
- His signature taste lives in the *light* pieces.
- Several pieces mattered for one part only. Don't read the rest of them into the system.

---

### RAG pipeline (interfaces.show)
*"like the composition and spacing of this a lot"*
- **Contributed:**
  - the clearest model of a process narrating itself (claim 1, his strongest yes)
  - composition: dense inside, generous outside
  - small, precise type at 12–15px
  - status as small coloured marks
- **Didn't carry over:**
  - its six-layer shadow, rejected in both themes
  - its tight −0.025em tracking (he chose normal)
  - its tray-with-a-rim around a nested card, which survives only for standalone floating widgets

### Agent plan (interfaces.show)
*"nice mini-wizard"*
- **Contributed:**
  - decisions made inline in the row (Approve / Skip) instead of in a modal
  - one row expands at a time
  - pill buttons and chips inside rectangular surfaces, the origin of "pills act, rectangles hold"
  - an ink primary ("Run plan")

### Agent trail (AffectUI, @flohoeller)
*"smooth motion… density with expand/collapse to render detailed information"*
- **Contributed:**
  - the step trail (finished steps fold to one line, the running step expands with live detail)
  - morphing expand/collapse
  - proof that one design can be equally good in dark and light
  - fixed row heights so live text never moves other rows (from the docs)

### Agentic toasts (@pitus_)
*"like the motion and composition of these toasts. clean and simple."*
- **Contributed:**
  - toasts that pile and fan out on hover
  - the toast anatomy: mark, title, fact line, optional action
  - the terse copy voice ("52s, usually 1m 26s"; "Context almost full · 184k of 200k")
  - the "versus usual" time-line option
- **Didn't carry over:** dot-grid pictures *replacing* icons. He wants icons plus earned pictures.

### OTP input (d3motion, @heyyashd)
*"really like the OTP input on this one"*
- **Contributed:** an input that *becomes* the confirmation (state continuity), and rolling digits, now reserved for calm headline numbers.
- **Caveat:** the source is a video render, not a working input, so it has no real caret or error states.

### Skullet (@lochieaxon)
*"love the seemless transition between loading and loaded states"*
- **Contributed:**
  - loading as a state of the content: skeletons cut to the real text shape, crossfading per row in screen order
  - the skeleton waits about 150ms so fast data never flashes one
  - interruptions start from the current opacity
- These details belong in the skeleton component.

### Japan trip UI (Stella Peng)
*"Like this look and feel a lot"*
- **Contributed:**
  - the soft, cool-grey light world behind the tuned light theme
  - the active card grows while its neighbours shrink to summaries
- **Didn't carry over:**
  - tinted category pills (he rejected tinting)
  - its cool tint (he chose neutral)

### Tests visualised (@zzzzshawn)
*"cool component"*
- **Contributed:**
  - a dense live data row
  - failures as the only red
  - the dot-grid picture for a test run (an earned picture: count plus pass/fail mix)

### Access settings (@PostiauxCharles)
*"Like the overall look and feel of this, plus the node flow diagram itself"*
- **Contributed:**
  - the best dark everyday UI in the set (soft panels, quiet near-black)
  - the red beam along the exposed path, which became the "dangerous" kind of signature light

### Wallet onboarding (Nick Pyl, Fuse)
*"really nice onboarding"*
- **Contributed:** finished steps shrink into a checklist, so progress stays visible (state continuity, process narration).
- **Didn't carry over:** the full-screen gradient washes. Too much surface for his taste ceiling.

### Notification stack (same d3motion pack, no note)
- **Contributed:** turning Focus on folds the notifications into a counter. Minor support for state continuity.

### Distortion waves (@Jakubantalik, libraries.dev)
*"cool distortion and glow effect, probably to be used sparingly"*
- **Contributed:** the "precious" signature moment: light passes over a surface once when money moves or a first launch lands.
- **Craft to keep:**
  - it breathes in before launching
  - the distortion settles before the colour leaves
  - reversing runs faster
  - it falls back to a 300ms crossfade
- Never ambient; never on routine success.

### Dictation shader glow (@jbedln, via Marked)
*"same as 1"* (use sparingly)
- **Contributed:** the "alive" signature moment, a soft glow while the system works or listens, which fades as the result arrives.

### Voice visualiser (@Jakubantalik, voice-glow)
*"this is about as playful as I'd go. I like the way the particles react inside the container both are physical objects."*
- **Contributed:**
  - the ceiling for play: small, contained, responding to real input
  - the container and the particles share one light
- **Note:** the only place springs and bounce are welcome, because the objects are physical.

### Patient funnel (@umitceliks)
*"probably even a bit too playful, but like the reactivity, colors, and spacing"*
- **Contributed:**
  - the stat header layout (big number, small label, tabs)
  - the idea that a chart reacts to the filter
- **What didn't fit:** a whole surface glowing. This piece defines "too playful".

### Green dotted button (Julien Sagot)
*"I like the glow interaction between two components and color contrast on this one"*
- **Contributed:**
  - light that spills from one object onto its neighbour, a craft idea for signature light
  - one saturated status colour against near-black
- **Didn't carry over:** its skeuomorphic texture.

### Anatomy (@wheresryan22)
*"cool isometric diagrams"*
- **Contributed:** diagrams as a way to explain systems. That's a separate capability, not part of the component system.
- **Didn't carry over:** its editorial serif ("Nah, no serif").

### Seamless backgrounds on mobile Safari (@joshpuckett)
*"want to catalog and bake in hacks like this to make things look great on mobile safari"*
- **Contributed:** not a look but a requirement. Bake these techniques into the system's page shell:
  - Safari samples fixed elements near each edge for its toolbar colours
  - edge strips with gradient fades
  - colour the body, not the html element
  - use real divs, not pseudo-elements
- The full catalog with CSS is in `sources/code-craft-notes.md`, section 7.
