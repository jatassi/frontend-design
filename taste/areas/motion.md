# Motion & interaction feel

## Landed (from the first read)

- **Interfaces narrate a process.** Claim 1: *"1000% this."* The system shows its work: steps light up, report timing and settle. (Term: visibility of system status.)
- **One object, many states, never a hard cut.** Claim 2: *"I'm onboard."* His own notes: *"love the seamless transition between loading and loaded states"* (Skullet) and *"smooth motion… density with expand/collapse"* (agent trail). (Terms: state continuity, morphing, shared-element transition.)
- **Light marks a change.** Claim 6: *"yes, well-captured."* Glows, waves and beams are signature moments that fire on real state changes, never ambient.
- **Playfulness ceiling:** small, contained, responding to real input. Never a full-surface show. (*"agreed fully"*)
- **Craft patterns in his bookmarks' code** (`sources/code-craft-notes.md`): strong ease-out for movement, plain `ease` for opacity fades, underdamped springs (ζ ≈ .5–.66) only on physical things, everything interruptible from its current value, a skeleton that waits 150ms so fast data never flashes it, reduced-motion paths that still communicate.

## In progress: `comparisons/03-motion-state.html`

The scene uses the settled dark surfaces. It has three real state changes:
- **Agent-trail accordion.** Click a finished step to open its sub-steps; one is open at a time, so one group closes while another opens.
- **Deploy button.** Deploy, then "Deploying 0:0x" with a spinner, then "✓ Live". The button changes width and a detail row grows in below.
- **Usage card refresh.** A skeleton cut to the shape of the text, then the data (Skullet-style). Meters grow.

A demo sequence runs on load. R replays it, and everything is clickable. One quality changes per question (`?q=1..4`):
1. **Kind of change:** cut / crossfade / morph (same speed and curve).
2. **Speed:** 120 / 220 / 350 / 600ms (morph, strong ease-out).
3. **Character:** even (linear) / symmetric (ease-in-out) / quick settle (strong ease-out `cubic-bezier(.23,1,.32,1)`) / spring without bounce / bouncy spring (ζ ≈ .6). About 350ms, a bit slow on purpose so the shape shows.
4. **Choreography:** together / ripple (30ms stagger) / cascade (80ms).

## Jackson's reactions

- **Q1, kind of change: "definitely morph."** Size glides and new content settles in place. Cut and crossfade both lose. Crossfade's size jump breaks the illusion of one object.
- **Q2, speed: "220 or 350 look ok to me, probably prefer 220. snappy is good."** The default state-change duration is about 220ms. 350ms is acceptable for bigger moves. "Snappy" is his word for the feel.
- **Q3, character: "quick settle."** Strong ease-out (`cubic-bezier(.23,1,.32,1)` in the test): it starts fast and lands gently. He didn't pick linear, symmetric, a plain spring or a bouncy spring. So springs and bounce are *not* the everyday feel. Bounce stays reserved for physical, signature things like the voice particles. (Term: ease-out / deceleration curve.)
- **Q4, choreography: "ripple or cascade"** (30–80ms stagger). Not "together". My proposed rule, waiting on his confirmation: the stagger scales with how rare the moment is. A ripple (~30ms) for things you do often, such as opening a step or a list refreshing. A cascade (~60–80ms) for rare, bigger arrivals, such as a page's first load or a result landing.

## In progress: `comparisons/04-motion-interactions.html`

The scene is a members page on the settled surfaces, using his settled motion basics (quick-settle curve, about 220ms for state changes). It has buttons (Copy link, Invite, ink Deploy), five member rows with ⋯ menus, a "Remove from project" dialog and toasts. One quality changes per question:
1. **Press:** nothing / subtle give (scale .97) / deep give (.92) / dim (opacity .7).
2. **Hover fade:** instant / quick (120ms) / slow (320ms).
3. **Menu open:** instant / fade / grow from the button (scale .96 from top-right) / drop down (translate −6px). Opens in 160ms, closes in 110ms.
4. **Dialog open:** fade / grow (scale .96) / rise (translate 12px) / big zoom (scale .8, the "wrong" end). Opens in 220ms.
5. **Toast stacking:** a pile that fans out on hover (Sonner, as in his agentic-toasts bookmark) / a plain list / one at a time.

### Reactions to 04

- **Press: "subtle give."** Pressables shrink slightly (about scale .97) on press, settling quickly. Not static, not a deep squish, not a dim. (Term: press feedback.)
- **Hover: "instant."** Hover highlights appear with no fade. Hover is swept over constantly, so any fade reads as lag. (Term: frequency rule: the more often something happens, the less it should animate.)
- **Menu open: "grow from button."** Menus and popovers scale up slightly (about .96 to 1) with a fade, from the corner nearest their trigger, and close faster than they open. (Term: origin-aware popover / transform-origin.)
- **Dialog open: "grow or rise."** Both pass. Fade alone and the big zoom don't. My proposal, not yet confirmed: *grow* for centred dialogs (the same language as menus, things grow from where they come from), *rise* for bottom sheets and mobile, where the surface comes from the bottom edge.
- **Toasts: "pile + fan out."** Toasts stack into a compact pile (newest in front, two peeking behind) and fan out into a list on hover. This matches his agentic-toasts bookmark and Sonner.

## In progress: `comparisons/05-process-narration.html`

The scene is one deploy card ("Deploying acme-webapp") running five steps in about 8 seconds: install 812 packages, run 214 tests (dot grid, an earned visualization), build 46 routes, upload 1,284 files, assign the domain. Displayed times are scaled ×9 so they read like a real 1m 10s deploy. Steps open and close with his settled motion. Defaults for the questions that aren't being tested: step trail, snapping numbers, elapsed time, quiet finish. One quality changes per question:
1. **How much it tells you:** spinner only / current step only / step trail / full log.
2. **Changing numbers:** snap / count up (240ms tween) / roll (odometer digits, like the OTP bookmark).
3. **Time:** nothing / elapsed / elapsed plus time left / elapsed versus usual ("usually 1m 26s", the phrasing from his toast bookmark).
4. **Completion moment (signature):** nothing / quiet (the check scales in, the header morphs) / rim light (a light runs once around the card edge, border-beam style) / light wash (a soft colour band sweeps across, distortion-wave lite) / celebrate (confetti, the "wrong" end).
5. **Failure (3 tests fail):** quiet (red mark, error line, inline Retry) / red pulse (the failed row flushes red once, plus a red rim sweep) / shake / alarm (the card turns red).

### Reactions to 05

- **How much it tells you: "current step or step trail."** Both pass. Spinner-only (too little) and the full log (too much) don't. My proposed context rule, not yet confirmed: **compact surfaces show the current step** (a toast, a sidebar row, a status pill), and **focused surfaces show the step trail** (a task's own card or page). This matches his bookmarks: the toasts are compact, the agent trail and RAG pipeline are focused.
- **Numbers: "snap, maybe roll in calmer scenarios than the demo."** Counters that update often snap to the new value. Rolling digits are kept for calm, single, prominent numbers that change rarely (a balance, a headline stat), where the roll can be enjoyed rather than becoming noise. Count-up tweens weren't chosen.
- **Time: "any could be correct depending on the nature of the app. in this specific example, elapsed."** What the time line says is a **per-project dial**: nothing, elapsed, time left, or versus usual. Elapsed is the default for developer-style tasks.
- **Completion: "quiet."** A check settles in and the header morphs to the done state. No rim light, wash or confetti on an ordinary deploy finishing.
- **Failure: "quiet."** A red status mark, the specific error line and an inline Retry. No pulse, shake or alarm. Failure is shown with information, not drama.

### What 05 changes about signature moments

He confirmed claim 6 ("light marks a change"), but given the choice, he picked *quiet* for a deploy finishing. So signature light is rarer than an everyday completion. My read, to check with him: light belongs only where the moment is **rare or the system is acting on his behalf in real time**. Examples: money moving (the waves bookmark fires on "Sent"), first-time milestones, and AI listening or thinking states (the dictation and voice bookmarks). Routine success, even important success, stays quiet.

## In progress: `comparisons/06-signature-light.html`

A sorting page with eight real moments, each switchable between Quiet and Light, with replay:
- **Moments that happen once** (light plays once):
  - link copied (trivial)
  - deploy live (routine)
  - payment sent (money; wash plus rim)
  - first launch (once per project; wash plus rim)
- **States that last** (light stays while the state lasts):
  - AI thinking (a soft multi-hue glow rising from the bottom edge, like the dictation bookmark)
  - listening (a glowing voice strip, like the voice bookmark)
  - something exposed (a red beam travelling the path, like the access-map bookmark)
  - waiting on you (a soft amber breathing edge)

The question: which moments keep their light?

### Reactions to 06 (read from his toggles on the page)

- **Light:** payment sent, first launch, AI thinking, listening, something exposed.
- **Quiet:** link copied, deploy live, waiting on you.

## Settled: where signature light belongs (my synthesis of 05 and 06)

Light is a signature, not feedback. It appears in exactly three kinds of moment:
1. **Rare, consequential completions.** Money moved, a first-ever launch. Light plays once (a wash plus a rim sweep) and leaves. Routine or trivial completions, such as deploys, copies and saves, stay quiet even when they matter.
2. **The system is alive on your behalf, right now.** Thinking, listening. Light is ambient for exactly as long as the state lasts, then fades as the result arrives.
3. **A standing danger.** Something is exposed or open that shouldn't be. Light (a red beam or path) persists until it's fixed.

**What stays quiet, and why it's telling:**
- *Failures* (05, Q5) stay quiet. A failure is information about something that already happened, so it's shown with the error and a Retry.
- An *exposure* gets light because it's a live, ongoing risk.
- *Waiting on you* stays quiet. Asking for his attention gets a status chip, not a glowing nag.

So light marks things that are **precious, alive or dangerous**, never things that are routine, past or asking.

## Still to explore after this

Press, hover and focus feel. Menu, popover and dialog open/close. Toast entry and stacking. Loading and progress for long-running work (process narration). Where signature light moments fire and how. Reduced-motion behaviour.
