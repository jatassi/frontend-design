# Building a screen with @jatassi/kit

Read this file first. It covers setup, how the system works and the rules every screen follows. [`components.md`](components.md) has every export with its props and an example. [`recipes.md`](recipes.md) has whole screens to copy from.

Every import in these docs is from `@jatassi/kit`, `@jatassi/kit/features` or `@jatassi/kit/styles.css`. Nothing else in the package is public.

## Setup

The package README has a minimal app that does all of this. Each step below prevents a failure that is easy to miss, because the page still renders.

| Step | Without it |
| --- | --- |
| Set `"moduleResolution": "bundler"` in `tsconfig.json`. | With `"node"`, TypeScript ignores the package's `exports` and cannot find `@jatassi/kit/features`. With `"node16"` or `"nodenext"`, the declaration files' extensionless imports do not resolve and every kit type is lost. |
| Self-host Geist and Geist Mono, for example with `@import "@fontsource-variable/geist"` and `@import "@fontsource-variable/geist-mono"` at the top of your CSS. To use another family, set `--font` and `--mono` on `:root` in `@layer app`. | Text falls back to the system UI face. Painted artwork waits up to 1.5 s for the first family in `--font`, then sets its titles in the fallback face. The kit never loads a font from another origin, so a Content Security Policy of `default-src 'self'` holds. |
| Import `@jatassi/kit/styles.css` before your own CSS, and put your CSS in `@layer app`. With Tailwind 4, import `@jatassi/kit/tailwind.css` in its place (see [Tailwind](#tailwind)). | The kit declares the layer order `ui-sdk, reset, tokens, kit, app, reduce`. If your stylesheet loads first, `app` becomes the lowest layer, and the kit's reset and component rules beat yours whatever their specificity. For example, `button { background: none }` in the reset wins over your `.my-button` class. |
| Set `data-theme` on `<html>` and call `configureStage({ theme })` with the same theme, before the first render and on every change. | The attribute switches the CSS tokens. The call switches the colour field, the colour of light and the edge strips. With only one of them, a light page sits on a dark field, or the reverse. |
| Render `<StageCanvas />` before your content, and give the element that holds your content `position: relative; z-index: 1`. | The field is a `position: fixed` canvas at `z-index: 0`. It paints over content that is not positioned, so you see the field and no page. `StageCanvas` also writes the `data-motion`, `data-transparency`, `data-device` and `data-stage` attributes on `<html>` that the CSS reads. |
| Put `data-role="panel"` on the element that holds the page. | The page has no surface. Content sits straight on the field, with no tint and no hairline, and trays paint their own tones instead of lifting the panel. |
| Render `<Toasts />` once, near the root. | `toast()` queues toasts that nothing shows. |
| Call `registerArtwork(id, recipe)` at module load, before anything renders that `id`. | `Poster`, `Artwork` and `useAmbient` find no recipe. A poster shows a grey title card and the field stays neutral. The failed lookup is cached, so registering the recipe later does not repaint them. |
| Add `<meta name="theme-color">` to `index.html` and render `<EdgeStrips />` once, if the app runs on phones. | Optional. `EdgeStrips` paints 1 px strips at the top and bottom edges in the field's colour and writes that colour into the meta tag, so the browser's own bars match the field. It does nothing to the meta tag if the tag is missing. |

## How the system works

### Layers

`styles.css` puts every rule in a named layer, in this order: `ui-sdk, reset, tokens, kit, app, reduce`. A later layer wins over an earlier one whatever the selectors' specificity.

- Write your CSS inside `@layer app { ... }`. It then beats every kit rule without `!important` or specificity tricks.
- `reduce` comes last. When reduced motion is on, it sets every transition and CSS animation to 0 ms with `!important`, your own included.
- Style your own elements with your own class names and the kit's tokens. The kit's class names (`k-*`, `wk-*`, `jr-*` and so on) are internal and can change between releases.

### Materials

A surface gets its material from its `data-role` attribute. Kit components set their own roles, the shells included.

| `data-role` | Material | Set by | Use it for |
| --- | --- | --- | --- |
| `panel` | The panel tone at 75% over the field, so a quarter of the field's colour shows through, and a hairline. | `InsetPanel`, or you | The one surface that holds the page. On desktop, the inset panel beside the sidebar. |
| `float` | Frost: the overlay tone at 70% over a 12 px blur, with a hairline and a soft halo. | `MenuContent`, `PopoverContent`, `Select`, `Autocomplete`, `CommandPalette` on desktop | Anything that floats over the page and closes again. For your own float, set `data-role="float"`, `border-radius: var(--r-menu)` and a 4 px padding. |
| `toast` | Frost. | `Toasts` | Toasts only. |
| `dialog` | Frost, over a dimming scrim. | `DialogContent`, `AlertDialogContent` | Focused tasks and confirmations. |
| `sheet` | Frost. | `SheetContent`, `CommandPalette` on phones | Detail that belongs beside the page: right edge on desktop, bottom on phones. |
| `tooltip` | The solid overlay tone, a hairline and the halo. No frost. | `Tooltip` | Tooltips only. |
| `m-topbar`, `m-tabbar` | Frost over the ground tone, with a hairline on the inner edge. | `PhoneTopBar`, `TabBar` | The phone top bar and tab bar. |

Everything else is solid. A `Tray` inside the panel lifts the panel with a white or black overlay (`--lift-band`, `--lift-content`) instead of painting its own tone, so it keeps the panel's tint. With reduced transparency, frost turns solid and the panel stops letting the field through.

### Tokens

Use these custom properties for your own elements. Each colour token has a dark and a light value, picked by `data-theme`.

- **Surfaces, lowest to highest.** `--ground` (behind everything), `--panel`, `--band` (tray headers and section bands), `--content` (rows and cards), `--overlay` (floats). `--well` is one step below its surface, for recessed inputs.
- **Text.** `--text` for primary words, `--muted` for secondary lines, labels, hints and meta. `--faint` is never for words a person must read. It misses 4.5:1 on panels and floats, so it colours only icons, hairlines, decorative marks and disabled text.
- **Lines and fills.** `--line` is the hairline on the page, `--line-float` the hairline on floats. `--hover` is the hover fill, `--btn2` and `--btn2h` the secondary fill and its hover. `--halo` is the shadow under floats, `--scrim` the dimming behind dialogs. `--focus` and `--focus-ring` draw the focus ring.
- **Ink.** `--ink` is the text colour as a fill for the primary action, `--on-ink` is text on it, `--ink-hover` its hover.
- **Status.** `--ok`, `--bad`, `--run` (running and warning), `--info`, each with a tint for its mark's background: `--ok-t`, `--bad-t`, `--run-t`, `--info-t`. Words in a status colour use its text tone, `--ok-text`, `--bad-text`, `--run-text` or `--info-text`, which keeps 4.5:1 on every surface and on its tint. `--bad-solid` is the solid danger fill and `--on-bad` the text on it.
- **Radius.** `--r-pill` (999 px) for things you act on. `--r-surface` and `--r-card` (10 px) for page surfaces, `--r-menu` (8 px), `--r-dialog` (12 px), `--r-toast` (10 px), `--r-field` and `--r-tooltip` (6 px), and `--r-slab` (12 px) for a phone page slab.
- **Type.** `--font` (Geist, or Geist Variable from Fontsource), `--mono` (Geist Mono, or Geist Mono Variable). Artwork titles are set in `--font` too. Sizes `--fs-chip` 11 px, `--fs-small` 12 px, `--fs-label` 12.5 px, `--fs-body` 13 px, `--fs-dialog-title` 15 px, `--fs-title` 20 px, `--fs-large-title` 28 px for a phone page title. Weights `--fw-body` 400, `--fw-strong` 500, `--fw-title` 600. `--track-title` and `--track-large-title` are the only letter spacing. The body already uses tabular figures.
- **Spacing.** `--row` 52 px and `--row-compact` 42 px, `--gap` 16 px, `--page-pad-x` 32 px, `--page-pad-y` 28 px, `--section-gap` 28 px, `--content-max` 1200 px, `--content-narrow` 880 px for settings pages, `--topbar-h` 52 px, `--sidebar-w` 208 px, `--rail-w` 56 px for a collapsed sidebar, `--panel-inset` 8 px.
- **Phone.** `--m-bar-h` 44 px, `--m-tabbar-h` 49 px, `--m-gutter` 16 px, and `--safe-top`, `--safe-bottom`, `--safe-left`, `--safe-right` for the safe-area insets.
- **Motion.** `--ease` is the ease-out curve for movement and `--ease-fade` (`ease`) is for opacity. `--t-state` 220 ms for a state change, `--t-big` 350 ms for a big move, `--t-press` 160 ms, `--t-label` 160 ms for text that fades, `--t-menu-in` and `--t-menu-out` 160 and 110 ms, `--t-dialog-in` and `--t-dialog-out` 220 and 150 ms, `--t-toast` 340 ms. `--press-scale` is 0.97.

Three attributes give your own elements the kit's feedback:

- `data-press` scales the element to `--press-scale` while it is pressed.
- `data-hover="fill"` gives it the `--hover` fill and `--text` colour on hover, with no transition. `data-hover="text"` changes only the colour.
- `data-flip-key` marks a child of a `useFlipList` container. See [`components.md`](components.md#usefliplist).

### Tailwind

`@jatassi/kit/tailwind.css` is the entry for an app styled with Tailwind 4. It needs `tailwindcss` 4.3 or later and its Vite plugin in the app, and it replaces `@jatassi/kit/styles.css`, which it includes. Import it once, first:

```css
@import "@jatassi/kit/tailwind.css";
```

- **One layer order.** `theme, ui-sdk, reset, tokens, base, kit, components, app, utilities, reduce`. Utilities beat kit rules and your `@layer app` CSS, and `reduce` still comes last. Write no layer statement of your own.
- **No preflight.** The kit's reset is the only one. Tailwind's default palette, fonts, type scale, weights, letter spacing, radii, shadows and easings are cleared, so a utility names a kit token or nothing. Spacing, breakpoints and the rest of Tailwind's theme stay.
- **`phone:`** applies under `[data-device="phone"]`, which `StageCanvas` writes on `<html>`: `hidden phone:block`. It follows `configureStage({ overrides: { device } })`, which a width breakpoint does not.
- **Plain CSS.** The kit's components do not use Tailwind, and the kit works without it.
- The theme variables read the tokens at the element, so they follow `data-theme` and any token you override in `@layer app`.
- **`text-faint`** is never for words a person must read. Use `text-muted` for secondary words, and keep `text-faint` for icons and disabled text.

| Token | Utilities |
| --- | --- |
| `--ground`, `--panel`, `--band`, `--content`, `--overlay`, `--well`, `--lift-band`, `--lift-content` | `bg-ground`, `bg-panel`, `bg-band`, `bg-content`, `bg-overlay`, `bg-well`, `bg-lift-band`, `bg-lift-content` |
| `--text`, `--muted`, `--faint` | `text-text`, `text-muted`, `text-faint` |
| `--line`, `--line-float` | `border-line`, `border-line-float`, `divide-line` |
| `--hover`, `--btn2`, `--btn2h`, `--scrim`, `--skel`, `--switch-off` | `bg-hover`, `bg-btn2`, `bg-btn2h`, `bg-scrim`, `bg-skel`, `bg-switch-off` |
| `--ink`, `--on-ink`, `--ink-hover` | `bg-ink`, `text-on-ink`, `hover:bg-ink-hover` |
| `--ok`, `--bad`, `--run`, `--info`, `--bad-solid`, `--on-bad` | `text-ok`, `bg-bad-solid`, `text-on-bad` and the rest, with any colour utility |
| `--ok-text`, `--bad-text`, `--run-text`, `--info-text` | `text-ok-text`, `text-bad-text`, `text-run-text`, `text-info-text` |
| `--ok-t`, `--bad-t`, `--run-t`, `--info-t` | `bg-ok-t`, `bg-bad-t`, `bg-run-t`, `bg-info-t` |
| `--focus`, `--focus-ring` | `outline-focus`, `ring-focus-ring` |
| Every colour token above | Any colour utility: `bg-`, `text-`, `border-`, `outline-`, `ring-`, `fill-`, `stroke-`, `from-` and so on |
| `--font`, `--mono` | `font-sans`, `font-mono` |
| `--fs-chip` to `--fs-large-title` | `text-chip`, `text-small`, `text-label`, `text-body` (with `--lh-body`), `text-dialog-title`, `text-title`, `text-large-title` (each title with its letter spacing) |
| `--fw-body`, `--fw-strong`, `--fw-title` | `font-body`, `font-strong`, `font-title` |
| `--lh-body`, `--track-title`, `--track-large-title` | `leading-body`, `tracking-title`, `tracking-large-title` |
| `--r-surface`, `--r-card`, `--r-menu`, `--r-dialog`, `--r-toast`, `--r-field`, `--r-tooltip`, `--r-slab`, `--r-pill` | `rounded-surface`, `rounded-card`, `rounded-menu`, `rounded-dialog`, `rounded-toast`, `rounded-field`, `rounded-tooltip`, `rounded-slab`, `rounded-pill` |
| `--halo` | `shadow-halo` |
| `--ease`, `--ease-fade` | `ease-kit`, `ease-kit-fade` |
| `--row`, `--row-compact`, `--gap`, `--page-pad-x`, `--page-pad-y`, `--section-gap` | `h-row`, `h-row-compact`, `gap-gap`, `px-page-x`, `py-page-y`, `gap-section`, and any spacing utility with those names |
| `--topbar-h`, `--sidebar-w`, `--rail-w`, `--panel-inset` | `h-topbar`, `w-sidebar`, `w-rail`, `p-inset` |
| `--m-bar-h`, `--m-tabbar-h`, `--m-gutter` | `h-m-bar`, `h-m-tabbar`, `px-m-gutter` |
| `--safe-top`, `--safe-bottom`, `--safe-left`, `--safe-right` | `pt-safe-top`, `pb-safe-bottom`, `pl-safe-left`, `pr-safe-right` |
| `--content-max`, `--content-narrow` | `max-w-content`, `max-w-narrow` |
| `--t-*`, `--press-scale`, `--icon-stroke` | No theme key. Use the variable: `duration-(--t-state)`, `scale-(--press-scale)`. |

### Status colour

Colour on the page means status and nothing else. The kit's `Status` type names the states:

| `Status` | Colour | Means |
| --- | --- | --- |
| `ok` | `--ok`, green | Done, healthy, met. |
| `bad` | `--bad`, red | Failed, at risk, destructive. |
| `run` | `--run`, amber | Running now. `StatusMark` shows a spinner. |
| `warn` | `--run`, amber | Needs attention soon, such as a limit close to full. |
| `info` | `--info`, blue | Neutral information, such as converting. |
| `wait` | none | Queued or not started. A faint ring. |

`StatusMark` and `Chip` take these values. `StepTrail` has its own `done`, `running`, `failed` and `waiting`. `toast` takes `ok`, `bad`, `run` and `info`. `Progress` takes the tones `ink`, `warn` and `bad`. For your own mark, use the status token as the mark's colour and its `-t` tint as the background. For your own status words, use its `-text` tone. Never use a status colour on a surface, a row, a button that is not destructive, or text that has no status.

### The colour field and artwork

`<StageCanvas />` paints a field of colour behind the page. With WebGL2 it renders on the GPU. Without WebGL2, or after a lost context, it paints and blurs a small bitmap on the CPU once per palette change, and the browser only scales it. It is neutral until something claims it.

- `useAmbient(source)` claims the field for as long as the calling component is mounted. Pass `{ kind: "artwork", id }` to tint it with a Work's artwork, or `{ kind: "neutral" }`. When several components claim it, the one mounted last wins. A claim with `failed: true` shows the neutral field, so a failed Work never colours the page.
- When the claim changes, the field glides to the new colour in 1100 ms (300 ms with reduced motion). On release, `returnDelay` holds the old colour for that many milliseconds first, which stops the field flickering as the pointer crosses gaps between items.
- Artwork is an image or a painted recipe. `imageArtwork(src)` names an image URL from the page's origin, or one served with CORS. `registerArtwork(artworkId("..."), recipe)` stores a recipe of layers (sky, glow, disc, ridges, water and others, typed by `ArtRecipe`) and a title. `Artwork` and `Poster` crop the image or paint the recipe at the size they are shown, and the field samples its colours from the backdrop crop, so a poster tints the field the way a recipe does. `artworkSettled()` waits for images to load as well as for recipes to paint.
- An id with no recipe, or an image that fails to load, shows a grey title card from the title. `art: null` in a view does the same.

### Light

Light is the signature material, and it is rare. There are two kinds:

- **`precious`** plays once, for about 2.6 s, when `active` turns from `false` to `true`. Use it for a rare, consequential completion, such as a first pairing. A precious `Light` that mounts with `active` already `true` does not play, so mount it inactive and flip it at the moment.
- **`alive`** stays on while `active` is `true` and fades when it turns `false`. Use it while the system acts for the user right now, such as a search streaming results.

`<Light kind active>` wraps the element that emits. A source moves along the rim of its host. `follow` takes a CSS selector, and the source glides to the element it matches, searched inside the host's nearest `data-role` ancestor. The colour comes from `colour`, or from the field's current tint.

Light paints receivers: elements with a `data-rx` attribute near the host. Kit components are receivers already: `Tray`, `StandaloneCard`, `MenuContent`, `PopoverContent` and `SheetContent` are `card`, `TrayRow` is `row`, `Button` is `raised` and `Chip` is `chip`. Mark your own elements with one of these values:

| `data-rx` | Response |
| --- | --- |
| `card` | A rim and a soft wash across the surface. |
| `row` | A wash and a hairline along the top edge. |
| `raised` | A rim and a small highlight, for buttons. |
| `chip` | A rim and a small highlight, for chips. |
| `ground` | A wide wash on the page itself. The sample puts it on each page's root element. |
| `text` | A soft glow around the text, in the dark theme only. |

With reduced motion, light uses short fades.

### Desktop and phone

The kit decides the device from `phoneQuery`, `(max-width: 720px)`. `useEnv().device` returns `"desktop"` or `"phone"` and re-renders when it changes. `StageCanvas` writes the same value as `data-device` on `<html>`.

These adapt on their own:

- `Sheet` opens from the right edge on desktop and from the bottom on phones, with snap points at 55% and full height.
- `Menu` and `Select` open as popovers on desktop and as bottom sheets on small touch screens.
- Every bottom sheet is as tall as its content, up to the screen's height less the top safe area, and scrolls inside past that. A short menu, confirm or form takes only the room it needs and never fills the screen.
- `CommandPalette` is a float on desktop and a full sheet on phones.
- Action buttons inside `JourneyRow` and `RequestRow` are `sm` on desktop and `md` on phones.
- On a touch screen, buttons of either size, icon buttons, segmented items, switches, checkboxes, radios and their labels take taps across at least 44 px without growing. A `JourneyRow` or `RequestRow` with a link opens from a tap anywhere on the row.
- A `SeasonSection` matrix is a table on desktop and one card per episode on phones.
- `Stats` drops to two columns, and light reaches less far.

`Dialog` and `AlertDialog` stay centred on every screen. On a phone, put a dialog's task or confirm in a `Sheet` instead, with the same title, words and buttons.

The shells are components. See [Shell](components.md#shell):

- **Desktop.** `DesktopShell`: a slim `TopBar` on the ground (`--topbar-h`) with the brand, search and status, a `Sidebar` of the current object's pages (`--sidebar-w`, collapsing to `--rail-w`), and the page in one `InsetPanel` with `data-role="panel"`, `--r-surface` corners and a `--panel-inset` margin. The panel scrolls, not the window, and caps the content at `--content-max`.
- **Phone.** `PhoneShell`: a `PhoneTopBar` with `data-role="m-topbar"` and a `TabBar` with `data-role="m-tabbar"`, both fixed and padded by the safe-area tokens. The window scrolls. The page title sits on the ground at `--fs-large-title`, and content uses `--m-gutter` at the sides.

### Reduced motion and transparency

`StageCanvas` reads `prefers-reduced-motion` and `prefers-reduced-transparency`, and `configureStage({ theme, overrides })` can force either. You do not need to handle them in kit components. For your own motion, use CSS transitions with the motion tokens, and the `reduce` layer turns them off. A Web Animations API call (`element.animate`) is not covered, so check `useEnv().reduceMotion` and use a short opacity fade instead.

## Rules for composing screens

These rules come from Jackson's taste profile, `taste/profile.md` in the [frontend-design repo](https://github.com/jatassi/frontend-design/blob/main/taste/profile.md), which has the reasons and the full text. The components already follow the rules about their own look and motion. These are the rules a screen follows when it puts components together.

### Colour and actions

- Colour is status only. Surfaces, rows, text and controls stay neutral. No category colours, no tinted rows, no brand colour on buttons or links.
- One primary action per view: `Button variant="ink"`. Every other button is `secondary` (the default) or `ghost`.
- A destructive trigger is `danger`. `danger-solid` is only for the confirm button inside an `AlertDialog`, and that dialog's cancel button comes first.
- Non-destructive confirmations use `ink` for the confirm.

### Shape and containment

- Pills are for things you act on: buttons, filter chips, segmented controls, nav items, toggles. Use `--r-pill`.
- Rounded rectangles hold content: fields, selects, cards, sections, menus, dialogs, toasts. Use the matching `--r-*` token.
- When one rounded surface sits inside another, the inner radius is the outer radius minus the padding between them.
- Collections (lists, feeds, tables, forms) sit in a `Tray`: a header band with a title and a count, rows flush below, an optional footer. Rows are `TrayRow`, about 52 px tall.
- A collection of hundreds of rows, such as a season of a long-running show, renders only the rows in view. `Table` and `SeasonSection` take a window from a virtualiser you run and keep each row's place in the whole for assistive technology.
- Summary numbers sit flat on the page in `Stats`. The page header (title, one status line, actions) is flat too.
- A surface that meets the page gets a hairline. A surface nested in another is separated by tone only. Only floats get a halo. No hard borders, and no stacked shadows.
- `StandaloneCard` is for one widget alone on open space. Never put it inside the page panel or a float.
- A feature that comes in a card and a plain variant goes by where it sits. `PairingCard`'s `card` variant sits alone on open space. Its `plain` variant sits inside a `DialogContent`, a `SheetContent` or a float, which give it its surface and title, and never straight on the page panel.
- Dense inside, generous outside: put a lot of precise information in one contained object, with open space around it.

### Type

- Geist only, at the `--fs-*` sizes, with weights 400, 500 and 600. No serif, and no bold jumps for hierarchy.
- Sentence case for titles, buttons, menu items and labels.
- Keep tabular figures on for anything that counts, so numbers do not shift as they change.

### Running work, completion and failure

- Running work reports itself with live, specific numbers: "Downloading 42% · 14.2 GB · 3 min left". Never a bare spinner. `Spinner` is hidden from screen readers, so put the words next to it.
- In a compact place (a row, a chip, a toast), show only the current step. In a focused view, show a `StepTrail`.
- Live counters snap to new values. `LiveNumber` does that.
- A quantity, a sequence or a comparison earns a small picture (`StageTrack`, `EpisodeStrip`, `Meter`) next to its icon or words. A binary event (saved, merged, copied) gets none.
- Completion is quiet: a mark settles and the text changes to the done state.
- Failure is quiet too: a red mark, the specific error and an inline retry. No shakes, pulses or alarms.
- A standing risk, such as something exposed that should not be, or something that should be reachable and is not, gets the problem's status, the specific fact and the fix. `ExposureRoute` is the pattern, and its `state` says which reading applies.

### Light

- Light only for the two moments in [Light](#light): precious and alive.
- Never light for routine success, for something that already happened, for a request for attention, or for danger.

### Motion for your own elements

- One object changes shape instead of being swapped: use `Button` with `morphKey` or `pendingLabel`, `MorphText`, and `useFlipList` for lists. Never cut or crossfade where the same object could morph.
- State changes take `--t-state` on `--ease`, up to `--t-big` for big moves. Opacity uses `--ease-fade`. No springs, no bounce, and nothing near 600 ms.
- Hover is instant. Use `data-hover`, or set the hover colour without a transition. Presses use `data-press`.
- Items that arrive together ripple, about 30 ms apart. `useFlipList` does it for its children.

### Copy

The kit says nothing of its own. Every word a component shows, and every accessible name it sets, comes from your props: a view, a `label`, or a feature's `copy`. Your app's writing rules apply to all of it. Where your repo has a WRITING.md, it wins over this section.

- Terse by default, with facts first and specific numbers. Labels, buttons, headings and status lines may be fragments, with parts joined with " · ": "Import failed · No video file".
- Messages are whole sentences with their articles and verbs: "The import failed. The download has no video file."
- Errors say what happened, why, and what to do next when there is something to do. Never "Something went wrong".
- The more it costs to get wrong, the more words it earns. A destructive confirmation uses plain, full sentences that name the consequence. Its button names the verb and the object: "Remove member", never "Remove".
- Sentence case. No jokes, no emoji, no cheering.
- A technical term a person may not know goes in a `Term` with its definition, which opens on hover, focus and tap.
