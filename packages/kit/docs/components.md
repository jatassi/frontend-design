# Component index

Every export of `@jatassi/kit` and `@jatassi/kit/features`, grouped by job. Each entry gives the import, what it is for, the props that matter and one example. Read [`guide.md`](guide.md) first for setup and the rules.

Many primitives wrap a UI SDK component and pass its props through. For those, the entry names the UI SDK component, and its page in `node_modules/@ui-sdk/react/docs/components/` describes behaviour, keyboard handling, controlled state and every prop. The kit adds the look, and the props listed here.

Every `*Props` type named below is exported from the same entry as its component.

## Shell

The frame around every page: on desktop a top bar, a sidebar and the inset panel, on phones a top bar and a tab bar. Pick one with `useEnv().device`. The shells bring their own layout, materials and motion. You fill their slots, and every word in them comes from your props.

### DesktopShell, TopBar, Sidebar and InsetPanel

```ts
import {
  DesktopShell, InsetPanel, Sidebar, SidebarGroup, SidebarItem, SidebarSeparator, SidebarToggle, TopBar, TopBarSearch,
  type DesktopShellProps, type InsetPanelProps, type SidebarItemProps, type SidebarProps, type SidebarToggleProps, type TopBarProps, type TopBarSearchProps,
} from "@jatassi/kit";
```

`DesktopShell` fills the window: `topBar` across the top on the ground, then `sidebar` beside its `children`, which is an `InsetPanel`. `collapsed` narrows the sidebar from `--sidebar-w` to the `--rail-w` rail, fades the labels and shows each item's name as a tooltip. The window never scrolls; the panel does.

- `TopBar` is the slim bar on the ground, `--topbar-h` tall. `brand` sits at the left, `search` at the right, and `children` after it: status words, a bell, the page's main action. `search` goes in a slot 300px wide that narrows when the bar runs out of room. A `TopBarSearch` or a field of your own, such as an `Autocomplete`, fills it.
- `TopBarSearch` is the well that opens your command palette. It takes a `label`, an optional `shortcut` (a `Kbd`) and the button's props.
- `Sidebar` is the column of the current object's pages, a `nav` named by `label`. Its `children` are `SidebarGroup` lists, with a `SidebarSeparator` between groups. `foot` sits below the nav and does not scroll with it, for a `SidebarToggle` and an account menu.
- `SidebarItem` is one page: `icon`, `label` and `render`, the link element (a router link). `current` marks it as the current page when `render` does not set `aria-current` itself. `trailing` shows after the label (a count), `mark` sits on the icon in the rail only, `tooltip` replaces the label in the rail's tooltip, `backdrop` paints behind the item (a progress fill), and `nested` indents it under its parent. Put a parent's children in a nested `SidebarGroup` as its `children`.
- `SidebarToggle` collapses and expands the sidebar. Pass the `label` for the state it switches to.
- `InsetPanel` is the page's one surface, with `data-role="panel"`, `--r-surface` corners and a `--panel-inset` margin. Its `children` are the page's `main`, which scrolls inside it, capped at `--content-max` and padded by the page tokens. `banner` sits above the scroll, `aside` in a column to the right of it that scrolls on its own, and every other prop goes to the scrolling element, such as a `ref` for a virtual list. The scrolling element is in the tab order, so a keyboard can scroll it when nothing inside has focus (pass `tabIndex={-1}` to take it out).

```tsx
import { useState, type ReactNode } from "react";
import { DesktopShell, InsetPanel, Kbd, Sidebar, SidebarGroup, SidebarItem, SidebarToggle, TopBar, TopBarSearch } from "@jatassi/kit";

export function Desktop({ openSearch, children }: { openSearch: () => void; children: ReactNode }): ReactNode {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <DesktopShell
      collapsed={collapsed}
      topBar={<TopBar brand="SlipStream" search={<TopBarSearch label="Search" shortcut={<Kbd>⌘K</Kbd>} onClick={openSearch} />} />}
      sidebar={
        <Sidebar label="Main" foot={<SidebarToggle label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)} />}>
          <SidebarGroup>
            <SidebarItem icon="home" label="Home" current render={<a href="#/" />} />
            <SidebarItem icon="library" label="Library" render={<a href="#/library" />} />
          </SidebarGroup>
        </Sidebar>
      }
    >
      <InsetPanel>{children}</InsetPanel>
    </DesktopShell>
  );
}
```

### PhoneShell, PhoneTopBar and TabBar

```ts
import {
  PhoneBack, PhoneBarButton, PhoneShell, PhoneTopBar, TabBar, TabBarItem,
  type PhoneBackProps, type PhoneBarButtonProps, type PhoneShellProps, type PhoneTopBarProps, type TabBarItemProps, type TabBarProps,
} from "@jatassi/kit";
```

`PhoneShell` puts `topBar` and `tabBar` over the page, both fixed and padded by the safe-area tokens, and its `children` in a `main` that scrolls with the window. The page pads its own content: `--safe-top` plus `--m-bar-h` at the top, `--m-gutter` at the sides and `--m-tabbar-h` plus `--safe-bottom` at the bottom.

- `PhoneTopBar` is clear over the large title and turns to frost with the page's `title` in the middle when `compact` is true, as the large title scrolls under it. A pushed page that shows its own title at the top, such as a `WorkHero`, works the same way: set `compact` once that title scrolls under the bar, so the title never shows twice. Set `compact` from the start only on a pushed page with no title of its own. `start` holds a `PhoneBack`, `end` holds `PhoneBarButton`s and other small controls. The title is hidden from screen readers until `compact`.
- `PhoneBack` is the back link, a chevron and the `label` of the page it returns to, with `render` for the link element.
- `PhoneBarButton` is a round icon button for the bar, named by `label`.
- `TabBar` is the frosted bar of the main pages, a `nav` named by `label`. `current` is the index of the current tab, where the pill sits; leave it out when no tab is current. `hidden` slides it away, for a pushed page.
- `TabBarItem` is one tab: `icon`, `label` and `render`, the link or button. `badge` shows a count on the icon, `backdrop` paints behind it, and `current` marks it when `render` does not.

```tsx
import type { ReactNode } from "react";
import { PhoneBack, PhoneBarButton, PhoneShell, PhoneTopBar, TabBar, TabBarItem } from "@jatassi/kit";

export function Phone({ title, compact, openSearch, children }: { title: string; compact: boolean; openSearch: () => void; children: ReactNode }): ReactNode {
  return (
    <PhoneShell
      topBar={
        <PhoneTopBar
          title={title}
          compact={compact}
          start={<PhoneBack label="Library" render={<a href="#/library" />} />}
          end={<PhoneBarButton icon="search" label="Search" onClick={openSearch} />}
        />
      }
      tabBar={
        <TabBar label="Tabs" current={1}>
          <TabBarItem icon="home" label="Home" render={<a href="#/" />} />
          <TabBarItem icon="library" label="Library" current badge="3" render={<a href="#/library" />} />
          <TabBarItem icon="more" label="More" render={<button type="button" />} />
        </TabBar>
      }
    >
      {children}
    </PhoneShell>
  );
}
```

## Page structure

### Tray and TrayRow

```ts
import { Tray, TrayRow, type TrayProps } from "@jatassi/kit";
```

A `Tray` holds one collection: a header band with a title and a count, a flush body, and an optional footer band. `TrayRow` is one row in it: a flex row about 52 px tall, with a hairline between rows and an instant hover fill. Put a list, a feed, a table or a form in a tray.

- `title`: the tray's name, which also names the tray as a region. `lead`: a node before the title, such as an icon.
- `id`: the tray's id, for a link that scrolls to it.
- `count`: shown as a count chip after the title.
- `actions`: nodes at the right end of the header, such as a small button.
- `footer`: a band below the rows, for a selection count or paging.
- `TrayRow` takes any `div` attribute, `data-*` included, so a row can carry `data-flip-key` for `useFlipList`, and a `ref`.

```tsx
import type { ReactNode } from "react";
import { Button, Chip, StatusMark, Tray, TrayRow } from "@jatassi/kit";

export function TrayExample(): ReactNode {
  return (
    <Tray title="Indexers" count={2} actions={<Button size="sm">Add indexer</Button>} footer="Searched 4 min ago">
      <TrayRow>
        <StatusMark status="ok" shape="dot" />
        <b>Northwind</b>
        <Chip>412 results</Chip>
      </TrayRow>
      <TrayRow>
        <StatusMark status="warn" shape="dot" />
        <b>Harbour</b>
        <Chip status="warn">98 of 100 calls today</Chip>
      </TrayRow>
    </Tray>
  );
}
```

### Stats

```ts
import { Stats, type Stat } from "@jatassi/kit";
```

A band of summary numbers that sits flat on the page, with a hairline between neighbours. Each `Stat` has a 12 px `label`, a 20 px `value` and an optional muted `fact` line. Below 720 px it drops to two columns.

```tsx
import type { ReactNode } from "react";
import { LiveNumber, Stats } from "@jatassi/kit";

export function StatsExample(): ReactNode {
  return (
    <Stats
      items={[
        { label: "Works", value: <LiveNumber value={1284} />, fact: "36 wanted" },
        { label: "Downloading", value: "3", fact: "41 MB/s" },
        { label: "Disk", value: "71%", fact: "2.1 TB free" },
      ]}
    />
  );
}
```

### Table

```ts
import { sortRows, Table, tableTracks, type SortDirection, type TableColumn, type TableColumns, type TableLayout, type TableProps, type TableRowProps, type TableSelection, type TableSort, type TableSpan } from "@jatassi/kit";
```

A dense table of rows in the kit's look, for a list too wide for `TrayRow`. Put it in a `Tray` as the tray's body. Every string it shows comes from you.

- `columns` is a typed table of `TableColumn`: `id`, `header`, `cell(row)`, an optional grid track `width` (`minmax(0, 1fr)` by default), `align` (`"end"` for numbers) and `compare`, which makes the header a sort button.
- `label` is the table's accessible name. `rowKey` gives each row a stable key.
- `sort` and `onSortChange` are controlled. The table never reorders `rows`. Pass `sortRows(rows, columns, sort)`, so a virtual list can sort everything before it windows it. A header press sorts its column ascending, then descending.
- `selection` adds a checkbox column: `selected` (a set of row keys), `onSelectedChange`, `rowLabel(row)` and `allLabel` for the checkboxes' accessible names, and `all`, the keys the select-all box covers when `rows` is only a window of them.
- `layout` (`TableLayout`) is `{ kind: "rows" }` by default: every row lays out the column tracks on its own. `{ kind: "subgrid" }` makes the table a subgrid of its parent, so tables under one grid share tracks sized to their widest cell. Give the parent `display: grid` and `grid-template-columns: tableTracks(columns)`. `{ kind: "virtual", height, count }` is for a virtualiser you run: the body is `height` pixels tall, each row is placed at the top for you to move with `rowProps`, and the table announces `count` rows. Give each row its `aria-rowindex` in `rowProps`, counting the header row as 1, so a screen reader knows where the window sits.
- `rowProps(row, index)` returns attributes for a row's `tr` (`TableRowProps`): a `ref` to measure it, a `style` to place it, an `id` to link to it.
- `bodyRef` is the `tbody`, so a virtualiser can measure where the rows start.
- `span` (`TableSpan`) lets a row say one thing across columns: when `cell(row)` isn't `null`, the row shows it in one cell from column `from` to the last column, in place of those columns' cells.

```tsx
import { useState, type ReactNode } from "react";
import { sortRows, Table, Tray, type TableColumns, type TableSort } from "@jatassi/kit";

interface Torrent {
  id: string;
  name: string;
  size: number;
  state: string;
}

const columns: TableColumns<Torrent> = [
  { id: "name", header: "Name", cell: (t) => t.name, width: "minmax(0, 3fr)", compare: (a, b) => a.name.localeCompare(b.name) },
  { id: "state", header: "State", cell: (t) => t.state },
  { id: "size", header: "Size", cell: (t) => `${t.size} GB`, width: "88px", align: "end", compare: (a, b) => a.size - b.size },
];

export function TableExample({ torrents }: { torrents: readonly Torrent[] }): ReactNode {
  const [sort, setSort] = useState<TableSort | null>({ column: "name", direction: "ascending" });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  return (
    <Tray title="Torrents" count={torrents.length}>
      <Table
        label="Torrents"
        columns={columns}
        rows={sortRows(torrents, columns, sort)}
        rowKey={(t) => t.id}
        sort={sort}
        onSortChange={setSort}
        selection={{ selected, onSelectedChange: setSelected, rowLabel: (t) => `Select ${t.name}`, allLabel: "Select all torrents" }}
      />
    </Tray>
  );
}
```

Two tables that share columns, and a virtual body:

```tsx
import type { ReactNode } from "react";
import { Table, tableTracks, type SortDirection, type TableColumn, type TableColumns, type TableLayout, type TableProps, type TableRowProps, type TableSelection } from "@jatassi/kit";

interface Line {
  id: string;
  text: string;
  at: number;
}

const text: TableColumn<Line> = { id: "text", header: "Line", cell: (l) => l.text };
const columns: TableColumns<Line> = [text, { id: "at", header: "At", cell: (l) => l.at, width: "max-content", align: "end" }];

export const newestFirst: SortDirection = "descending";

export function SharedColumns({ today, earlier }: { today: readonly Line[]; earlier: readonly Line[] }): ReactNode {
  const shared: TableLayout = { kind: "subgrid" };
  return (
    <div style={{ display: "grid", gridTemplateColumns: tableTracks(columns) }}>
      <Table label="Today" columns={columns} rows={today} rowKey={(l) => l.id} layout={shared} />
      <Table label="Earlier" columns={columns} rows={earlier} rowKey={(l) => l.id} layout={shared} />
    </div>
  );
}

export function VirtualBody({ window, total, rowHeight, selection }: { window: readonly { line: Line; index: number }[]; total: number; rowHeight: number; selection?: TableSelection<Line> }): ReactNode {
  const place = (_: Line, i: number): TableRowProps => {
    const at = window[i]?.index ?? 0;
    return { style: { transform: `translateY(${at * rowHeight}px)` }, "aria-rowindex": at + 2, "data-index": String(at) };
  };
  const props: TableProps<Line> = {
    label: "Log",
    columns,
    rows: window.map((w) => w.line),
    rowKey: (l) => l.id,
    layout: { kind: "virtual", height: total * rowHeight, count: total },
    rowProps: place,
    selection,
  };
  return <Table {...props} />;
}
```

### Facts

```ts
import { Facts, type Fact, type FactsProps } from "@jatassi/kit";
```

Label and value rows as a `dl`, with the labels lined up down the list and an optional `action` at the end of a row. `items` is a list of `Fact`: `label`, `value` and `action`, each a node you pass. On phones each label sits over its value.

```tsx
import type { ReactNode } from "react";
import { Button, Facts, type Fact } from "@jatassi/kit";

export function FactsExample({ onRename }: { onRename: () => void }): ReactNode {
  const items: readonly Fact[] = [
    { label: "Name", value: "Basement NAS", action: <Button size="sm" variant="ghost" onClick={onRename}>Rename</Button> },
    { label: "Address", value: "10.0.4.12:8080" },
    { label: "Free", value: "2.1 TB of 8 TB" },
  ];
  return <Facts items={items} />;
}
```

### EmptyState

```ts
import { EmptyState, type EmptyStateProps } from "@jatassi/kit";
```

The body of an empty collection, centred in its container: a neutral icon tile, a terse `title`, one line as `children` that says how to start, and one `action`, usually an ink `Button`. `icon` takes an `IconName`.

```tsx
import type { ReactNode } from "react";
import { Button, EmptyState, Tray } from "@jatassi/kit";

export function EmptyStateExample(): ReactNode {
  return (
    <Tray title="Jobs" count={0}>
      <EmptyState icon="activity" title="Nothing moving" action={<Button variant="ink">Search wanted</Button>}>
        Grabs, imports and conversions show up here while they run.
      </EmptyState>
    </Tray>
  );
}
```

### StandaloneCard

```ts
import { StandaloneCard, type StandaloneCardProps } from "@jatassi/kit";
```

A card with a band rim around an inner content card, for one widget alone on open space, such as a pairing card. Never put it inside the page panel: a rim inside a panel reads as boxes in boxes. Props: `title`, `count`, `className`, `children`.

```tsx
import type { ReactNode } from "react";
import { StandaloneCard } from "@jatassi/kit";

export function StandaloneCardExample(): ReactNode {
  return (
    <StandaloneCard title="Status" count="All systems">
      <p style={{ padding: 16 }}>3 Nodes online · last check 12 s ago</p>
    </StandaloneCard>
  );
}
```

### ScrollArea

```ts
import { ScrollArea, type ScrollAreaProps } from "@jatassi/kit";
```

A scrolling region with the kit's thin scrollbar. Wraps UI SDK `ScrollArea` (`scroll-area.md`). `maxHeight` takes pixels or any CSS length. Give it an `aria-label` when it holds a list.

```tsx
import type { ReactNode } from "react";
import { ScrollArea, TrayRow } from "@jatassi/kit";

export function ScrollAreaExample({ lines }: { lines: readonly string[] }): ReactNode {
  return (
    <ScrollArea maxHeight={240} aria-label="Import log">
      {lines.map((line, i) => (
        <TrayRow key={i}>{line}</TrayRow>
      ))}
    </ScrollArea>
  );
}
```

### Collapsible, CollapsibleTrigger and CollapsiblePanel

```ts
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@jatassi/kit";
```

A panel that opens and closes in place, with a chevron on its trigger. Wraps UI SDK `Collapsible` (`collapsible.md`): `Collapsible` is passed through unchanged and takes `open`, `defaultOpen` and `onOpenChange`. `CollapsibleTrigger` adds the chevron. `CollapsiblePanel` animates its height.

```tsx
import type { ReactNode } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@jatassi/kit";

export function CollapsibleExample(): ReactNode {
  return (
    <Collapsible>
      <CollapsibleTrigger>4 Releases below your cutoff</CollapsibleTrigger>
      <CollapsiblePanel>
        <p>Low.Tide.Country.2023.720p.WEB · 2.1 GB</p>
      </CollapsiblePanel>
    </Collapsible>
  );
}
```

### Tabs, TabsList, Tab and TabsPanel

```ts
import { Tab, Tabs, TabsList, TabsPanel } from "@jatassi/kit";
```

Text tabs on a hairline with a sliding ink underline, for views within one page. Page navigation belongs in the sidebar, not in tabs. Wraps UI SDK `Tabs` (`tabs.md`): `Tabs` takes `value`, `defaultValue` and `onValueChange`, and each `Tab` pairs with the `TabsPanel` of the same `value`.

```tsx
import type { ReactNode } from "react";
import { Tab, Tabs, TabsList, TabsPanel } from "@jatassi/kit";

export function TabsExample(): ReactNode {
  return (
    <Tabs defaultValue="files">
      <TabsList>
        <Tab value="files">Files</Tab>
        <Tab value="history">History</Tab>
      </TabsList>
      <TabsPanel value="files">2 files · 14.2 GB</TabsPanel>
      <TabsPanel value="history">Imported 3 days ago</TabsPanel>
    </Tabs>
  );
}
```

## Actions

### Button and IconButton

```ts
import { Button, IconButton, type ButtonProps, type ButtonSize, type ButtonVariant, type IconButtonProps } from "@jatassi/kit";
```

A pill button. Wraps UI SDK `Button` (`button.md`) and takes its props, `onClick` and `disabled` included.

- `variant` (`ButtonVariant`): `ink` for the one primary action in a view, `secondary` (the default), `ghost`, `danger` for a destructive trigger, and `danger-solid` only for the confirm inside a destructive `AlertDialog`.
- `size` (`ButtonSize`): `md` (30 px, the default) or `sm` (26 px).
- `icon`: an `IconName` before the label. `lead`: any node in its place.
- When `onClick` returns a promise and `pendingLabel` is set, the same button shows a spinner and `pendingLabel` until the promise settles, and its width morphs between the two labels.
- `morphKey`: change it to morph the button's width when the label is not a plain string.

`IconButton` is a round icon-only button. `icon` and `label` are required, and `label` becomes its accessible name.

```tsx
import type { ReactNode } from "react";
import { Button, IconButton } from "@jatassi/kit";

export function ButtonExample({ search }: { search: () => Promise<void> }): ReactNode {
  return (
    <>
      <Button variant="ink" icon="search" pendingLabel="Searching" onClick={search}>
        Search
      </Button>
      <Button variant="ghost">Skip</Button>
      <IconButton icon="more" label="More actions" />
    </>
  );
}
```

### Segmented

```ts
import { Segmented, type SegmentedOption, type SegmentedProps } from "@jatassi/kit";
```

A pill track with a sliding raised pill, for modes, views and the theme switch. Wraps UI SDK `SegmentedControl` (`segmented-control.md`). `options` is a list of `SegmentedOption` with `value`, `label` and `disabled`. `value`, `defaultValue` and `onValueChange` are typed by the option values. `size` is `md` or `sm`. Give it an `aria-label`.

```tsx
import { useState, type ReactNode } from "react";
import { Segmented } from "@jatassi/kit";

type Show = "all" | "wanted" | "met";

export function SegmentedExample(): ReactNode {
  const [show, setShow] = useState<Show>("all");
  return (
    <Segmented
      size="sm"
      aria-label="Show"
      value={show}
      onValueChange={setShow}
      options={[
        { value: "all", label: "All" },
        { value: "wanted", label: "Wanted" },
        { value: "met", label: "Met" },
      ]}
    />
  );
}
```

### Menu

```ts
import {
  Menu, MenuCheckboxItem, MenuContent, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger,
  type MenuCheckboxItemProps, type MenuItemProps,
} from "@jatassi/kit";
```

A frosted menu that grows from its trigger. Wraps UI SDK `Menu` (`menu.md`), whose page covers submenus, shortcuts and controlled state.

- `Menu` defaults `presentation` to `"auto"`: a popover on desktop and a bottom sheet on small touch screens. A long menu's sheet stops below the top of the screen and scrolls inside. Handle choices with `onAction={(value) => ...}`.
- `MenuTrigger` and `MenuGroup` are UI SDK's own. Give `MenuTrigger` a `render` element, usually a `Button` or `IconButton`.
- `MenuContent` is the float, 6 px from the trigger. It takes UI SDK's `side` and `align`.
- `MenuItem` takes a `value` and an optional `icon`. `MenuCheckboxItem` takes `checked` and `onCheckedChange` and shows a check.
- Either item takes `description`, a muted second line that wraps. It is the item's accessible description, and the first line stays its name. With `disabled`, the item dims and takes no press, and its description can say why.
- `MenuGroupLabel` heads a `MenuGroup`. `MenuSeparator` divides items. Put a destructive item last, below a separator.
- `MenuContextTrigger` wraps an area that opens the menu on right-click or long press.

```tsx
import type { ReactNode } from "react";
import { IconButton, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@jatassi/kit";

export function MenuExample({ run }: { run: (action: string) => void }): ReactNode {
  return (
    <Menu onAction={run}>
      <MenuTrigger render={<IconButton icon="more" label="Actions" />} />
      <MenuContent align="end">
        <MenuItem value="search" icon="search">
          Search now
        </MenuItem>
        <MenuItem value="refresh" icon="retry">
          Refresh metadata
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="remove" icon="trash">
          Remove from library
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
```

### Popover

```ts
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@jatassi/kit";
```

A frosted float anchored to a trigger, for a short form or a detail. Wraps UI SDK `Popover` (`popover.md`). `Popover` is UI SDK's root with the kit's `container`, and `PopoverTrigger` and `PopoverClose` are UI SDK's own. `PopoverContent` is the float, 6 px from the trigger, and takes `side` and `align`. `PopoverTitle` and `PopoverDescription` set the type. `PopoverClose` closes the popover it sits in, and takes a `render` element like the trigger.

```tsx
import type { ReactNode } from "react";
import { Button, Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@jatassi/kit";

export function PopoverExample({ onDeny }: { onDeny: () => void }): ReactNode {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost">Deny</Button>} />
      <PopoverContent side="bottom" align="end">
        <PopoverTitle>Deny Low Tide Country</PopoverTitle>
        <PopoverDescription>Ana sees the reason with the request.</PopoverDescription>
        <PopoverClose render={<Button size="sm">Cancel</Button>} />
        <PopoverClose
          render={
            <Button size="sm" variant="ink" onClick={onDeny}>
              Deny request
            </Button>
          }
        />
      </PopoverContent>
    </Popover>
  );
}
```

## Forms

### Field, Input and Textarea

```ts
import { Field, Input, Textarea, type FieldProps, type InputProps } from "@jatassi/kit";
```

`Field` labels one control and shows its help or its error. Wraps UI SDK `Field` (`field.md`), which connects the label, the description and the error to the control.

- `label`: shown above the control. `help`: a muted line below it.
- `error`: replaces `help`, turns the control's hairline red and marks it invalid. Write it as an actionable message.
- `Input` wraps UI SDK `Input` (`input.md`). `icon` adds an `IconName` at the start and `end` adds a node at the end.
- `Textarea` wraps UI SDK `Textarea` (`textarea.md`).

```tsx
import type { ReactNode } from "react";
import { Field, Input } from "@jatassi/kit";

export function FieldExample({ error }: { error?: string }): ReactNode {
  return (
    <Field label="Indexer URL" help="The address Prowlarr shows for this indexer." error={error}>
      <Input icon="link" placeholder="https://" />
    </Field>
  );
}
```

### Checkbox

```ts
import { Checkbox, type CheckboxProps } from "@jatassi/kit";
```

An ink checkbox. Wraps UI SDK `Checkbox` (`checkbox.md`): `checked`, `defaultChecked`, `onCheckedChange` and `indeterminate` behave as documented there. With `children`, it renders as a label beside the box, and a tap on the label toggles it. Without them, give it an `aria-label`. `size="lg"` draws a 24px box, a whole pointer target for a box with no label, such as one laid over a card. On a touch screen the box and its label take taps across 44 px.

```tsx
import type { ReactNode } from "react";
import { Checkbox } from "@jatassi/kit";

export function CheckboxExample({ on, set }: { on: boolean; set: (on: boolean) => void }): ReactNode {
  return (
    <Checkbox checked={on} onCheckedChange={(next) => set(next === true)}>
      Prefer freeleech
    </Checkbox>
  );
}
```

### Radio and RadioGroup

```ts
import { Radio, RadioGroup, type RadioProps } from "@jatassi/kit";
```

Ink radio buttons. Wrap UI SDK `RadioGroup` and `Radio` (`radio.md`). The group takes `value`, `defaultValue` and `onValueChange`. Each `Radio` takes a `value` and its label as `children`.

```tsx
import type { ReactNode } from "react";
import { Radio, RadioGroup } from "@jatassi/kit";

export function RadioExample(): ReactNode {
  return (
    <RadioGroup defaultValue="best" aria-label="Upgrade policy">
      <Radio value="best">Upgrade to the best Release</Radio>
      <Radio value="first">Keep the first Release that meets the cutoff</Radio>
    </RadioGroup>
  );
}
```

### Switch

```ts
import { Switch, type SwitchProps } from "@jatassi/kit";
```

An ink switch for a setting that applies at once. Wraps UI SDK `Switch` (`switch.md`): `checked`, `defaultChecked` and `onCheckedChange`. With `children`, the label sits on the left and the switch on the right.

```tsx
import type { ReactNode } from "react";
import { Switch } from "@jatassi/kit";

export function SwitchExample({ on, set }: { on: boolean; set: (on: boolean) => void }): ReactNode {
  return (
    <Switch checked={on} onCheckedChange={set}>
      Monitor new seasons
    </Switch>
  );
}
```

### Select

```ts
import { Select, type SelectOption, type SelectProps } from "@jatassi/kit";
```

A rounded trigger that opens a frosted list. Wraps UI SDK `Select` (`select.md`) with `presentation="auto"`, so it opens as a sheet on small touch screens, and a long list's sheet stops below the top of the screen and scrolls inside. `options` is a list of `SelectOption` with `value`, `label`, `disabled` and `leading`, a mark or icon shown before the label in the list and on the trigger. `leading` is hidden from assistive tech, so the label stays the option's name: put a state the mark shows in the label too, or in the field's description. `description` is a muted second line under the label in the list, the option's accessible description, and the trigger still shows the label alone. Consecutive options with the same `group` sit under that group's heading. `value`, `defaultValue` and `onValueChange` are typed by the option values. `placeholder` shows while nothing is chosen, and the kit has no default for it. `label` is the trigger's accessible name when no `Field` labels it.

```tsx
import type { ReactNode } from "react";
import { Field, Select } from "@jatassi/kit";

type Profile = "any" | "hd" | "uhd";

export function SelectExample({ onChange }: { onChange: (p: Profile) => void }): ReactNode {
  return (
    <Field label="Quality profile">
      <Select<Profile>
        defaultValue="hd"
        onValueChange={onChange}
        options={[
          { value: "any", label: "Any" },
          { value: "hd", label: "HD 1080p" },
          { value: "uhd", label: "Ultra HD" },
        ]}
      />
    </Field>
  );
}
```

### Autocomplete

```ts
import { Autocomplete, type AutocompleteGroup, type AutocompleteProps, type AutocompleteRow } from "@jatassi/kit";
```

A search field that suggests rows in labelled groups as someone types, such as Works ready to watch above Works to request. Wraps UI SDK `Autocomplete` (`autocomplete.md`) with `filter={false}`: the caller's groups are the results, already found for the text. The text is the value, so a pick never changes it.

- `label` names the field, and `placeholder` shows while it is empty. The kit has no default for either.
- `value` and `onValueChange` hold the text.
- `groups` (`AutocompleteGroup[]`), in order: a `key`, a `label`, `rows` and an optional `note` under the rows, such as why some results are missing. A group with no rows and a note still shows its label and note. The suggestions open only while a group has a row or a note, and the field's description reads every note.
- A row (`AutocompleteRow`) is a `key` (unique in its group), a `title`, a `meta` line under it, a `tag` at the end, such as the row's state, and `art`, a small poster.
- `onPick(row)` runs when a row is chosen by a click or Enter. `onSubmit()` runs on Enter with no row highlighted. Escape closes the suggestions and keeps the text.
- `fills`: `"float"` opens a float under the field. `"page"` does the same on desktop and fills the screen under the field on a phone, for a field that is the page's own search.

```tsx
import { useState, type ReactNode } from "react";
import { Autocomplete, type AutocompleteGroup } from "@jatassi/kit";

const groups: AutocompleteGroup[] = [
  { key: "ready", label: "Ready to watch", rows: [{ key: "violet", title: "Violet Hour", meta: "2024 · Movie", tag: "Ready to watch", art: null }] },
  {
    key: "request",
    label: "Request",
    rows: [{ key: "harbour", title: "Harbour Weather", meta: "2022 · Series", tag: "Request", art: null }],
    note: "Some results are missing because the metadata source isn't responding.",
  },
];

export function AutocompleteExample({ open, search }: { open: (key: string) => void; search: (text: string) => void }): ReactNode {
  const [text, setText] = useState("");
  return (
    <Autocomplete
      label="Search"
      placeholder="Search"
      value={text}
      onValueChange={setText}
      groups={text.trim().length >= 2 ? groups : []}
      onPick={(row) => open(row.key)}
      onSubmit={() => search(text.trim())}
      fills="float"
    />
  );
}
```

## Status and progress

### StatusMark

```ts
import { StatusMark, type Status, type StatusMarkProps } from "@jatassi/kit";
```

The small coloured mark that carries a status. `status` is a `Status`: `ok` (a check), `bad` (a cross), `warn` (an exclamation), `info`, `run` (a spinner) or `wait` (a faint ring). `shape="dot"` draws an 8 px dot instead. `size` defaults to 18. With `label`, the mark is announced as an image with that name. Without it, the mark is hidden from screen readers, so put the status in words beside it.

```tsx
import type { ReactNode } from "react";
import { StatusMark } from "@jatassi/kit";

export function StatusMarkExample(): ReactNode {
  return (
    <p>
      <StatusMark status="bad" size={14} /> Import failed · No video file in the download
    </p>
  );
}
```

### Chip and Kbd

```ts
import { Chip, Kbd, type ChipProps } from "@jatassi/kit";
```

`Chip` is a small pill for a fact: a quality, a count, a state. Without `status` it is neutral. With `status` (`ok`, `bad`, `run`, `warn` or `info`) it takes that status's tint and colour, and `dot` adds a coloured dot. `variant="count"` is the count style `Tray` uses. `Kbd` is a keycap for a shortcut.

```tsx
import type { ReactNode } from "react";
import { Chip, Kbd } from "@jatassi/kit";

export function ChipExample(): ReactNode {
  return (
    <>
      <Chip>2160p</Chip>
      <Chip status="run" dot>
        Converting
      </Chip>
      <Kbd>⌘K</Kbd>
    </>
  );
}
```

### Spinner

```ts
import { Spinner, type SpinnerProps } from "@jatassi/kit";
```

The comet spinner, 12 px by default (`size`). It is hidden from screen readers and is never the whole message: put the current step and its numbers beside it.

```tsx
import type { ReactNode } from "react";
import { Spinner } from "@jatassi/kit";

export function SpinnerExample(): ReactNode {
  return (
    <span>
      <Spinner /> Searching 4 Indexers · 2 have responded
    </span>
  );
}
```

### Progress

```ts
import { Progress, type ProgressProps } from "@jatassi/kit";
```

A 6 px bar with an ink fill and a shimmer while it runs. Wraps UI SDK `Progress` (`progress.md`).

- `value` out of `max` (100 by default). `null` means the amount is not known yet.
- `label` on the left and `reading` on the right, above the bar. Without a label, pass `aria-label`.
- `tone`: `ink` (the default), `warn` or `bad`.
- `glide`: how long the fill takes to reach a new value, 1000 ms by default, so a bar fed once a second moves continuously.

```tsx
import type { ReactNode } from "react";
import { Progress } from "@jatassi/kit";

export function ProgressExample({ percent }: { percent: number }): ReactNode {
  return <Progress value={percent} label="Downloading" reading={`${percent}% · 41 MB/s · 3 min left`} />;
}
```

### Meter

```ts
import { Meter, type MeterProps } from "@jatassi/kit";
```

A bar for usage against a limit. Wraps UI SDK `Meter` (`meter.md`). `value`, `max` and `label` are required, and `reading` sits on the right. When `value / max` reaches `warnAt` (0.85 by default), the fill turns amber. `tone` (`ink`, `warn` or `bad`) sets the fill instead, for a state the share can't show, such as a failing disk. Say the limit plainly in `reading`.

```tsx
import type { ReactNode } from "react";
import { Meter } from "@jatassi/kit";

export function MeterExample(): ReactNode {
  return <Meter value={5400} max={6000} label="API calls today" reading="5,400 of 6,000 · resets in 9 h" />;
}
```

### StepTrail

```ts
import { StepTrail, type Step, type StepStatus } from "@jatassi/kit";
```

A trail of steps for a focused view of running work. Each `Step` has an `id`, a `label`, a `status` (`StepStatus`: `done`, `running`, `failed` or `waiting`), an optional `meta` on the right (a duration) and an optional `detail`. The detail opens under a running or failed step and folds away when the step finishes. A changed status settles its mark in.

```tsx
import type { ReactNode } from "react";
import { Button, StepTrail } from "@jatassi/kit";

export function StepTrailExample({ retry }: { retry: () => void }): ReactNode {
  return (
    <StepTrail
      steps={[
        { id: "search", label: "Search", status: "done", meta: "4 s" },
        { id: "download", label: "Download", status: "done", meta: "6 min" },
        {
          id: "import",
          label: "Import",
          status: "failed",
          detail: (
            <>
              <p>No video file in the download. The folder holds 3 .nfo files.</p>
              <Button size="sm" icon="retry" onClick={retry}>
                Retry
              </Button>
            </>
          ),
        },
        { id: "convert", label: "Convert", status: "waiting" },
      ]}
    />
  );
}
```

### LiveNumber

```ts
import { LiveNumber, type LiveNumberProps } from "@jatassi/kit";
```

A number that snaps to each new value, grouped with `en-US` separators unless you pass `format`. Use it for live counters.

```tsx
import type { ReactNode } from "react";
import { LiveNumber } from "@jatassi/kit";

export function LiveNumberExample({ bytes }: { bytes: number }): ReactNode {
  return <LiveNumber value={bytes} format={(n) => `${(n / 1e9).toFixed(1)} GB`} />;
}
```

### Skeleton

```ts
import { Skeleton, type SkeletonProps } from "@jatassi/kit";
```

A loading state cut to the shape of the real content. It is [Skullet](https://skullet.lochie.me) with the kit's timing: it appears only after 150 ms, then gives way to the content row by row. Pass `data` (loading while `null` or `undefined`), a `sample` of the same shape to measure, a `label` for screen readers, and a function as `children` that renders the data. Without `data`, pass `loading` and ordinary children.

```tsx
import type { ReactNode } from "react";
import { Skeleton, TrayRow } from "@jatassi/kit";

interface Release {
  title: string;
  size: string;
}

const sample: readonly Release[] = [
  { title: "Low.Tide.Country.2023.2160p.WEB-DL", size: "14.2 GB" },
  { title: "Low.Tide.Country.2023.1080p.BluRay", size: "9.8 GB" },
];

export function SkeletonExample({ found }: { found: readonly Release[] | undefined }): ReactNode {
  return (
    <Skeleton data={found} sample={sample} label="Searching for Releases">
      {(rows) =>
        rows.map((r) => (
          <TrayRow key={r.title}>
            <b>{r.title}</b>
            <span>{r.size}</span>
          </TrayRow>
        ))
      }
    </Skeleton>
  );
}
```

## Overlays

`Dialog`, `AlertDialog`, `Sheet`, `Popover`, `Menu`, `Select` and `CommandPalette` render their popup into the page's body, in the top layer, so where you place one never changes the page's structure: a sheet placed in a `<ul>` stays out of the list. Pass `container` to render elsewhere, or `null` to render in place. Inside a popup, `--available-height` and `--available-width` are the room it has, and every element in it can read them. As a popup closes, the page takes presses at once.

### Dialog

```ts
import {
  Dialog, DialogActions, DialogBody, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger, type DialogContentProps,
} from "@jatassi/kit";
```

A frosted dialog that grows from the centre over a dimming scrim, for a focused task. It stays centred on every screen, so on a phone put the same task in a `Sheet`, which comes up from the bottom and fits its content. Wraps UI SDK `Dialog` (`dialog.md`). `Dialog` is UI SDK's root with the kit's `container`, and `DialogTrigger` and `DialogClose` are UI SDK's own. `DialogContent` adds the scrim, and its `size` is `md` (420 px) or `wide`. `DialogTitle` and `DialogDescription` set the type. `DialogBody` stacks the content, and `DialogActions` right-aligns the buttons, cancel first.

```tsx
import type { ReactNode } from "react";
import { Button, Dialog, DialogActions, DialogBody, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger, Field, Input } from "@jatassi/kit";

export function DialogExample(): ReactNode {
  return (
    <Dialog>
      <DialogTrigger render={<Button icon="plus">Add root folder</Button>} />
      <DialogContent>
        <DialogTitle>Add root folder</DialogTitle>
        <DialogDescription>SlipStream scans it for Works and imports new files here.</DialogDescription>
        <DialogBody>
          <Field label="Path">
            <Input placeholder="/media/movies" />
          </Field>
        </DialogBody>
        <DialogActions>
          <DialogClose render={<Button>Cancel</Button>} />
          <DialogClose render={<Button variant="ink">Add folder</Button>} />
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
```

### AlertDialog

```ts
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@jatassi/kit";
```

A dialog that asks for a decision and stays open on a click outside. Wraps UI SDK `AlertDialog` (`alert-dialog.md`). Use it for every destructive action: plain full sentences that name the consequence, a cancel button first, and a `danger-solid` confirm that names the verb and the object. Lay out the buttons with `DialogActions`. On a phone, put the confirm in a `Sheet` with the same words and buttons, as with `Dialog`.

```tsx
import type { ReactNode } from "react";
import {
  AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, Button, DialogActions,
} from "@jatassi/kit";

export function AlertDialogExample({ remove }: { remove: () => void }): ReactNode {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="danger">Remove Work</Button>} />
      <AlertDialogContent>
        <AlertDialogTitle>Remove Low Tide Country?</AlertDialogTitle>
        <AlertDialogDescription>SlipStream stops monitoring it and deletes its 2 files, 14.2 GB, from disk. This cannot be undone.</AlertDialogDescription>
        <DialogActions>
          <AlertDialogClose render={<Button>Cancel</Button>} />
          <AlertDialogClose render={<Button variant="danger-solid" onClick={remove}>Remove Work</Button>} />
        </DialogActions>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

### Sheet

```ts
import { Sheet, SheetClose, SheetContent, SheetTrigger, type SheetContentProps, type SheetProps } from "@jatassi/kit";
```

A frosted panel from the edge, for detail that belongs beside the page, and on a phone for a dialog's task or confirm. Wraps UI SDK `Drawer` (`drawer.md`). `Sheet` picks the side: the right edge on desktop, the bottom on phones. A bottom sheet is as tall as its content, up to the screen's height less the top safe area and 12 px, and its body scrolls inside past that. It never stands taller than its content, so a short confirm takes only the room it needs. Its snap points are 55% and full height, capped at its own size, so a sheet shorter than 55% of the screen opens at its full size and one taller opens at 55% and drags up to its full size (override them with `snapPoints` and `defaultSnapPoint`). It takes `open`, `defaultOpen` and `onOpenChange`. `SheetContent` takes a `title`, the `handleLabel` that names the drag handle on phones, an optional `description`, `actions` for the header's right end, the body as `children`, and an optional `foot` for the sheet's own action. The foot stands under the body, outside its scroll, so the body never runs under it. `SheetTrigger` and `SheetClose` take a `render` element.

On a phone, the scrim under a sheet is solid over the tab bar's band, so the tab bar never shows through the sheet's frost. Menus and selects that open as bottom sheets do the same.

On a phone, a sheet moves by scrolling the viewport it sits in. Scrolling an element in it into view with `block: "start"` or `"end"` moves the sheet too, and can close it, so use `block: "nearest"`. A tap lands where the sheet is when the finger lifts, so a test that taps into a sheet waits for it to rest first.

```tsx
import type { ReactNode } from "react";
import { IconButton, Sheet, SheetClose, SheetContent, SheetTrigger } from "@jatassi/kit";

export function SheetExample(): ReactNode {
  return (
    <Sheet>
      <SheetTrigger render={<IconButton icon="info" label="Release details" />} />
      <SheetContent
        title="Low.Tide.Country.2023.2160p.WEB-DL"
        handleLabel="Resize"
        description="Northwind · 14.2 GB · 412 seeders"
        actions={<SheetClose render={<IconButton icon="close" label="Close" size="sm" />} />}
      >
        <p>Meets the cutoff for Ultra HD. Grabbed 3 days ago.</p>
      </SheetContent>
    </Sheet>
  );
}
```

### Tooltip

```ts
import { Tooltip, type TooltipProps } from "@jatassi/kit";
```

A small label on hover or focus. The first one waits 450 ms. One tooltip is shared across the page, so it glides to a neighbour hovered right after, with no delay. `content` is the label, `side` is `top` (the default), `right`, `bottom` or `left`, and `disabled` turns it off, such as for a nav item whose label is visible. `children` must be one element that takes a ref, such as a `Button`. Built on UI SDK `Tooltip` (`tooltip.md`).

```tsx
import type { ReactNode } from "react";
import { IconButton, Tooltip } from "@jatassi/kit";

export function TooltipExample(): ReactNode {
  return (
    <Tooltip content="Search every Indexer now">
      <IconButton icon="search" label="Search" />
    </Tooltip>
  );
}
```

### Term

```ts
import { Term, type TermProps } from "@jatassi/kit";
```

A word that opens what it means, for a technical term a person may not know. The word underlines with a dotted line and is one button. It opens `definition` in a float on hover, on keyboard focus, on tap and on Enter, without taking focus, and carries it as its `aria-description` for screen readers. `children` is the term as it reads: its word, or a `Chip` with its word, whose underline then sits inside the chip. Use `Tooltip` to name a control. Use `Term` to explain a word. Built on `Popover`, so on a phone the definition comes up as a sheet.

```tsx
import type { ReactNode } from "react";
import { Chip, Term } from "@jatassi/kit";

export function TermExample(): ReactNode {
  return (
    <Term definition="Players outside your home can connect to it.">
      <Chip status="ok" dot>
        Reachable
      </Chip>
    </Term>
  );
}
```

### toast and Toasts

```ts
import { toast, Toasts, type ToastSpec, type ToastsProps, type ToastStatus } from "@jatassi/kit";
```

Frosted toasts at the bottom right, or along the top edge on a phone, that pile into a stack and fan out on hover. Built on UI SDK `Toast` (`toast.md`). Render `<Toasts label="Notifications" dismissLabel="Dismiss" />` once near the root: `label` names the region and `dismissLabel` names each close button. Call `toast(spec)` from anywhere. It returns the toast's id, and `toast.dismiss(id)` closes that toast. `clear` keeps that many pixels at the bottom of the window free of the desktop stack while something floats there, such as a bar of actions for picked rows, so the toasts rise above it instead of covering it. A phone's stack sits at the top and ignores it.

- `title`: terse, sentence case. `description`: one fact line.
- `status` (`ToastStatus`): `ok` and `bad` show a status mark, `run` shows a spinner and stays until updated, `info` shows an info icon. Without a status, `icon` picks the icon.
- `action`: one button, `{ label, onAction }`.
- `duration`: 6000 ms by default, and `Infinity` for `run`.
- `id`: calling `toast` again with the same `id` updates that toast in place. Use it to turn a running toast into its result.

```tsx
import type { ReactNode } from "react";
import { Button, toast } from "@jatassi/kit";

export function ToastExample({ search }: { search: () => Promise<number | null> }): ReactNode {
  const run = async (): Promise<void> => {
    const id = toast({ title: "Searching 4 indexers", status: "run" });
    const found = await search();
    if (found === null) toast.dismiss(id);
    else toast({ id, title: `Found ${found} releases`, description: "Best match WEBDL-2160p", status: "ok" });
  };
  return <Button onClick={run}>Search</Button>;
}
```

## Identity

### Avatar

```ts
import { Avatar, type AvatarProps } from "@jatassi/kit";
```

A round avatar that shows `src` once it loads and the initials of `name` until then or if it fails. `size` is the diameter in pixels, 24 by default. Wraps UI SDK `Avatar` (`avatar.md`).

```tsx
import type { ReactNode } from "react";
import { Avatar } from "@jatassi/kit";

export function AvatarExample(): ReactNode {
  return <Avatar name="Ana Lima" size={28} />;
}
```

### Icon

```ts
import { Icon, iconNames, type IconName, type IconProps } from "@jatassi/kit";
```

A thin outline icon on a 16 px grid, drawn in `currentColor`. `name` is an `IconName`, `size` defaults to 16, and `label` makes it an announced image. Without `label` it is hidden from screen readers. `iconNames` lists every name: `home`, `library`, `work`, `nodes`, `kit`, `activity`, `sidebar`, `search`, `more`, `plus`, `close`, `check`, `chevron-down`, `chevron-up`, `chevron-left`, `chevron-right`, `chevron-updown`, `arrow-right`, `external`, `retry`, `play`, `pause`, `copy`, `download`, `trash`, `filter`, `sort`, `sliders`, `swap`, `link`, `lock`, `unlock`, `shield`, `globe`, `signal`, `drive`, `eye`, `user`, `sun`, `moon`, `info`, `alert`, `clock`, `exclamation`, `info-letter`, `pending`, `blocked`, `pencil`, `edit`, `eraser`, `minus`, `minus-circle`, `arrow-up`, `arrow-up-circle`, `upload`, `logout`, `grip`, `queue`, `fit`, `zoom-in`, `zoom-out`, `search-list`, `text`, `code`, `terminal`, `layout`, `layers`, `shapes`, `chart`, `gauge`, `calendar`, `star`, `bell`, `bell-off`, `megaphone`, `mail`, `send`, `rss`, `webhook`, `merge`, `route`, `unlink`, `users`, `fingerprint`, `fingerprint-add`, `folder`, `folder-add`, `folder-link`, `file-import`, `file-export`, `file-upload`, `file-search`, `file-remove`, `task`, `paste`, `book`, `image`, `film`, `tv`, `convert`, `music`, `headphones`, `health`, `plant`, `package`, `cpu`, `usb`, `cloud-off`, `cloud-server` and `restore`.

```tsx
import type { ReactNode } from "react";
import { Icon } from "@jatassi/kit";

export function IconExample(): ReactNode {
  return (
    <span>
      <Icon name="drive" /> 2.1 TB free
    </span>
  );
}
```

## Motion

### MorphText

```ts
import { MorphText, type MorphTextProps } from "@jatassi/kit";
```

A line of text that changes in place: its box morphs to the new width and the new words settle in while the old ones leave. Use it for a status line that updates, such as "Searching" to "Found 2 Releases". `children` must be a string.

```tsx
import type { ReactNode } from "react";
import { MorphText } from "@jatassi/kit";

export function MorphTextExample({ found }: { found: number | null }): ReactNode {
  return <MorphText>{found === null ? "Searching 4 Indexers" : `Found ${found} Releases`}</MorphText>;
}
```

### useFlipList

```ts
import { useFlipList } from "@jatassi/kit";
```

`useFlipList(ref)` animates a list as its children change. Each direct child with a `data-flip-key` glides to its new place, new children rise in with a 30 ms ripple, and removed children fade out where they were. Give the container `position: relative`, because leaving children are drawn there. Keys are shared across every list on the page: an item whose key leaves one list and appears in another glides between them. Prefix keys with the list's name unless you want that.

```tsx
import { useRef, type ReactNode } from "react";
import { TrayRow, useFlipList } from "@jatassi/kit";

export function FlipListExample({ titles }: { titles: readonly string[] }): ReactNode {
  const list = useRef<HTMLDivElement>(null);
  useFlipList(list);
  return (
    <div ref={list} style={{ position: "relative" }}>
      {titles.map((t) => (
        <TrayRow key={t} data-flip-key={`queue:${t}`}>
          {t}
        </TrayRow>
      ))}
    </div>
  );
}
```

## The field, artwork and light

### StageCanvas and configureStage

```ts
import { configureStage, StageCanvas, themes, type EnvOverrides, type StageConfig, type Theme } from "@jatassi/kit";
```

`<StageCanvas />` renders the colour field behind the page and writes `data-stage`, `data-motion`, `data-transparency` and `data-device` on `<html>`. Render it once, before your content. `configureStage(config)` sets the `StageConfig`: the `theme` (`Theme`, `"dark"` or `"light"`, and `themes` lists both) and optional `overrides` (`EnvOverrides`) that force `reduceMotion`, `reduceTransparency`, `device` or `forceMode: "css"` (the CPU field). Call it with the same theme as `data-theme` on `<html>`, before the first render and on every change. Each call replaces the whole config.

```tsx
import type { ReactNode } from "react";
import { configureStage, StageCanvas, themes, type Theme } from "@jatassi/kit";

export const savedTheme = (): Theme => themes.find((t) => t === localStorage.getItem("theme")) ?? "dark";

export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  configureStage({ theme, overrides: { reduceMotion: localStorage.getItem("motion") === "reduce" } });
}

export function Root({ children }: { children: ReactNode }): ReactNode {
  return (
    <>
      <StageCanvas />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </>
  );
}
```

### useEnv and phoneQuery

```ts
import { phoneQuery, useEnv, type Device, type Env, type StageMode } from "@jatassi/kit";
```

`useEnv()` returns the `Env` the kit renders for, and re-renders when it changes: `device` (`Device`, `"desktop"` or `"phone"`), `reduceMotion`, `reduceTransparency` and `mode` (`StageMode`: `"gl"`, `"css"`, or `"lost"` after a lost WebGL context). Overrides from `configureStage` apply. `phoneQuery` is the media query behind `device`, `"(max-width: 720px)"`, for code that runs before React.

```tsx
import type { ReactNode } from "react";
import { phoneQuery, useEnv } from "@jatassi/kit";

export const startsOnPhone = (): boolean => window.matchMedia(phoneQuery).matches;

export function Shell({ desktop, phone }: { desktop: ReactNode; phone: ReactNode }): ReactNode {
  return useEnv().device === "phone" ? phone : desktop;
}
```

### useAmbient and useAmbientPalette

```ts
import { useAmbient, useAmbientPalette, type AmbientOptions, type AmbientSource } from "@jatassi/kit";
```

`useAmbient(source, options)` claims the field's colour while the calling component is mounted. `source` (`AmbientSource`) is `{ kind: "neutral" }` or `{ kind: "artwork", id, failed }`. A failed artwork source shows the neutral field. The claim mounted last wins, and it releases on unmount. `options.returnDelay` (`AmbientOptions`) holds the colour for that many milliseconds after release. `useAmbientPalette()` returns the `Palette` the field shows now.

```tsx
import type { ReactNode } from "react";
import { useAmbient, useAmbientPalette, type ArtworkId } from "@jatassi/kit";

export function WorkPage({ art, failed }: { art: ArtworkId | null; failed: boolean }): ReactNode {
  useAmbient(art ? { kind: "artwork", id: art, failed } : { kind: "neutral" }, { returnDelay: 450 });
  const palette = useAmbientPalette();
  return <p>{palette.colourless ? "Neutral field" : "Tinted by the artwork"}</p>;
}
```

### EdgeStrips

```ts
import { EdgeStrips } from "@jatassi/kit";
```

Two fixed 1 px strips at the top and bottom edges, painted in the field's edge colours, which also set `<meta name="theme-color">` so a phone browser's bars match the field. Render it once beside `StageCanvas`. It changes nothing in the meta tag when `index.html` has none.

```tsx
import type { ReactNode } from "react";
import { EdgeStrips, StageCanvas } from "@jatassi/kit";

export function Backdrop(): ReactNode {
  return (
    <>
      <StageCanvas />
      <EdgeStrips />
    </>
  );
}
```

### registerArtwork, artworkId and imageArtwork

```ts
import { artworkId, imageArtwork, registerArtwork, type ArtKind, type ArtRecipe, type ArtworkId } from "@jatassi/kit";
```

Artwork is an image file or a painted recipe. `imageArtwork(src)` makes an `ArtworkId` for an image URL. The kit loads it with `crossOrigin="anonymous"`, so it must come from the page's origin or be served with CORS. `Artwork` crops it to fill its frame, and the field samples its colours the same way it samples a recipe. An image that fails to load shows a poster's title card. `artworkId(string)` makes an `ArtworkId` for a recipe. `registerArtwork(id, recipe)` stores an `ArtRecipe`: a `title`, a random `seed`, a list of `layers` painted in order, and a `type` block that sets the title's place, size, weight and colour. Layer kinds include `sky` (gradient stops), `glow`, `disc` (a sun or a moon), `ridges`, `water`, `stars`, `fog` and `rain`, and the `ArtRecipe` type lists every kind and field. Colours are `Oklch`. Register at module load, before anything renders the id. An `ArtKind` is `"poster"` (2:3) or `"backdrop"` (16:9).

```ts
import { artworkId, imageArtwork, registerArtwork, type Oklch } from "@jatassi/kit";

const c = (l: number, chroma: number, h: number): Oklch => ({ l, c: chroma, h });

export const lowTide = artworkId("low-tide-country");

registerArtwork(lowTide, {
  title: "Low Tide Country",
  seed: 11,
  layers: [
    { kind: "sky", stops: [[0, c(0.3, 0.035, 150)], [0.55, c(0.78, 0.09, 102)], [1, c(0.4, 0.05, 120)]] },
    { kind: "glow", at: { x: 0.08, y: 0.585 }, r: 0.6, color: c(0.9, 0.09, 95), strength: 0.45, squash: 0.42 },
    { kind: "disc", disc: { kind: "sun", at: { x: 0.08, y: 0.574 }, r: 0.03, color: c(0.97, 0.045, 98), halo: 5, haloColor: c(0.88, 0.1, 95) } },
  ],
  type: { place: "bottom", align: "start", size: 0.112, weight: 600, color: c(0.97, 0.03, 100), lines: ["Low Tide", "Country"] },
});

export const violetHour = imageArtwork("/artwork/violet-hour/poster?size=medium");
```

### Artwork and ArtworkSkeleton

```ts
import { Artwork, ArtworkSkeleton, type ArtworkProps } from "@jatassi/kit";
```

`Artwork` shows an image (an `<img>` cropped to fill) or paints a registered recipe at the size it is shown, once it comes within 320 px of the viewport, with a skeleton while it loads. A poster whose image fails to load becomes a grey title card; a backdrop shows nothing. `id` is the `ArtworkId`, or `null` for a grey title card. `title` is its accessible name and the title card's text. `kind` is `"poster"` (the default) or `"backdrop"`. The element fills its container's width at a 2:3 or 16:9 ratio, with `--art-radius` as its corner radius. `ArtworkSkeleton` is the placeholder alone, for a slot whose Work is not known yet.

```tsx
import type { ReactNode } from "react";
import { Artwork, ArtworkSkeleton, type ArtworkId } from "@jatassi/kit";

export function Cover({ art, title }: { art: ArtworkId | null | undefined; title: string }): ReactNode {
  return <div style={{ width: 120 }}>{art === undefined ? <ArtworkSkeleton /> : <Artwork id={art} title={title} />}</div>;
}
```

### Light

```ts
import { Light, type LightKind, type LightProps } from "@jatassi/kit";
```

Signature light around its children. `kind` (`LightKind`) is `"precious"` or `"alive"`, and `active` switches it. A precious light plays once, for about 2.6 s, when `active` turns from `false` to `true`. It does not play if it mounts already active. An alive light stays on while `active` is `true`. `follow` is a CSS selector that the source glides to. `colour` (`Oklch`) overrides the field's tint. Light paints nearby elements marked with `data-rx`, as [Light in the guide](guide.md#light) describes.

```tsx
import type { ReactNode } from "react";
import { Light, Tray, TrayRow } from "@jatassi/kit";

export function SearchingTray({ searching, results }: { searching: boolean; results: readonly string[] }): ReactNode {
  const last = results.length - 1;
  return (
    <Light kind="alive" active={searching} follow={last >= 0 ? `[data-result="${last}"]` : undefined}>
      <Tray title="Results" count={results.length}>
        {results.map((r, i) => (
          <TrayRow key={r} data-result={String(i)}>
            {r}
          </TrayRow>
        ))}
      </Tray>
    </Light>
  );
}
```

### Colour helpers

```ts
import {
  artworkPalette, lightColour, neutralPalette, oklchCss, peekPalette, samplePixels, type LightColour, type Oklch, type Palette, type Swatch,
} from "@jatassi/kit";
```

Most screens need none of these. They read the colours the field and light use.

- `Oklch` is `{ l, c, h }`. `oklchCss(colour, alpha)` writes it as a CSS `oklch()` string.
- A `Palette` is what the field shows: its `source`, a `key` colour, weighted `swatches` (`Swatch`: `color`, `weight`, `at`), the mean lightness `meanL`, and `colourless` when the art has no real hue. `neutralPalette` is the neutral field's palette.
- `artworkPalette(id)` resolves to an artwork's palette, sampled from its painted backdrop. `peekPalette(id)` returns it if it has already been sampled. `samplePixels(rgba, width, height)` samples a palette from raw pixels.
- `lightColour(source, theme)` returns the `LightColour` (`wash`, `rim`, `hot`) that light takes from a palette or a colour in a theme.

```tsx
import type { ReactNode } from "react";
import { lightColour, oklchCss, useAmbientPalette } from "@jatassi/kit";

export function LightSwatch(): ReactNode {
  const palette = useAmbientPalette();
  const light = lightColour(palette, "dark");
  return <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 999, background: oklchCss(light.rim) }} />;
}
```

### Test helpers

```ts
import { artwork, artworkSettled, freezeLight, lightStats, probeStage, type LightStats, type Point, type StageProbe } from "@jatassi/kit";
```

For screenshot tests and performance checks. The sample's harness exposes them on `window`.

- `artworkSettled()` resolves once every artwork that has started loading or painting is on screen. `artwork(id, kind)` resolves to the cropped or painted `ImageBitmap`.
- `probeStage(points)` returns a `StageProbe`: the field's `mode`, its frame count, whether its transition has `settled`, its lightness on a fixed grid (`samples`) and at each `Point` you pass (`at`).
- `freezeLight(seconds)` stops every light at that many seconds after its latest start, and `freezeLight(null)` lets it run again. `lightStats()` returns `LightStats`: frames, sources, lit receivers and recent script and paint times.

```ts
import { artworkSettled, freezeLight, lightStats, probeStage } from "@jatassi/kit";

export async function readyForShot(): Promise<boolean> {
  await artworkSettled();
  freezeLight(1.2);
  const probe = probeStage([{ x: 40, y: 40 }]);
  return probe.settled && lightStats().frames >= 0;
}
```

## Features

Composites for SlipStream screens, from `@jatassi/kit/features`. Each takes a view: a plain object of display-ready strings and states. Build views from your own data in one function per screen, and keep formatting out of the components. Each entry's view type names every field.

Each feature that says something of its own, such as a button label, a dialog or an accessible name, takes it in a `copy` prop. The kit has no English of its own: every word on screen comes from the view or the copy, so the consumer's copy rules and lints see it. Copy is one constant per feature, and a function where the words take a value. The examples show copy a SlipStream screen might pass.

### JourneyRow

```ts
import { JourneyRow, type JourneyCopy, type JourneyFailure, type JourneyRowProps, type JourneyTone, type JourneyView, type Segment, type SegmentState } from "@jatassi/kit/features";
```

One Grab's journey in a row: the poster, the title and facts, the narrated current step over a stage track, and the Node it runs on. On failure, the same row grows to show the cause with **Search again** and **Blocklist release** actions. Put rows straight in a `Tray`, inside a `useFlipList` container.

- `view` (`JourneyView`): `key`, `title`, `art`, `facts` ("2023 · WEBDL-2160p"), `track` (one `Segment` per stop), `tone` (`JourneyTone`: `run`, `wait`, `failed` or `done`), `step`, `line` (the full narration, starting with the step: "Downloading 42% · ..."), `brief` (a shorter one for narrow rows), `node` (a chip such as "on tower", or `null`), and `failure` (`JourneyFailure` or `null`).
- `step` is a key for the current narration. Change it when the step changes, and the line swaps with a settle. Keep it when only the numbers change.
- A `Segment` has a `stop` name, a `state` (`SegmentState`: `done`, `current`, `ahead`, `skip` or `failed`), `progress` from 0 to 1 for the current stop, `waiting`, and the `tip` its tooltip shows.
- `JourneyFailure` has the `cause`, the time `window`, the `release`, the `indexer` and whether it is `blocklisted`.
- `flipKey` defaults to `view.key`. `onSearchAgain` and `onBlocklist` show the failure actions.
- `href`, `link` or both make the title a link, and the link takes taps and clicks across the whole row. The row's buttons, and on desktop its stage track's tooltips, stay their own targets. `link` is the link element, such as a router's link, so opening the row stays in the app. Its own props win over the kit's, so it can carry its own target, and `href` can be left out. `onOpen` runs when the link is clicked.
- `copy` (`JourneyCopy`): `searchAgain` and `blocklist` (the button labels), `blocklisted` (the chip), `source(release, indexer)` (the failed Release and where it came from), and `confirm` with the blocklist dialog's `title`, `body(release, indexer)` and `cancel`. `release` arrives styled as a Release name.

```tsx
import type { ReactNode } from "react";
import { Tray } from "@jatassi/kit";
import { JourneyRow, type JourneyCopy, type JourneyView } from "@jatassi/kit/features";

export const journeyCopy: JourneyCopy = {
  searchAgain: "Search again",
  blocklist: "Blocklist release",
  blocklisted: "Release blocklisted",
  source: (release, indexer) => <>{release} from {indexer}</>,
  confirm: {
    title: "Blocklist this release?",
    body: (release, indexer) => <>SlipStream won't download {release} from {indexer} again.</>,
    cancel: "Cancel",
  },
};

const downloading: JourneyView = {
  key: "grab-low-tide",
  title: "Low Tide Country",
  art: null,
  facts: "2023 · WEBDL-2160p",
  track: [
    { stop: "Searching", state: "done", progress: 1, waiting: false, tip: "Searching · done" },
    { stop: "Downloading", state: "current", progress: 0.42, waiting: false, tip: "Downloading · 42%" },
    { stop: "Import", state: "ahead", progress: 0, waiting: false, tip: "Import" },
  ],
  tone: "run",
  step: "Downloading:run",
  line: "Downloading 42% · 6.0 of 14.2 GB · 41 MB/s · 3 min left",
  brief: "Downloading 42% · 3 min left",
  node: "on tower",
  failure: null,
};

export function JourneyRowExample(): ReactNode {
  return (
    <Tray title="Jobs" count={1}>
      <JourneyRow view={downloading} copy={journeyCopy} link={<a href="#/work/low-tide-country" />} />
    </Tray>
  );
}
```

### StageTrack

```ts
import { StageTrack, type StageTrackProps } from "@jatassi/kit/features";
```

The stage track alone: one short bar per stop, filled to its progress, with a shimmer on the running one and a tooltip on each. `segments` is a list of `Segment`. Its accessible name is the tip of the failed or current stop.

```tsx
import type { ReactNode } from "react";
import { StageTrack, type Segment } from "@jatassi/kit/features";

export function StageTrackExample({ segments }: { segments: readonly Segment[] }): ReactNode {
  return <StageTrack segments={segments} />;
}
```

### RequestRow

```ts
import { RequestRow, type DecisionCopy, type RequestCopy, type RequestRowProps, type RequestState, type RequestView } from "@jatassi/kit/features";
```

A Request in a row. Pending, it shows who requested it and the limit. Approved, it becomes the Grab's journey. Denied, it shows the reason. It sits in a `Tray` beside `JourneyRow`s. An Admin decides it inline: give `onApprove`, `onDeny` and the decision copy together, and the pending row shows **Deny** (a popover that asks for a reason) and **Approve**. A Member's own row leaves all three out and shows no buttons.

- `view` (`RequestView`): `key`, `title`, `art`, `facts` (what was requested, which takes the widest column and wraps rather than being cut short, so the row grows to fit), `requester`, `asked` ("Requested by Ana · 2 h ago"), `limit` ("Request limit · 3 of 5 this week"), and `state`.
- `state` (`RequestState`): `{ kind: "pending" }`, `{ kind: "approved", journey }` with a `JourneyView`, or `{ kind: "denied", reason }`.
- `copy` (`RequestCopy`): `denied`, the denied state's word. With `onApprove` and `onDeny(reason)` it is `RequestCopy & DecisionCopy`, which adds `approve` and `deny` (the buttons) and `denyForm` with the popover's `title(view)` and `note(view)`, the `reason` field's label and `placeholder`, and the `cancel` and `submit` buttons. The types refuse one without the others.
- `flipKey`, `href`, `link` and `onOpen` work as on `JourneyRow`: the link covers the row, and **Deny** and **Approve** stay their own targets.

```tsx
import type { ReactNode } from "react";
import { RequestRow, type DecisionCopy, type RequestCopy, type RequestView } from "@jatassi/kit/features";

const requestCopy: RequestCopy & DecisionCopy = {
  approve: "Approve",
  deny: "Deny",
  denied: "Denied",
  denyForm: {
    title: (view) => `Deny ${view.title}`,
    note: (view) => `${view.requester} sees the reason with the Request.`,
    reason: "Reason",
    placeholder: "Already in the library in 2160p.",
    cancel: "Cancel",
    submit: "Deny request",
  },
};

const pending: RequestView = {
  key: "req-harbour",
  title: "Harbour Weather",
  art: null,
  facts: "Season 1",
  requester: "Ana Lima",
  asked: "Requested by Ana Lima · 2 h ago",
  limit: "Request limit · 3 of 5 this week",
  state: { kind: "pending" },
};

export function RequestRowExample({ approve, deny }: { approve: () => void; deny: (reason: string) => void }): ReactNode {
  return (
    <>
      <RequestRow view={pending} copy={requestCopy} onApprove={approve} onDeny={deny} />
      <RequestRow view={{ ...pending, asked: "Requested 2 h ago", limit: "Waits for an Admin to approve it" }} copy={{ denied: "Denied" }} />
    </>
  );
}
```

### Poster

```ts
import { Poster, type PosterProps, type PosterView } from "@jatassi/kit/features";
```

A Library poster that is a link, with a mark on the art that says what the Work needs. The mark is a small pie filled to the progress or to the share met, with the percent while something runs. A failed Work shows a red dot and its failure. Hover or focus opens the mark to the full line. A complete Work shows no mark, and nor does one with nothing met and nothing running, so put its state in a caption under the poster and in `label`.

- `view` (`PosterView`): `id`, `title`, `year` (`null` when the year isn't known), `art`, `tone` (`failed`, `downloading`, `importing`, `converting`, `missing` or `complete`), `met` (the share met, 0 to 1), `progress` (0 to 1 while something runs, else `null`), `line` (the full line the mark opens to, such as "Downloading 42%" or "Import failed", or `null`), and `label` (the link's accessible name, which carries the status).
- `href` is the link's target. `onOpen` runs on a plain click.
- `render` is the link element, such as a router's link. Its own props win over the kit's, so it can carry its own `href`, `tabIndex`, key handlers and data attributes, and `href` can be left out.
- `markEdge` is `"top"` (the default) or `"bottom"`. Put the mark on the edge away from the artwork's title. The grey title card for `art: null` has its title at the top.

```tsx
import type { ReactNode } from "react";
import { Poster, type PosterView } from "@jatassi/kit/features";

const view: PosterView = {
  id: "low-tide",
  title: "Low Tide Country",
  year: 2023,
  art: null,
  tone: "downloading",
  met: 0,
  progress: 0.42,
  line: "Downloading 42%",
  label: "Low Tide Country, downloading 42%",
};

export function PosterExample(): ReactNode {
  return (
    <div style={{ width: 140 }}>
      <Poster view={view} href="#/work/low-tide" />
    </div>
  );
}
```

### WorkHero

```ts
import { WorkHero, type ChipTone, type HeroView, type WorkChip, type WorkHeroProps } from "@jatassi/kit/features";
```

The header of a Work page: the poster, the title, a facts line, status chips, the overview and actions. `view` (`HeroView`) has `title`, `facts`, `overview`, `art`, `failed` and `chips`. Each `WorkChip` has a `label` and an optional `tone` (`ChipTone`: `bad`, `run`, `info` or `ok`). `actions` sits below the text. `chipsLabel` names the chips' list, such as "Download status". `titleLevel` sets the title's heading: `2` (the default), `1` when the hero holds the page's heading, or `null` when a bar already names the page, which shows the title and hides it from assistive technology. `titleImage` is the URL of a title treatment, such as a logo, shown in the title's place with `view.title` as its alt text. The text title comes back when the image fails to load.

```tsx
import type { ReactNode } from "react";
import { Button } from "@jatassi/kit";
import { WorkHero } from "@jatassi/kit/features";

export function WorkHeroExample(): ReactNode {
  return (
    <WorkHero
      view={{
        title: "Low Tide Country",
        facts: "2023 · 1 h 52 min · Drama",
        overview: "A ferry pilot returns to the delta town she left.",
        art: null,
        failed: false,
        chips: [{ label: "Downloading 42%", tone: "run" }, { label: "Ultra HD" }],
      }}
      titleImage="/art/low-tide-country/logo.png"
      actions={<Button icon="search">Search</Button>}
    />
  );
}
```

### SeasonSection

```ts
import {
  SeasonSection, type EpisodeRow, type SeasonColumn, type SeasonCopy, type SeasonDetail, type SeasonMatrix, type SeasonRowProps, type SeasonSectionProps,
  type SeasonView, type SeasonWindow,
} from "@jatassi/kit/features";
```

One season in a collapsible tray: a header with its tally and a monitor switch, an episode strip, and the episode rows inside the fold. `view` (`SeasonView`) has `number`, `label`, `count`, `tally`, `monitored`, `cells` (the strip's `StripCell`s) and `rows` (`EpisodeRow`: `key`, `code`, `title`, `airs`, `status`, `word`, `progress`, `monitored`). `tally` and `count` make the header's summary line, `tally · count`; leave either or both out, such as for a movie's Targets or a withdrawn season. Leave `cells` out and the section has no strip. `onMonitorChange` shows the switch. Pass `monitor` instead for your own control, such as a `Checkbox` whose `checked` is `"indeterminate"` for a partly monitored season. `art` sits beside the name, such as a level's `Artwork`, hidden from assistive technology since the name already says it. `defaultOpen` opens the fold; `open` and `onOpenChange` hold its open state for you. `actions` adds header buttons. `copy` (`SeasonCopy`) has `monitor(season)`, the switch's accessible name, and `strip`, the `StripCopy` its episode strip takes.

`SeasonView<Row>` and `SeasonSection` take your own row type, any `Row extends EpisodeRow`, so the options below read your fields:

- `matrix` (`SeasonMatrix`) lays the rows out as a `Table` named by `view.label`: an episode column headed `episode` (its code, title and air date), then `columns`, one per Target or quality. On a phone (`useEnv().device`) it is a list of cards named by `view.label` instead: the episode, then each column's header over its cell. Each card is named by `name(row)`, or by the row's code and title. `span(row)`, when it isn't `null`, is a sentence for a row with no cells yet, such as an episode yet to air: it fills every column after the episode, and is the card's body on a phone. `lead(row)` replaces the episode's code, title and date in the first column and the card's head, for rows that aren't episodes, such as Editions; `rowActions` stay beside it. A `SeasonColumn` is a `TableColumn` with an optional `detail(row)`, which returns a `SeasonDetail` (`label`, `content` and `hover`) or `null`. A cell with a detail gets an info button named `label`, which opens `content` in a popover with the same name. With `hover`, resting the pointer on the button opens it too, without taking focus, as `Term` does; a press, a tap or Enter still opens it. Put a `PopoverClose` in `content` for a button that also closes it. The table scrolls sideways when it is wider than the tray.
- `rowActions(row)` adds your controls to each row, at its end in the list and beside the episode in the matrix. Pass a `Menu` with an `IconButton` trigger named for the episode.
- `virtual` (`SeasonWindow`) is for a virtualiser you run, as for `Table`, in the list, the matrix and the phone cards alike. `view.rows` is then the window: `count` rows in all, the window starting at row `first`, in a body `height` pixels tall. `ref` is that body, so you can measure where the rows start. The kit places each row at the body's top and announces its place among `count`; move each row with `style` from `rowProps(row, index)` (`SeasonRowProps`: `ref`, `style` and `data-*`).

```tsx
import type { ReactNode } from "react";
import { SeasonSection, type SeasonCopy, type SeasonView } from "@jatassi/kit/features";

const seasonCopy: SeasonCopy = {
  monitor: (season) => `Monitor ${season.label}`,
  strip: { range: (first, last) => `${first.code} to ${last.code}`, count: (cells, word) => `${cells} episodes · ${word}` },
};

const season: SeasonView = {
  number: 1,
  label: "Season 1",
  count: "2 episodes",
  tally: "1 of 2 met",
  monitored: true,
  cells: [
    { key: "s1e1", code: "S1E1", title: "Slack Water", status: "met", word: "Met", monitored: true },
    { key: "s1e2", code: "S1E2", title: "Neap", status: "downloading", word: "Downloading 30%", progress: 0.3, monitored: true },
  ],
  rows: [
    { key: "s1e1", code: "S1E1", title: "Slack Water", airs: "Mar 3", status: "met", word: "Met", monitored: true },
    { key: "s1e2", code: "S1E2", title: "Neap", airs: "Mar 10", status: "downloading", word: "Downloading 30%", progress: 0.3, monitored: true },
  ],
};

export function SeasonExample({ monitor }: { monitor: (on: boolean) => void }): ReactNode {
  return <SeasonSection view={season} copy={seasonCopy} onMonitorChange={monitor} />;
}
```

A season with one column per Target, a detail on each held file, a menu per episode and a sentence for an episode yet to air:

```tsx
import type { ReactNode } from "react";
import { Button, IconButton, Menu, MenuContent, MenuItem, MenuTrigger, PopoverClose } from "@jatassi/kit";
import { SeasonSection, type EpisodeRow, type SeasonCopy, type SeasonMatrix, type SeasonView } from "@jatassi/kit/features";

interface Episode extends EpisodeRow {
  hd: { state: string; file: string | null };
}

const copy: SeasonCopy = {
  monitor: (season) => `Monitor ${season.label}`,
  strip: { range: (first, last) => `${first.code} to ${last.code}`, count: (cells, word) => `${cells} episodes · ${word}` },
};

export function MatrixSeason({ view, manual }: { view: SeasonView<Episode>; manual: (episode: Episode) => void }): ReactNode {
  const matrix: SeasonMatrix<Episode> = {
    episode: "Episode",
    columns: [
      {
        id: "hd",
        header: "1080p",
        cell: (e) => e.hd.state,
        detail: (e) =>
          e.hd.file === null
            ? null
            : {
                label: `Details of ${e.code} 1080p`,
                content: (
                  <>
                    <p>{e.hd.file}</p>
                    <PopoverClose render={<Button size="sm" onClick={() => manual(e)}>Manual search</Button>} />
                  </>
                ),
              },
      },
    ],
    span: (e) => (e.status === "unreleased" ? `Airs ${e.airs}` : null),
  };
  return (
    <SeasonSection
      view={view}
      copy={copy}
      matrix={matrix}
      rowActions={(e) => (
        <Menu onAction={() => manual(e)}>
          <MenuTrigger render={<IconButton icon="more" size="sm" label={`Actions for ${e.code}`} />} />
          <MenuContent align="end">
            <MenuItem value="manual">Manual search</MenuItem>
          </MenuContent>
        </Menu>
      )}
    />
  );
}
```

A long season through a virtualiser of fixed 44 px rows, scrolled by `box`:

```tsx
import { useEffect, useState, type ReactNode } from "react";
import { SeasonSection, type SeasonCopy, type SeasonView } from "@jatassi/kit/features";

const rowHeight = 44;
const shown = 24;

export function LongSeason({ view, copy, box }: { view: SeasonView; copy: SeasonCopy; box: HTMLElement }): ReactNode {
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [first, setFirst] = useState(0);
  useEffect(() => {
    if (!body) return;
    const place = (): void => {
      const seen = box.getBoundingClientRect().top - body.getBoundingClientRect().top;
      setFirst(Math.max(0, Math.min(view.rows.length - shown, Math.floor(seen / rowHeight))));
    };
    place();
    box.addEventListener("scroll", place, { passive: true });
    return () => box.removeEventListener("scroll", place);
  }, [box, body, view.rows.length]);
  return (
    <SeasonSection
      view={{ ...view, rows: view.rows.slice(first, first + shown) }}
      copy={copy}
      defaultOpen
      virtual={{ height: view.rows.length * rowHeight, count: view.rows.length, first, ref: setBody }}
      rowProps={(_, i) => ({ style: { transform: `translateY(${(first + i) * rowHeight}px)` } })}
    />
  );
}
```

### EpisodeStrip

```ts
import { EpisodeStrip, type CellStatus, type EpisodeStripProps, type StripCell, type StripCopy, type StripGroup } from "@jatassi/kit/features";
```

A strip of cells, one per episode, coloured by status. A cell is at most 24 px wide, so a short season reads as separate episodes and not as a progress bar, and the strip leaves the rest of its width empty. In a group of more than 24 cells, a run of 4 or more with the same status folds into one segment. Each segment has a tooltip with its heading and `word`, which is where a person learns what each cell's look means, so make `word` name the state ("Not out yet · Jan 15", "Not in the library"). `groups` is a list of `StripGroup` (a list of `StripCell`), drawn side by side with a gap between groups. A `StripCell` has `key`, `code`, `title`, `status` (`CellStatus`: `failed`, `missing`, `downloading`, `importing`, `converting`, `upgradable`, `unreleased` or `met`), `word`, `progress` and `monitored`. `label` is the strip's accessible name. Changed cells ripple. `copy` (`StripCopy`) names a folded segment: `range(first, last)` is its heading and `count(cells, word)` its status.

```tsx
import type { ReactNode } from "react";
import { EpisodeStrip, type StripCell, type StripCopy } from "@jatassi/kit/features";

const stripCopy: StripCopy = { range: (first, last) => `${first.code} to ${last.code}`, count: (cells, word) => `${cells} episodes · ${word}` };

const cells: readonly StripCell[] = [
  { key: "e1", code: "S1E1", status: "met", word: "Met", monitored: true },
  { key: "e2", code: "S1E2", status: "met", word: "Met", monitored: true },
  { key: "e3", code: "S1E3", status: "failed", word: "Import failed", monitored: true },
  { key: "e4", code: "S1E4", status: "unreleased", word: "Airs Apr 2", monitored: true },
];

export function StripExample(): ReactNode {
  return <EpisodeStrip groups={[cells]} label="Season 1, 2 of 4 met" copy={stripCopy} />;
}
```

### SearchPlan

```ts
import {
  SearchPlan, type IndexerState, type PlanIndexer, type PlanRelease, type PlanStatus, type PlanView, type SearchPlanCopy, type SearchPlanProps,
} from "@jatassi/kit/features";
```

A manual search in a sheet. Indexers report as they answer, the plan names the Releases it would grab, the rest sit in a fold, and one ink button grabs the ticked picks. An alive light follows the newest result while the search streams.

- `open` and `onOpenChange` control the sheet. `plan` is the `PlanView`, or `null` before the search starts.
- `PlanView`: `id`, `title`, `status` (`PlanStatus`: `streaming`, `settled`, `grabbing` or `grabbed`), `narration` (the sheet's description), `indexers`, `plan` (one sentence), `picks`, `others`, `fold` (the fold's label) and `button` (the button's label while grabbing or grabbed).
- A `PlanIndexer` has a `name`, a `state` (`IndexerState`: `searching`, `found`, `none` or `limit`) and a `line`.
- A `PlanRelease` has `id`, `title`, `quality`, `facts`, optional `fills`, `why` and `verdict`, and `refused` and `freeleech`.
- Picks start ticked. `onGrab(ids)` receives the ticked picks.
- `copy` (`SearchPlanCopy`): the sheet's `title` before a plan arrives, the `close` button, the phone drag `handle`, the `indexers` and `plan` region names, the `freeleech` mark, `pick(release)` (a checkbox's name), `grab(count)` (the button), and the footer's `picked(count, of)`, `none` (nothing ticked) and `grabbed`.

```tsx
import type { ReactNode } from "react";
import { SearchPlan, type PlanView, type SearchPlanCopy } from "@jatassi/kit/features";

const planCopy: SearchPlanCopy = {
  title: "Manual search",
  close: "Close",
  handle: "Resize",
  indexers: "Indexers",
  plan: "Plan",
  freeleech: "Freeleech",
  pick: (release) => `Grab ${release.title}`,
  grab: (count) => (count === 0 ? "Grab" : `Grab ${count}`),
  picked: (count, of) => `${count} of ${of} picked`,
  none: "Pick a release to download.",
  grabbed: "The downloads start on home.",
};

const plan: PlanView = {
  id: "search-low-tide",
  title: "Low Tide Country",
  status: "settled",
  narration: "4 Indexers answered · 23 Releases",
  indexers: [
    { name: "Northwind", state: "found", line: "18 Releases" },
    { name: "Harbour", state: "limit", line: "Daily limit reached" },
  ],
  plan: "Grab 1 Release that meets the Ultra HD cutoff.",
  picks: [{ id: "r1", title: "Low.Tide.Country.2023.2160p.WEB-DL", quality: "2160p", facts: "14.2 GB · 412 seeders", refused: false, freeleech: true }],
  others: [{ id: "r2", title: "Low.Tide.Country.2023.720p.WEB", quality: "720p", facts: "2.1 GB", verdict: "Below the cutoff", refused: true, freeleech: false }],
  fold: "22 other Releases",
  button: "Grabbing",
};

export function SearchPlanExample({ open, setOpen, grab }: { open: boolean; setOpen: (open: boolean) => void; grab: (ids: readonly string[]) => void }): ReactNode {
  return <SearchPlan copy={planCopy} open={open} onOpenChange={setOpen} plan={plan} onGrab={grab} />;
}
```

### NodeRoster

```ts
import { NodeRoster, type NodeRosterCopy, type NodeRosterProps, type NodeRowView, type NodeStanding, type RoleChipView } from "@jatassi/kit/features";
```

A tray of Nodes, one row each: a status dot, the name, its standing word and line, what it is doing now, an optional notice, and its role chips. Rows reorder with `useFlipList`, and role chips grow in and out. `nodes` is a list of `NodeRowView`: `id`, `name`, `standing` (`NodeStanding`: `online`, `reconnecting`, `offline`, `lapsed` or `restarting`), `word`, `line`, `activity`, `roles` and an optional `notice` (`{ level: "warning" | "error", text }`). A `RoleChipView` has `key`, `label`, a `state` (`holding`, `covering` or `covered`) and an optional `note` for its tooltip. `copy` (`NodeRosterCopy`) has the tray's `title`, `list`, the accessible name of the list of rows, and `roles`, the accessible name of each row's role chips.

- `link` renders each row's name, state, activity and notice through the caller's link, such as a router's link to the Node: a function from the row to the link element, whose own props win over the kit's.
- `actions` puts nodes at the end of a row, such as a menu of the Node's actions. On phones they sit at the row's top right.
- `detail` puts nodes under a row's notice, inside its link, such as a list of what the Node's checks found.
- `footer` is a band below the rows, such as an offer to add the next Node.

```tsx
import type { ReactNode } from "react";
import { NodeRoster } from "@jatassi/kit/features";

export function NodeRosterExample(): ReactNode {
  return (
    <NodeRoster
      copy={{ title: "Nodes", list: "Nodes list", roles: "Roles" }}
      nodes={[
        {
          id: "tower",
          name: "tower",
          standing: "online",
          word: "Online",
          line: "12 ms",
          activity: "Converting Glasswater · 1.8× real time",
          roles: [{ key: "convert", label: "Converting", state: "holding" }],
        },
      ]}
    />
  );
}
```

### ExposureRoute

```ts
import { ExposureRoute, type ExposureHop, type ExposureRouteProps, type ExposureState, type ExposureTerm, type ExposureView } from "@jatassi/kit/features";
```

A `TrayRow` that shows how a service is reachable, as a path of hops with a verdict chip. While the route has a problem, it opens to the risk in a sentence and a fix button. This is the pattern for a standing risk: the status, the specific fact and the fix, with no light. Put it in a `Tray`.

`route` (`ExposureView`) has `id`, `title`, `hops`, `path`, `state` and these optional fields:

- `state` (`ExposureState`) says both whether the route is reachable and whether it should be. A route that should stay closed is `exposed` (the problem), `fixing` or `safe`. A route that should be reachable is `reachable`, `unreachable` (the problem) or `fixing`. `unchecked` is a route with no result yet. The verdict chip is green for `safe` and `reachable`, neutral for `unchecked`, and has the problem's status for the rest. The risk and fix show for the problem and while fixing.
- `verdict` is the chip's word. Leave it out while there is none, such as for an `unchecked` route.
- `risk` is the problem in a sentence, and `fix` the fix button's label. Each is optional, and the route opens only when it has one of them.
- `untested` (`ExposureTerm`: a `label` and an optional `definition`) marks a route no outside test confirmed. Its chip sits beside the verdict, and a `reachable` verdict then reads neutral instead of green.
- `kind` (`ExposureTerm`) says what kind of route it is, such as "Direct", under the title.
- `folded` draws one line, the title, kind, verdict and actions, with no hops, for a route that works and was tested.
- `severity` is the problem's status, `bad` (the default) or `warn`.
- `definition` is what the verdict means. The verdict is then a [`Term`](#term), and so are `kind` and `untested` when they have a `definition`.
- `hops` are strings or `ExposureHop`s: a `label`, an optional `status` for its mark, an optional `result` that says the mark in words to a screen reader (read after the label, not shown) and an optional `note` under it. A hop's accessible name is its label, result and note in that order, so it always holds the words it shows. With no hops, the route draws one line, as `folded` does. The hops stand in a row while their labels and notes fit side by side, and stack in a column, each note beside its label, when they don't, as seven hops do on a phone.
- `path` names the hops: the picture's accessible name, or the list's when the hops are buttons.
- `onFix` enables the fix button and `primary` makes it the view's ink button.

`onSelectHop(index)` makes each hop a toggle button, such as to open that hop in an inspector, and `selectedHop` is the one shown pressed. Without it the hops are one picture. `actions` sits after the verdict, such as the route's menu. `detail` holds lines under the hops, such as the public address, a skipped check or who tested it. Other props, such as `id` for an anchor, go to the row.

```tsx
import type { ReactNode } from "react";
import { Tray } from "@jatassi/kit";
import { ExposureRoute } from "@jatassi/kit/features";

export function ExposureExample({ fix }: { fix: () => void }): ReactNode {
  return (
    <Tray title="Reachability">
      <ExposureRoute
        primary
        onFix={fix}
        route={{
          id: "web",
          title: "Web UI",
          hops: ["Internet", "Router", "tower:8080"],
          path: "Internet to Router to tower:8080",
          state: "exposed",
          verdict: "Open to the internet",
          risk: "Anyone can reach the sign-in page on port 8080.",
          fix: "Close port 8080",
        }}
      />
    </Tray>
  );
}
```

A route that should be reachable and is not, untested from outside, with hops that open an inspector and a menu beside the verdict. Once it works and was tested, the same route passes `state: "reachable"`, drops `untested` and sets `folded`.

```tsx
import { useState, type ReactNode } from "react";
import { IconButton, Tray } from "@jatassi/kit";
import { ExposureRoute } from "@jatassi/kit/features";

export function WantedRouteExample(): ReactNode {
  const [hop, setHop] = useState<number>();
  return (
    <Tray title="Remote access">
      <ExposureRoute
        selectedHop={hop}
        onSelectHop={setHop}
        actions={<IconButton icon="more" label="Plex actions" />}
        route={{
          id: "plex",
          title: "Plex",
          kind: { label: "Direct", definition: "Players connect straight to your home." },
          untested: { label: "Not tested", definition: "No Node outside your home has connected to it yet." },
          hops: [
            { label: "Player", status: "ok", result: "Passes" },
            { label: "Router", status: "warn", result: "Fails", note: "port closed" },
            { label: "Origin", note: "not reached" },
          ],
          path: "Hops of Plex",
          state: "unreachable",
          severity: "warn",
          verdict: "Fixable",
          definition: "One change on your side lets players outside your home connect to it.",
          risk: "Your router doesn't forward port 32400 to tower.",
        }}
      />
    </Tray>
  );
}
```

### PairingCard

```ts
import {
  PairingCard, type PairingAddress, type PairingCardProps, type PairingCodeView, type PairingCopy, type PairingOpenCodes, type PairingView,
  type PairingWay, type PairingWays, type RoleGroupView,
} from "@jatassi/kit/features";
```

Pairs a new Node, through the stages of `PairingView`:

- `idle`: a **Create join code** button.
- `loading`: a `line` with a spinner, such as while the code loads.
- `unshown`, `expired` and `revoked`: a code that can no longer be shown or used. `unshown` is one made before a reload, whose text was never kept. Each has a `line` that says so and a `renew` label for the button that makes a new code.
- `waiting`: the code to copy and its expiry. `dialing`: the code, used.
- `paired`: the key, the link and, when given, the time it `took`.
- `choosing`: Role Groups to pick, each a `RoleGroupView` with a `group` name and its `roles`.

`onStart` makes a code, from `idle` or to replace an `unshown`, `expired` or `revoked` one. Return a promise to show its button pending. `onChoose(groups)` adds the Node. A long code, key or command wraps inside the card.

`variant` says where it sits:

- `card` (the default) is a `StandaloneCard` with the `title` from `copy`. Light is alive while it listens and precious when it pairs. Place it on open space, not in the page panel or a float.
- `plain` has no card, no title and no light, so it sits inside a `DialogContent`, a `SheetContent` or a float, whose title names it. Light stays out of floats.

The `waiting` stage takes optional `ways` (`PairingWays`): a `label` for the list and its `items`, each a `PairingWay` with a `title`, a `text` and an optional `command` that carries the code, shown in mono to select.

`openCodes` (`PairingOpenCodes`) lists the Join Codes that may still pair a Node until one pairs: a `title`, the `revoke` button's visible label, the `codes` and `onRevoke(id)`. Each `PairingCodeView` has an `id`, a `title`, a `meta` line, its revoke button's accessible name in `revoke` and an optional `error` from the last revoke. Return a promise from `onRevoke` to show the button pending until it settles.

`address` (`PairingAddress`) is for a new Node that cannot reach the host. Its `content`, such as a form for the Node's address, sits under the waiting line behind a button labelled `ask`, and takes focus when the button opens it. `open` shows it without the button, such as while the host dials that address.

`copy` (`PairingCopy`) has the card's `title`; `idle` with `lead(host)` and the `start` button; `code` with the code's `label` and the copy button's `copy` and `copied` names; `facts` with the `key`, `link` and `took` labels; and `choose` with `paired(node)`, the `groups` name of the Role Group picker, `summary(node, roles)` for the picked Roles (`roles` is empty until a group is picked), and `add(node)` for the button.

```tsx
import type { ReactNode } from "react";
import { PairingCard, type PairingCopy } from "@jatassi/kit/features";

const pairingCopy: PairingCopy = {
  title: "Pair a Node",
  idle: { lead: (host) => `Start SlipStream on the new machine and enter a Join Code there. It pairs with ${host}.`, start: "Create join code" },
  code: { label: "Join Code", copy: "Copy join code", copied: "Copied" },
  facts: { key: "Key", link: "Link", took: "Took" },
  choose: {
    paired: (node) => `${node} paired`,
    groups: "Roles",
    summary: (node, roles) => (roles.length === 0 ? "Pick at least one of Acquire, Store, Process, Connect or Reach." : `${node} runs ${roles.join(", ")}.`),
    add: (node) => `Add ${node}`,
  },
};

export function PairingExample({ start }: { start: () => void }): ReactNode {
  return <PairingCard view={{ stage: "idle", host: "tower" }} copy={pairingCopy} onStart={start} />;
}
```

The `plain` variant in a dialog, with the ways to use the code, the open codes and a Node address:

```tsx
import type { ReactNode } from "react";
import { Dialog, DialogBody, DialogContent, DialogTitle, Field, Input } from "@jatassi/kit";
import { PairingCard, type PairingCopy } from "@jatassi/kit/features";

export function AddNodeDialog({ copy, code, onClose, onRevoke }: { copy: PairingCopy; code: string; onClose: () => void; onRevoke: (id: string) => Promise<void> }): ReactNode {
  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent size="wide">
        <DialogTitle>Add a Node</DialogTitle>
        <DialogBody>
          <PairingCard
            variant="plain"
            copy={copy}
            view={{
              stage: "waiting",
              code,
              expires: "Expires in 10 min. Each code works for one Node.",
              line: "Waiting for the new Node to pair",
              ways: {
                label: "Ways to use the code",
                items: [
                  { title: "First-run page.", text: "Open the new Node in a browser, choose Join an existing SlipStream and paste the code there." },
                  { title: "Host command.", text: "On the new Node, run:", command: `slipstream join ${code}` },
                  { title: "Docker.", text: "Give the container this variable on its first start:", command: `SLIPSTREAM_JOIN_CODE=${code}` },
                ],
              },
            }}
            openCodes={{
              title: "Open Join Codes",
              revoke: "Revoke",
              codes: [{ id: "a", title: "This code", meta: "Made 14:10 · Expires 14:20", revoke: "Revoke this code" }],
              onRevoke,
            }}
            address={{
              ask: "The new Node can't reach tower?",
              content: (
                <Field label="Node address" help="The new Node prints it when it can't reach tower. It starts with SLN1.">
                  <Input autoComplete="off" spellCheck={false} />
                </Field>
              ),
            }}
          />
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
```

### CommandPalette and searchPalette

```ts
import { CommandPalette, searchPalette, type CommandPaletteProps, type PaletteCopy, type PaletteGroup, type PaletteItem, type PaletteLead, type PaletteOrigin } from "@jatassi/kit/features";
```

The ⌘K palette: a search field over grouped commands, a float on desktop and a sheet on phones. You own the keyboard shortcut and the open state.

- `open` and `onOpenChange` control it. `onRun(id)` runs the chosen item after the palette closes.
- `groups` is every `PaletteGroup` (`id`, `label`, `items`) the search covers. `suggestions` is what shows before the user types, and defaults to `groups`.
- A `PaletteItem` has `id`, `label`, and optional `detail`, `keywords` (matched at half weight), `lead` (`PaletteLead`: an icon or a poster), `state` (a word and a status dot), `current` (a check) and `keys` (shortcut keycaps).
- `origin` (`PaletteOrigin`, `{ x, y }` in viewport pixels) makes the palette grow from that point, such as the centre of the search button.
- `searchPalette(groups, suggestions, query)` is the ranking the palette uses, for tests or another surface.
- `query` and `onQueryChange` hand the search to you, such as a server that searches per query. With `onQueryChange`, the palette shows `groups` exactly as you pass them, with no ranking or filtering, and `suggestions` is unused. `query` controls the field's text, and without it the palette keeps its own.
- Each new query highlights the first result shown for it. The highlight then stays on its item while that item's id is in the results, so groups that arrive later, above it or below, don't move it. Only the arrow keys, the pointer and the next query move it. When the item leaves, the highlight moves to the first item.
- `copy` (`PaletteCopy`): the dialog's hidden `title`, the field's `search` name and `placeholder`, the phone `cancel` button, the `escape` keycap, `empty(query)` when nothing matches, and `current`, the name of the check on the current item.

```tsx
import { useEffect, useState, type ReactNode } from "react";
import { CommandPalette, type PaletteCopy, type PaletteGroup } from "@jatassi/kit/features";

const paletteCopy: PaletteCopy = {
  title: "Commands",
  search: "Search commands",
  placeholder: "Search Works, screens and settings",
  cancel: "Cancel",
  escape: "esc",
  empty: (query) => `No match for "${query}".`,
  current: "Current",
};

const groups: readonly PaletteGroup[] = [
  {
    id: "screens",
    label: "Screens",
    items: [
      { id: "home", label: "Home", lead: { kind: "icon", icon: "home" } },
      { id: "library", label: "Library", lead: { kind: "icon", icon: "library" }, keywords: ["movies", "series"] },
    ],
  },
];

export function Commands({ go }: { go: (id: string) => void }): ReactNode {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return <CommandPalette copy={paletteCopy} open={open} onOpenChange={setOpen} groups={groups} onRun={go} />;
}
```

When a server searches, keep the query and the results yourself and pass `onQueryChange`:

```tsx
import { useEffect, useState, type ReactNode } from "react";
import { CommandPalette, type PaletteCopy, type PaletteGroup } from "@jatassi/kit/features";

export function ServerCommands({ copy, search, go }: { copy: PaletteCopy; search: (query: string) => Promise<PaletteGroup[]>; go: (id: string) => void }): ReactNode {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [groups, setGroups] = useState<readonly PaletteGroup[]>([]);
  useEffect(() => {
    let live = true;
    void search(query).then((found) => live && setGroups(found));
    return () => {
      live = false;
    };
  }, [search, query]);
  return <CommandPalette copy={copy} open={open} onOpenChange={setOpen} groups={groups} query={query} onQueryChange={setQuery} onRun={go} />;
}
```
