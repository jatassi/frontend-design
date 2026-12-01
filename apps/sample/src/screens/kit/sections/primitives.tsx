import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Avatar,
  Button,
  Checkbox,
  Chip,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  Field,
  Icon,
  IconButton,
  Input,
  Kbd,
  LiveNumber,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Meter,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Radio,
  RadioGroup,
  ScrollArea,
  Segmented,
  Select,
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
  StandaloneCard,
  Stats,
  StatusMark,
  StepTrail,
  Switch,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  Textarea,
  toast,
  Tooltip,
  Tray,
  TrayRow,
  type ButtonVariant,
  type Status,
  type Step,
  type ToastSpec,
  Facts,
  sortRows,
  Table,
  type TableColumns,
  type TableSort,
  useEnv,
} from "@jatassi/kit";
import { EpisodeStrip, type StripCell } from "@jatassi/kit/features";
import { useState, type ReactNode } from "react";
import { sheetHandle, stripCopy } from "../../../map/copy";
import type { KitSection } from "../section";
import "./primitives.css";

const variants: readonly ButtonVariant[] = ["ink", "secondary", "ghost", "danger", "danger-solid"];
const variantLabel: Record<ButtonVariant, string> = {
  ink: "Grab",
  secondary: "Search",
  ghost: "Details",
  danger: "Blocklist",
  "danger-solid": "Delete files",
};

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

function Block({ title, note, children }: { title: string; note: string; children: ReactNode }): ReactNode {
  return (
    <div className="fd-block">
      <h3>{title}</h3>
      <p>{note}</p>
      {children}
    </div>
  );
}

function Spec({ label, children }: { label: string; children: ReactNode }): ReactNode {
  return (
    <div className="kp-spec">
      <span className="kp-spec-label">{label}</span>
      <div className="kp-spec-body">{children}</div>
    </div>
  );
}

function Buttons(): ReactNode {
  const [grabbed, setGrabbed] = useState(false);
  return (
    <Tray title="Buttons" count="5 variants">
      <div className="kp-pad">
        <Spec label="Medium">
          {variants.map((v) => (
            <Button key={v} variant={v}>
              {variantLabel[v]}
            </Button>
          ))}
        </Spec>
        <Spec label="Small">
          {variants.filter((v) => v !== "ink").map((v) => (
            <Button key={v} variant={v} size="sm">
              {variantLabel[v]}
            </Button>
          ))}
        </Spec>
        <Spec label="Icon">
          <Button icon="download">
            Grab 2
          </Button>
          <Button icon="search">Search</Button>
          <Button variant="ghost" icon="retry">
            Retry
          </Button>
          <Button variant="danger" icon="trash" size="sm">
            Remove
          </Button>
        </Spec>
        <Spec label="Disabled">
          <Button disabled>
            Grab
          </Button>
          <Button variant="ghost" disabled>Details</Button>
          <Button variant="danger-solid" disabled>
            Delete files
          </Button>
        </Spec>
        <Spec label="Pending">
          <Button
            icon={grabbed ? "check" : undefined}
            pendingLabel="Grabbing"
            onClick={async () => {
              if (grabbed) {
                setGrabbed(false);
                return;
              }
              await wait(1400);
              setGrabbed(true);
            }}
          >
            {grabbed ? "Grabbed" : "Grab"}
          </Button>
        </Spec>
        <Spec label="Round">
          <IconButton icon="more" label="More" />
          <IconButton icon="filter" label="Filter" />
          <IconButton icon="sort" label="Sort" />
          <IconButton icon="close" label="Close" size="sm" />
          <IconButton icon="trash" label="Delete" disabled />
        </Spec>
      </div>
    </Tray>
  );
}

function Fields(): ReactNode {
  const [path, setPath] = useState("/media/movie");
  const invalid = !path.startsWith("/");
  return (
    <Tray title="Fields" count="Rounded wells">
      <div className="kp-pad kp-fields">
        <Field label="Search" help="Titles, Releases and Indexers.">
          <Input icon="search" placeholder="Search the Library" end={<Kbd>/</Kbd>} />
        </Field>
        <Field label="Root folder" error={invalid ? "Paths start with a slash." : undefined}>
          <Input value={path} onChange={(e) => setPath(e.currentTarget.value)} />
        </Field>
        <Field label="API key" disabled>
          <Input value="4f1c··········a90e" readOnly />
        </Field>
        <Field label="Notes">
          <Textarea placeholder="Why this Release was blocklisted" rows={3} />
        </Field>
        <Field label="Send to">
          <Select options={clients} defaultValue="routing" />
        </Field>
      </div>
    </Tray>
  );
}

function Choices(): ReactNode {
  return (
    <div className="kp-grid3">
      <Tray title="Checkbox">
        <div className="kp-pad kp-stack">
          <Checkbox defaultChecked>Monitor new episodes</Checkbox>
          <Checkbox>Search on add</Checkbox>
          <Checkbox defaultChecked="indeterminate">Seasons 1 to 4</Checkbox>
          <Checkbox disabled>Specials</Checkbox>
        </div>
      </Tray>
      <Tray title="Radio">
        <div className="kp-pad">
          <RadioGroup defaultValue="upgrade" aria-label="When a better Release appears" className="kp-stack">
            <Radio value="upgrade">Upgrade until cutoff</Radio>
            <Radio value="keep">Keep the first import</Radio>
            <Radio value="never" disabled>
              Never replace
            </Radio>
          </RadioGroup>
        </div>
      </Tray>
      <Tray title="Switch">
        <div className="kp-pad kp-stack">
          <Switch defaultChecked>Automatic search</Switch>
          <Switch>Prefer usenet</Switch>
          <Switch disabled>Seed after import</Switch>
        </div>
      </Tray>
    </div>
  );
}

function Navigation(): ReactNode {
  const [view, setView] = useState<"all" | "missing" | "wanted">("all");
  return (
    <Tray title="Segmented and tabs" count={view === "all" ? "1,284 Works" : view === "missing" ? "37 missing" : "12 wanted"}>
      <div className="kp-pad kp-stack">
        <Spec label="Segmented">
          <Segmented
            options={[
              { value: "all", label: "All" },
              { value: "missing", label: "Missing" },
              { value: "wanted", label: "Wanted" },
            ]}
            value={view}
            onValueChange={setView}
            aria-label="Filter Works"
          />
          <Segmented
            size="sm"
            defaultValue="grid"
            options={[
              { value: "grid", label: <Icon name="library" size={14} label="Grid" /> },
              { value: "list", label: <Icon name="sidebar" size={14} label="List" /> },
            ]}
            aria-label="Layout"
          />
        </Spec>
        <Tabs defaultValue="overview">
          <TabsList aria-label="Work">
            <Tab value="overview">Overview</Tab>
            <Tab value="releases">Releases</Tab>
            <Tab value="history">History</Tab>
            <Tab value="files" disabled>
              Files
            </Tab>
          </TabsList>
          <TabsPanel value="overview" className="kp-tab-body">
            Low Tide Country · 2023 · 1h 52m
          </TabsPanel>
          <TabsPanel value="releases" className="kp-tab-body">
            Found 2 Releases on 3 Indexers.
          </TabsPanel>
          <TabsPanel value="history" className="kp-tab-body">
            Grabbed 1 release · 2 days ago
          </TabsPanel>
        </Tabs>
      </div>
    </Tray>
  );
}

const qualities = [
  { value: "any", label: "Any" },
  { value: "hd", label: "HD 1080p" },
  { value: "uhd", label: "Ultra HD" },
  { value: "remux", label: "Remux", disabled: true },
] as const;

const languages = ["Arabic", "Catalan", "Chinese", "Czech", "Danish", "Dutch", "English", "Finnish", "French", "German", "Greek", "Hebrew", "Hindi", "Hungarian", "Indonesian", "Italian", "Japanese", "Korean", "Norwegian", "Polish", "Portuguese", "Romanian", "Russian", "Spanish", "Swedish", "Thai", "Turkish", "Ukrainian", "Vietnamese"].map((name) => ({ value: name.toLowerCase(), label: name }));

const clients = [
  { value: "routing", label: "Where Tracker routing sends it (the built-in client on home)" },
  { value: "home", label: "Built-in client on home" },
];

const nodes = [
  { value: "home", label: "home", leading: <StatusMark status="ok" shape="dot" /> },
  { value: "seedbox", label: "seedbox", leading: <StatusMark status="bad" shape="dot" /> },
];

function Popups(): ReactNode {
  const [monitored, setMonitored] = useState(true);
  return (
    <Tray title="Menus, popovers and select" count="Grow from the trigger">
      <div className="kp-pad">
        <Spec label="Menu">
          <Menu>
            <MenuTrigger render={<Button icon="more">Actions</Button>} />
            <MenuContent>
              <MenuItem value="search" icon="search" shortcut="mod+s">
                Search
              </MenuItem>
              <MenuItem value="refresh" icon="retry" shortcut="mod+r">
                Refresh
              </MenuItem>
              <MenuCheckboxItem value="monitored" checked={monitored} onCheckedChange={setMonitored}>
                Monitored
              </MenuCheckboxItem>
              <MenuSeparator />
              <MenuGroup>
                <MenuGroupLabel>Files</MenuGroupLabel>
                <MenuItem value="rename" icon="swap">
                  Rename
                </MenuItem>
                <MenuItem value="copy" icon="copy" disabled>
                  Copy path
                </MenuItem>
              </MenuGroup>
              <MenuSeparator />
              <MenuItem value="delete" icon="trash" destructive>
                Delete
              </MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger render={<IconButton icon="sliders" label="View options" />} />
            <MenuContent>
              <MenuItem value="poster">Posters</MenuItem>
              <MenuItem value="table">Table</MenuItem>
              <MenuItem value="overview">Overview</MenuItem>
            </MenuContent>
          </Menu>
        </Spec>
        <Spec label="Popover">
          <Popover>
            <PopoverTrigger render={<Button variant="ghost" icon="info">Why skipped</Button>} />
            <PopoverContent>
              <PopoverTitle>Skipped 4 Releases</PopoverTitle>
              <PopoverDescription>Below the cutoff for HD 1080p, or from an Indexer that failed twice today.</PopoverDescription>
            </PopoverContent>
          </Popover>
        </Spec>
        <Spec label="Select">
          <Select options={qualities} defaultValue="hd" aria-label="Quality profile" />
          <Select options={qualities} placeholder="Quality" aria-label="Quality, empty" />
          <Select options={nodes} defaultValue="home" label="Node" />
          <Select options={languages} defaultValue="english" label="Audio language" />
        </Spec>
        <Spec label="Context">
          <Menu>
            <MenuContextTrigger tabIndex={0} className="kp-context">
              Right-click or long-press The Long Orbit
            </MenuContextTrigger>
            <MenuContent>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="search">Search</MenuItem>
              <MenuSeparator />
              <MenuItem value="unmonitor" destructive>
                Stop monitoring
              </MenuItem>
            </MenuContent>
          </Menu>
        </Spec>
      </div>
    </Tray>
  );
}

const toolbar = [
  { icon: "play", label: "Resume" },
  { icon: "pause", label: "Pause" },
  { icon: "retry", label: "Search again" },
  { icon: "swap", label: "Replace with Ultra HD" },
  { icon: "trash", label: "Remove" },
] as const;

const indexerLinks = [
  { name: "Northwind", note: "41 results · 180ms" },
  { name: "Harbour", note: "12 results · 420ms" },
  { name: "Lantern", note: "No results" },
  { name: "Quarry", note: "Failed twice today · rate limited until 14:20" },
  { name: "Meridian", note: "8 results · 1.2s" },
] as const;

const cellWords: Record<StripCell["status"], string> = {
  met: "Imported",
  failed: "Failed at Import",
  missing: "Missing",
  downloading: "Downloading",
  importing: "Importing",
  converting: "Converting",
  upgradable: "Upgrade available",
  unreleased: "Airs Friday",
};

const cellPlan: readonly StripCell["status"][] = [
  "met", "met", "met", "upgradable", "met", "met", "failed", "met", "met", "met", "missing", "met",
  "downloading", "importing", "met", "met", "converting", "met", "missing", "unreleased", "unreleased", "unreleased",
];

const cells: readonly StripCell[] = cellPlan.map((status, i) => ({
  key: `e${i + 1}`,
  code: `E${String(i + 1).padStart(2, "0")}`,
  status,
  word: cellWords[status],
  progress: status === "downloading" ? 0.42 : status === "converting" ? 0.7 : undefined,
  monitored: true,
}));

function Tooltips(): ReactNode {
  return (
    <Tray title="Tooltips" count="One tooltip for the whole page">
      <div className="kp-pad">
        <Spec label="Toolbar">
          <div className="kp-toolbar" role="toolbar" aria-label="Queue item">
            {toolbar.map((t) => (
              <Tooltip key={t.icon} content={t.label}>
                <IconButton icon={t.icon} label={t.label} size="sm" />
              </Tooltip>
            ))}
          </div>
          <Tooltip content="Open on TMDB" side="bottom">
            <IconButton icon="external" label="Open on TMDB" />
          </Tooltip>
        </Spec>
        <Spec label="Links">
          <div className="kp-links">
            {indexerLinks.map((l) => (
              <Tooltip key={l.name} content={l.note}>
                <button type="button" className="kp-link">
                  {l.name}
                </button>
              </Tooltip>
            ))}
          </div>
        </Spec>
        <Spec label="Cells">
          <EpisodeStrip copy={stripCopy} groups={[cells]} label="Season 2, 22 episodes" className="kp-cells" />
        </Spec>
      </div>
    </Tray>
  );
}

const editTitle = "Edit Low Tide Country";
const editText = "Changes apply to the next search.";
const blockTitle = "Blocklist this Release?";
const blockText = "The.Long.Orbit.2024.1080p won't be grabbed again. SlipStream searches for another.";

function EditFields(): ReactNode {
  return (
    <DialogBody>
      <Field label="Quality profile">
        <Select options={qualities} defaultValue="hd" />
      </Field>
      <Switch defaultChecked>Monitored</Switch>
    </DialogBody>
  );
}

function DialogTasks(): ReactNode {
  return (
    <>
      <Dialog>
        <DialogTrigger render={<Button>Edit Work</Button>} />
        <DialogContent>
          <DialogTitle>{editTitle}</DialogTitle>
          <DialogDescription>{editText}</DialogDescription>
          <EditFields />
          <DialogActions>
            <DialogClose render={<Button variant="ghost">Cancel</Button>} />
            <DialogClose render={<Button variant="ink">Save</Button>} />
          </DialogActions>
        </DialogContent>
      </Dialog>
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="danger">Blocklist Release</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>{blockTitle}</AlertDialogTitle>
          <AlertDialogDescription>{blockText}</AlertDialogDescription>
          <DialogActions>
            <AlertDialogClose render={<Button variant="ghost">Cancel</Button>} />
            <AlertDialogClose render={<Button variant="danger-solid">Blocklist</Button>} />
          </DialogActions>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function SheetTasks(): ReactNode {
  return (
    <>
      <Sheet>
        <SheetTrigger render={<Button>Edit Work</Button>} />
        <SheetContent handleLabel={sheetHandle} title={editTitle} description={editText}>
          <EditFields />
          <DialogActions>
            <SheetClose render={<Button variant="ghost">Cancel</Button>} />
            <SheetClose render={<Button variant="ink">Save</Button>} />
          </DialogActions>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger render={<Button variant="danger">Blocklist Release</Button>} />
        <SheetContent handleLabel={sheetHandle} title={blockTitle} description={blockText}>
          <DialogActions>
            <SheetClose render={<Button variant="ghost">Cancel</Button>} />
            <SheetClose render={<Button variant="danger-solid">Blocklist</Button>} />
          </DialogActions>
        </SheetContent>
      </Sheet>
    </>
  );
}

function Overlays(): ReactNode {
  const phone = useEnv().device === "phone";
  return (
    <Tray title="Dialogs and sheets" count="Scrim, no box">
      <div className="kp-pad">
        <Spec label="Open">
          {phone ? <SheetTasks /> : <DialogTasks />}
          <Sheet>
            <SheetTrigger render={<Button icon="sidebar">Release details</Button>} />
            <SheetContent
              handleLabel={sheetHandle}
              title="The.Copper.Coast.S02E04.1080p"
              description="From 2 Indexers · 2.9 GB"
              actions={<SheetClose render={<IconButton icon="close" label="Close" size="sm" />} />}
            >
              <StepTrail steps={sheetSteps} />
              <div className="kp-sheet-foot">
                <Button variant="ink" icon="download">
                  Grab
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </Spec>
      </div>
    </Tray>
  );
}

const sheetSteps: readonly Step[] = [
  { id: "found", label: "Found on 2 Indexers", status: "done", meta: "12s" },
  { id: "match", label: "Matches HD 1080p", status: "done" },
  { id: "size", label: "Size within limits", status: "done", meta: "2.9 GB" },
];

const plainToast: ToastSpec = { title: "Path copied", description: "/media/movie/The Long Orbit (2024)", icon: "copy" };
const actionToast: ToastSpec = {
  title: "Import failed",
  description: "Low Tide Country · disk full",
  status: "bad",
  action: { label: "Retry", onAction: () => wait(900) },
};
const pile: readonly ToastSpec[] = [
  { title: "Grabbed 1 release", description: "The Long Orbit · WEBDL-1080p", status: "ok" },
  { title: "Upgrade available", description: "The Copper Coast · Ultra HD", status: "info" },
  actionToast,
];

function search(): void {
  const id = toast({ title: "Searching 4 Indexers", description: "None have responded yet", status: "run" });
  setTimeout(() => toast({ id, title: "Searching 4 Indexers", description: "3 of 4 responded · 41 results", status: "run" }), 1000);
  setTimeout(() => toast({ id, title: "Found 2 Releases", description: "Best match WEBDL-1080p · 2.9 GB", status: "ok" }), 2200);
}

function ToastsDemo(): ReactNode {
  return (
    <Tray title="Toasts" count="From the right edge">
      <div className="kp-pad">
        <Spec label="Raise">
          <Button size="sm" onClick={() => toast(plainToast)}>
            Plain
          </Button>
          <Button size="sm" onClick={search}>
            Loading
          </Button>
          <Button size="sm" onClick={() => toast(actionToast)}>
            With action
          </Button>
          <Button size="sm" onClick={() => pile.forEach((t, i) => setTimeout(() => toast(t), i * 160))}>
            Three at once
          </Button>
        </Spec>
      </div>
    </Tray>
  );
}

function Meters(): ReactNode {
  return (
    <Tray title="Meters">
      <div className="kp-pad kp-stack kp-readings">
        <Meter value={1.42} max={2} label="Disk" reading="1.42 TB of 2 TB" />
        <Meter value={1.86} max={2} label="Disk, near full" reading="1.86 TB of 2 TB" />
        <Meter value={0.4} max={2} label="Disk, failing" reading="0.4 TB of 2 TB · 3 bad sectors" tone="bad" />
      </div>
    </Tray>
  );
}

const marks: readonly { status: Status; word: string }[] = [
  { status: "ok", word: "Imported" },
  { status: "bad", word: "Failed at Import" },
  { status: "run", word: "Downloading" },
  { status: "warn", word: "Waiting for seedbox" },
  { status: "info", word: "Upgrade available" },
  { status: "wait", word: "Queued" },
];

function Marks(): ReactNode {
  return (
    <Tray title="Marks, chips and keys" count={`${marks.length} states`}>
      {marks.map((m) => (
        <TrayRow key={m.status}>
          <StatusMark status={m.status} label={m.word} />
          <span className="kp-row-main">{m.word}</span>
          <StatusMark status={m.status} shape="dot" />
          <Chip status={m.status === "wait" ? undefined : m.status} dot={m.status === "warn" || m.status === "wait"}>
            {m.word}
          </Chip>
        </TrayRow>
      ))}
      <TrayRow>
        <Avatar name="Maya Chen" />
        <Avatar name="Omar al Haddad" size={30} />
        <Avatar name="lena" size={36} />
        <span className="kp-row-main">Requests from 3 people</span>
        <Chip variant="count">12</Chip>
        <span className="kp-keys">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </TrayRow>
    </Tray>
  );
}

const grabs = [
  { title: "The Long Orbit", meta: "WEBDL-1080p · 2.1 GB", status: "ok" as const, word: "Imported" },
  { title: "Low Tide Country", meta: "Bluray-2160p · 41%", status: "run" as const, word: "Downloading" },
  { title: "The Copper Coast S02E04", meta: "HDTV-720p · disk full", status: "bad" as const, word: "Failed" },
];

interface Release {
  id: string;
  title: string;
  quality: string;
  size: number;
  seeders: number;
}

const releases: readonly Release[] = [
  { id: "r1", title: "Low.Tide.Country.S01.2160p.WEB-DL", quality: "2160p", size: 48.2, seeders: 112 },
  { id: "r2", title: "Low.Tide.Country.S01.1080p.BluRay", quality: "1080p", size: 21.7, seeders: 340 },
  { id: "r3", title: "Low.Tide.Country.S01.1080p.WEB-DL", quality: "1080p", size: 14.9, seeders: 58 },
  { id: "r4", title: "Low.Tide.Country.S01.720p.HDTV", quality: "720p", size: 6.1, seeders: 9 },
];

const releaseColumns: TableColumns<Release> = [
  { id: "title", header: "Release", cell: (r) => r.title, width: "minmax(0, 3fr)", compare: (a, b) => a.title.localeCompare(b.title) },
  { id: "quality", header: "Quality", cell: (r) => <Chip>{r.quality}</Chip>, width: "minmax(0, 1fr)" },
  { id: "size", header: "Size", cell: (r) => `${r.size} GB`, width: "84px", align: "end", compare: (a, b) => a.size - b.size },
  { id: "seeders", header: "Seeders", cell: (r) => r.seeders, width: "84px", align: "end", compare: (a, b) => a.seeders - b.seeders },
];

function Tables(): ReactNode {
  const [sort, setSort] = useState<TableSort | null>({ column: "seeders", direction: "descending" });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["r2"]));
  return (
    <div className="kp-stack-lg">
      <Tray title="Releases" count={releases.length}>
        <Table
          label="Releases"
          columns={releaseColumns}
          rows={sortRows(releases, releaseColumns, sort)}
          rowKey={(r) => r.id}
          sort={sort}
          onSortChange={setSort}
          selection={{ selected, onSelectedChange: setSelected, rowLabel: (r) => `Pick ${r.title}`, allLabel: "Pick every release" }}
        />
      </Tray>
      <Facts
        items={[
          { label: "Name", value: "Basement NAS", action: <Button size="sm" variant="ghost">Rename</Button> },
          { label: "Address", value: "10.0.4.12:8080" },
          { label: "Free", value: "2.1 TB of 8 TB" },
        ]}
      />
    </div>
  );
}

function Containers(): ReactNode {
  const [count, setCount] = useState(1284);
  return (
    <div className="kp-stack-lg">
      <Tray
        title="Recent grabs"
        count={grabs.length}
        actions={<IconButton icon="more" label="More" size="sm" />}
        footer={
          <Button size="sm" variant="ghost" icon="arrow-right">
            All activity
          </Button>
        }
      >
        {grabs.map((g) => (
          <TrayRow key={g.title}>
            <StatusMark status={g.status} label={g.word} />
            <span className="kp-row-main">
              <b>{g.title}</b>
              <span className="kp-sub">{g.meta}</span>
            </span>
            <Chip status={g.status}>{g.word}</Chip>
          </TrayRow>
        ))}
      </Tray>
      <Stats
        items={[
          { label: "Works", value: <LiveNumber value={count} />, fact: "3 imported today" },
          { label: "Missing", value: 37, fact: "12 wanted" },
          { label: "Indexers", value: 4, fact: "1 failing" },
          { label: "Free space", value: "1.4 TB" },
        ]}
      />
      <div className="kp-grid2">
        <StandaloneCard title="Nodes" count={2}>
          <TrayRow>
            <StatusMark status="ok" shape="dot" />
            <span className="kp-row-main">Seedbox · Amsterdam</span>
          </TrayRow>
          <TrayRow>
            <StatusMark status="warn" shape="dot" />
            <span className="kp-row-main">Home server · sleeping</span>
          </TrayRow>
        </StandaloneCard>
        <Tray title="Requests">
          <EmptyState icon="user" title="No requests" action={<Button size="sm">Invite someone</Button>}>
            Requests from people you invite show up here.
          </EmptyState>
        </Tray>
      </div>
      <Spec label="Live number">
        <Button size="sm" onClick={() => setCount((c) => c + 1)}>
          Import one
        </Button>
      </Spec>
    </div>
  );
}

const indexers = ["Northwind", "Harbour", "Lantern", "Quarry", "Meridian", "Saltmarsh", "Cinder", "Ferryman", "Orchard", "Tollgate", "Wicket", "Bramble", "Kestrel", "Foundry", "Larkspur", "Millrace"];

function Disclosure(): ReactNode {
  return (
    <div className="kp-grid2">
      <Tray title="Scroll area" count={`${indexers.length} Indexers`}>
        <ScrollArea maxHeight={236} aria-label="Indexers">
          {indexers.map((name, i) => (
            <TrayRow key={name}>
              <StatusMark status={i === 3 ? "bad" : "ok"} shape="dot" />
              <span className="kp-row-main">{name}</span>
              <span className="kp-faint">{120 + i * 37}ms</span>
            </TrayRow>
          ))}
        </ScrollArea>
      </Tray>
      <Tray title="Collapsible">
        <Collapsible defaultOpen>
          <CollapsibleTrigger>Why this Release</CollapsibleTrigger>
          <CollapsiblePanel>
            <p className="kp-collapse-body">Best score among 2 matches. Seeded by 140 peers, within the size limit for HD 1080p.</p>
          </CollapsiblePanel>
        </Collapsible>
        <Collapsible>
          <CollapsibleTrigger>Skipped Releases</CollapsibleTrigger>
          <CollapsiblePanel>
            <p className="kp-collapse-body">4 below the cutoff, 1 from a failing Indexer.</p>
          </CollapsiblePanel>
        </Collapsible>
      </Tray>
    </div>
  );
}

const trail: readonly Step[] = [
  { id: "search", label: "Searched 4 Indexers", status: "done", meta: "8s" },
  { id: "grab", label: "Grabbed 1 release", status: "done", meta: "WEBDL-1080p" },
  { id: "dl", label: "Transferring from seedbox", status: "running", meta: "41%" },
  { id: "import", label: "Import", status: "waiting" },
];

const failedTrail: readonly Step[] = [
  { id: "search", label: "Searched 4 Indexers", status: "done" },
  { id: "import", label: "Import", status: "failed", detail: "Disk full on /media/movie. Free 2.9 GB and retry." },
];

function Steps(): ReactNode {
  return (
    <Tray title="Step trail">
      <StepTrail steps={trail} />
      <StepTrail steps={failedTrail} />
    </Tray>
  );
}

function Primitives(): ReactNode {
  return (
    <div className="fd kp">
      <Block title="Buttons" note="Ink is the primary. Everything you press is a pill and gives a little.">
        <Buttons />
      </Block>
      <Block title="Fields" note="Rounded rectangles, recessed into the page. Focus brightens the edge.">
        <Fields />
      </Block>
      <Block title="Choices" note="Ink when on. The label is part of the target.">
        <Choices />
      </Block>
      <Block title="Navigation" note="The indicator slides between options and never jumps.">
        <Navigation />
      </Block>
      <Block title="Popups" note="Menus, popovers and selects float. On a phone they become sheets.">
        <Popups />
      </Block>
      <Block title="Tooltips" note="The first waits 450ms and grows from its trigger. Move to a neighbour and the same tooltip glides there and takes its new size.">
        <Tooltips />
      </Block>
      <Block title="Overlays" note="Dialogs settle in from the centre. On a phone, a task or a confirm goes in a sheet that fits its content. The sheet is a side panel on desktop and a drawer on a phone.">
        <Overlays />
      </Block>
      <Block title="Toasts" note="They slide in from the right edge and leave the same way, by timer, close or a swipe. Older ones tuck behind the newest. Hover fans them out.">
        <ToastsDemo />
      </Block>
      <Block title="Meters" note="A meter turns amber near its limit, and red when you say it has failed.">
        <Meters />
      </Block>
      <Block title="Marks" note="Colour means status. On frost, marks keep a ring of the surface tone.">
        <Marks />
      </Block>
      <Block title="Containers" note="Trays hold rows under a band. Stats sit flush, cards keep a rim.">
        <Containers />
      </Block>
      <Block title="Tables and facts" note="Headers sort, boxes pick, and every word comes from the screen. Facts line their labels up.">
        <Tables />
      </Block>
      <Block title="Disclosure" note="Long lists fade at the edge. Panels open to their height.">
        <Disclosure />
      </Block>
      <Block title="Steps" note="A failed step opens to say why.">
        <Steps />
      </Block>
    </div>
  );
}

export const section: KitSection = {
  id: "primitives",
  title: "Components",
  description: "Every primitive in every state.",
  order: 20,
  Component: Primitives,
};
