# Copy tone

## Landed (from earlier sessions)

- **No reference apps for writing.** *"I can't think of any examples of apps but I'll know this when I see it."* So copy is tested only by showing options.
- **Observed in his bookmarks** (hypothesis, not yet confirmed): terse, specific and comparative. Examples: "52s, usually 1m 26s", "Context almost full · 184k of 200k", "Needs you", "Deploy failed · Migrate timed out".
- **Related, from motion:** failures are shown with *information* (the specific error plus an inline Retry), not drama.

## In progress: `comparisons/08-copy-tone.html`

The scene has seven moments in his settled style: an empty state, an error, a success toast, a destructive confirmation, a limit warning, progress, and a form with a field error and a Save button.
1. **Voice:** plain (complete, conventional product sentences) / terse (numbers-first fragments, the bookmark voice) / warm (friendly and reassuring) / witty (jokes and emoji, the "wrong" end).
2. **Error depth** (on the terse voice): what / what plus why / what, why and what to do next.
3. **Casing:** sentence case / Title Case.

## Jackson's reactions

- **Q1, voice: "I like all of terse better except the destructive confirmation. I like plain's there."**
  - Everyday copy is **terse**: facts first, short fragments, specific numbers, comparisons where useful ("2m 4s, usually 2m 40s", "5,400 of 6,000 · resets in 9 days").
  - **Destructive confirmations switch to plain, complete sentences** that spell out the consequence. Plain's dialog: title "Remove Lena Brandt from this project?", body "Lena will lose access to acme-webapp immediately. Their deployments and comments will be kept.", buttons "Cancel" and "Remove member".
  - My reading of the principle: **the more it costs to get wrong, the more words it earns.** The destructive button names its verb *and* its object ("Remove member"), so the click is unambiguous. (Term: proportional verbosity.)
  - Warm and witty were rejected. No emoji, no jokes, no reassurance padding.
- **Q2, error depth: "what, why, what to do next (if applicable)."** Errors say what happened, why, and the next step when there is one: "Migration timed out after 30s. Retry, or raise the timeout in Settings → Functions." When there's no useful next step, stop at why. Never a bare "Something went wrong". (Term: actionable errors.)
- **Q3, casing: "sentence case."** Titles, buttons, menu items and labels all use sentence case.

## Settled: copy principles

1. Terse by default: facts first, numbers specific, fragments allowed, a comparison when it adds meaning.
2. The more it costs to get wrong, the more words it earns. Destructive confirmations use complete sentences that name the consequence. The confirm button names verb plus object.
3. Errors explain what, why, and the next step if there is one.
4. Sentence case everywhere.
5. No jokes, no emoji, no cheerleading. The interface is calm and factual, like its surfaces.
