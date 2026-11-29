# Iconography

## Landed

- **Icons say what a thing is. A small status picture says how far along it is, and it's used with restraint.** Claim 3 of the first read: *"I do like visual illustrations of status, but not necessarily in place of icons."* In Q4 of `comparisons/01-claim3-split.html` he picked B, icon plus status picture (my own idea): *"B, but used with restraint."* Pictures replacing icons (C, the toast style from his bookmarks) and icons alone (A) weren't chosen. The status pictures in question are dot grids, step dots and mini bar charts, which I call **data glyphs**. The term for showing quantity in a word-sized graphic is **sparkline**, from Edward Tufte.

- **A visualization is earned by the concept, not by the row's state.** In Q6 (every row / unfinished rows / running row only), Jackson rejected the framing: *"I think it's more about what concepts earn a visualization vs the state the rows are in."* Confirmed (*"yeah, agreed"*), including that the picture stays after the thing finishes. The rule: a thing gets a status picture when it has a **quantity, a sequence or a comparison** inside it that the picture shows faster than the words. Examples: a test run (count plus a pass/fail mix, as a dot grid), a deploy (ordered stages and where it stopped, as step dots), context or storage use (fill against a limit, as a bar), build time against usual (comparison bars). Binary events, such as a merged PR, a paid invoice or a shared file, have nothing inside them to picture, so they get an icon and a status mark only. The related term is Tufte's **data-ink ratio**: every mark should carry information.

- **Icon weight: thin.** In the whole-page check (`comparisons/11-whole-page.html`, icon weight) he picked "Thin": outline icons at about a 1.15 stroke on a 16px grid, with round caps and joins. Not regular (1.4), medium or bold. This matches the light, precise feel of Geist at regular weight.

## Open

- Confirm the "earned by the concept" rule above, especially whether the picture stays after the thing finishes (e.g. a finished test run keeps its dot grid because the pass/fail mix is still information).
- Icon style (stroke weight, filled or outlined, size relative to text) hasn't been explored.
