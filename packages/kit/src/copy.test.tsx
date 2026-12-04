// @vitest-environment happy-dom
import { act, isValidElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import * as kit from "./index";
import * as features from "./features";
import type { JourneyCopy, JourneyView, PlanView, RequestView, SeasonView, StripGroup } from "./features";

const still = { finished: Promise.resolve(), cancel() {}, finish() {}, onfinish: null, playState: "finished" };
Object.assign(Element.prototype, { getAnimations: () => [], animate: () => still });
Object.assign(document, { getAnimations: () => [] });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const said = new Set<string>();
const t = (text: string): string => (said.add(text), text);

interface Fixture {
  covers: readonly string[];
  render: () => ReactElement;
  open?: () => void;
  derived?: readonly string[];
}

const {
  AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, Artwork, ArtworkSkeleton, Autocomplete, Avatar,
  Button, Checkbox, Chip, Collapsible, configureStage, CollapsiblePanel, CollapsibleTrigger, Dialog, DialogActions, DialogBody, DialogClose, DialogContent,
  DialogDescription, DialogTitle, DialogTrigger, EdgeStrips, EmptyState, Facts, Field, Icon, IconButton, Input, Kbd, Light, LiveNumber, Menu,
  MenuCheckboxItem, MenuContent, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger, Meter, MorphText, Popover,
  PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger, Progress, Radio, RadioGroup, ScrollArea, Segmented, Select, Sheet,
  SheetClose, SheetContent, SheetTrigger, Skeleton, Spinner, StageCanvas, StandaloneCard, Stats, StatusMark, StepTrail, Switch, Tab, Table, Tabs,
  TabsList, TabsPanel, Term, Textarea, toast, Toasts, Tooltip, Tray, TrayRow, DesktopShell, TopBar, TopBarSearch, Sidebar, SidebarGroup, SidebarItem,
  SidebarSeparator, SidebarToggle, InsetPanel, PhoneShell, PhoneTopBar, PhoneBack, PhoneBarButton, TabBar, TabBarItem,
} = kit;
const { CommandPalette, EpisodeStrip, ExposureRoute, JourneyRow, NodeRoster, PairingCard, Poster, RequestRow, SearchPlan, SeasonSection, StageTrack, WorkHero } =
  features;

const tap = (el: Element | null | undefined): void => {
  if (!(el instanceof HTMLElement)) throw new Error("nothing to tap");
  for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) el.dispatchEvent(new PointerEvent(type, { bubbles: true, button: 0, pointerType: "mouse" }));
  el.click();
};

const press = (text: string): void => tap([...document.querySelectorAll("button")].find((b) => b.textContent === text));

const journeyCopy: JourneyCopy = {
  searchAgain: "Erneut suchen",
  blocklist: "Release sperren",
  blocklisted: "Release gesperrt",
  source: (release, indexer) => (
    <>
      {release}
      {t(" über ")}
      {indexer}
    </>
  ),
  confirm: {
    title: "Dieses Release sperren?",
    body: (release, indexer) => (
      <>
        {t("Nie wieder ")}
        {release}
        {t(" von ")}
        {indexer}
      </>
    ),
    cancel: "Abbrechen",
  },
};

const track = [
  { stop: "search", state: "done", progress: 1, waiting: false, tip: "Gesucht" },
  { stop: "download", state: "failed", progress: 0.4, waiting: false, tip: "Download fehlgeschlagen" },
] as const;

const failed: JourneyView = {
  key: "low-tide",
  title: "Low Tide Country",
  art: null,
  facts: "2023 · 2160p",
  track,
  tone: "failed",
  step: "download",
  line: "Der Download ist fehlgeschlagen",
  brief: "Fehlgeschlagen",
  node: "Turm",
  failure: { cause: "Keine Videodatei", window: "Vor 3 Minuten", release: "Low.Tide.Country.2160p", indexer: "Nordlicht", blocklisted: false },
};

const pending: RequestView = {
  key: "violet",
  title: "Violet Hour",
  art: null,
  facts: "2024 · Film",
  requester: "Mira Lang",
  asked: "Vor 2 Tagen gewünscht",
  limit: "Noch 3 Wünsche",
  state: { kind: "pending" },
};

const requestCopy: features.RequestCopy & features.DecisionCopy = {
  approve: "Annehmen",
  deny: "Ablehnen",
  denied: "Abgelehnt",
  denyForm: {
    title: (view) => t(`${view.title} ablehnen`),
    note: () => t("Mira sieht den Grund"),
    reason: "Grund",
    placeholder: "Schon in der Bibliothek",
    cancel: "Zurück",
    submit: "Wunsch ablehnen",
  },
};

const plan: PlanView = {
  id: "plan",
  title: "Low Tide Country",
  status: "settled",
  narration: "Zwei Indexer haben geantwortet",
  indexers: [
    { name: "Nordlicht", state: "found", line: "3 Releases" },
    { name: "Südwind", state: "limit", line: "Limit erreicht" },
  ],
  plan: "Zwei Folgen fehlen",
  picks: [{ id: "a", title: "Low.Tide.Country.S02E04.1080p", quality: "HD", facts: "2,9 GB", fills: "Folge 4", why: "Beste Qualität", refused: false, freeleech: true }],
  others: [{ id: "b", title: "Low.Tide.Country.S02E04.720p", quality: "SD", facts: "1,1 GB", verdict: "Zu klein", refused: true, freeleech: false }],
  fold: "Ein weiteres Release",
  button: "Lädt",
};

const planCopy: features.SearchPlanCopy = {
  title: "Manuelle Suche",
  close: "Schließen",
  handle: "Größe ändern",
  indexers: "Indexer-Liste",
  plan: "Suchplan",
  freeleech: "Gratis",
  pick: (release) => t(`${release.title} wählen`),
  grab: (count) => t(`${count} laden`),
  picked: (count, of) => t(`${count} von ${of} gewählt`),
  none: "Wähle ein Release",
  grabbed: "Die Downloads starten",
};

const cells: StripGroup = [
  { key: "e1", code: "E01", title: "Ebbe", status: "met", word: "Vorhanden", monitored: true },
  { key: "e2", code: "E02", status: "met", word: "Vorhanden", monitored: true },
  { key: "e3", code: "E03", status: "downloading", word: "Lädt", progress: 0.5, monitored: true },
];

const stripCopy: features.StripCopy = { range: (a, b) => t(`${a.code} bis ${b.code}`), count: (n, word) => t(`${n} Folgen · ${word}`) };

const season: SeasonView = {
  number: 2,
  label: "Staffel 2",
  count: "3 Folgen",
  tally: "2 vorhanden",
  monitored: true,
  cells,
  rows: [{ key: "e1", code: "E01", title: "Ebbe", airs: "12. März", status: "met", word: "Vorhanden", monitored: true }],
};

const pairingCopy: features.PairingCopy = {
  title: "Node koppeln",
  idle: { lead: (host) => t(`Koppelt mit ${host}`), start: "Code erstellen" },
  code: { label: "Beitrittscode", copy: "Code kopieren", copied: "Kopiert" },
  facts: { key: "Schlüssel", link: "Verbindung", took: "Dauer" },
  choose: {
    paired: (node) => t(`${node} gekoppelt`),
    groups: "Rollengruppen",
    summary: (node, roles) => t(`${node}: ${roles.length}`),
    add: (node) => t(`${node} hinzufügen`),
  },
};

const groups = [{ id: "screens", label: "Seiten", items: [{ id: "home", label: "Start", detail: "Übersicht", current: true, keys: ["G", "H"] }] }];

const paletteCopy: features.PaletteCopy = {
  title: "Befehle",
  search: "Befehle durchsuchen",
  placeholder: "Werke und Seiten suchen",
  cancel: "Zurück",
  escape: "Esc-Taste",
  empty: (query) => t(`Kein Treffer für ${query}`),
  current: "Aktuell",
};

const seasonMatrix: features.SeasonMatrix<features.EpisodeRow> = {
  episode: "Folge",
  columns: [{ id: "hd", header: "HD", cell: (r) => r.word, detail: (r) => ({ label: t(`Details zu ${r.code}`), content: <p>{t(`Datei von ${r.title}`)}</p> }) }],
};

const fixtures: Record<string, Fixture> = {
  desktopShell: {
    covers: ["DesktopShell", "TopBar", "TopBarSearch", "Sidebar", "SidebarGroup", "SidebarItem", "SidebarSeparator", "SidebarToggle", "InsetPanel"],
    render: () => (
      <DesktopShell
        collapsed
        topBar={<TopBar brand="Strom" search={<TopBarSearch label="Werke suchen" shortcut={<Kbd>⌘K</Kbd>} />}>{t("Verbinde…")}</TopBar>}
        sidebar={
          <Sidebar label="Seiten" foot={<SidebarToggle label="Ausklappen" onClick={() => {}} />}>
            <SidebarGroup>
              <SidebarItem icon="library" label="Bibliothek" trailing={<Chip variant="count">3</Chip>} mark={<StatusMark status="warn" label="Warnung" />} tooltip="Bibliothek · 3">
                <SidebarGroup>
                  <SidebarItem icon="film" label="Filme" nested />
                </SidebarGroup>
              </SidebarItem>
            </SidebarGroup>
            <SidebarSeparator />
          </Sidebar>
        }
      >
        <InsetPanel banner={<p>{t("Abgleich läuft")}</p>} aside={<p>{t("Details")}</p>}>
          <h1>Start</h1>
        </InsetPanel>
      </DesktopShell>
    ),
  },
  phoneShell: {
    covers: ["PhoneShell", "PhoneTopBar", "PhoneBack", "PhoneBarButton", "TabBar", "TabBarItem"],
    render: () => (
      <PhoneShell
        topBar={<PhoneTopBar title="Filme" compact start={<PhoneBack label="Bibliothek" />} end={<PhoneBarButton icon="search" label="Suchen" />} />}
        tabBar={
          <TabBar label="Reiter" current={0}>
            <TabBarItem icon="home" label="Start" current badge="2" />
            <TabBarItem icon="more" label="Mehr" render={<button type="button" />} />
          </TabBar>
        }
      >
        <h1>Filme</h1>
      </PhoneShell>
    ),
  },
  icon: { covers: ["Icon", "Spinner", "StatusMark", "Kbd", "Chip"], render: () => <p><Icon name="search" /><Spinner /><StatusMark status="ok" label="Bereit" /><Kbd>⌘K</Kbd><Chip status="ok" dot>Vorhanden</Chip></p> },
  artwork: { covers: ["Artwork", "ArtworkSkeleton"], render: () => <div><Artwork id={null} title="Violet Hour" /><ArtworkSkeleton /></div> },
  avatar: { covers: ["Avatar"], render: () => <Avatar name="Mira Lang" />, derived: ["ML"] },
  buttons: { covers: ["Button", "IconButton"], render: () => <p><Button icon="plus">Hinzufügen</Button><IconButton icon="more" label="Aktionen" /></p> },
  fields: {
    covers: ["Field", "Input", "Textarea", "Checkbox", "Switch", "RadioGroup", "Radio"],
    render: () => (
      <form>
        <Field label="Pfad" help="Ein Ordner auf dem Server" error="Der Ordner fehlt">
          <Input placeholder="/medien/filme" />
        </Field>
        <Field label="Notiz">
          <Textarea placeholder="Optional" />
        </Field>
        <Checkbox aria-label="Überwacht" />
        <Switch aria-label="Aktiv" />
        <RadioGroup defaultValue="best" aria-label="Upgrade-Regel">
          <Radio value="best">Immer das beste</Radio>
          <Radio value="first">Das erste</Radio>
        </RadioGroup>
      </form>
    ),
  },
  segmented: {
    covers: ["Segmented"],
    render: () => <Segmented aria-label="Zeigen" defaultValue="all" options={[{ value: "all", label: "Alle" }, { value: "met", label: "Vorhanden" }]} />,
  },
  autocomplete: {
    covers: ["Autocomplete"],
    render: () => (
      <Autocomplete
        label="Suchen"
        placeholder="Titel suchen"
        value="sal"
        onValueChange={() => {}}
        groups={[
          { key: "ready", label: "Zum Ansehen", rows: [{ key: "w1", title: "Salzmarsch", meta: "2024 · Film", tag: "Bereit", art: null }], note: "Einige fehlen" },
          { key: "ask", label: "Wünschen", rows: [], note: <p>{t("Gleich wieder")}</p> },
        ]}
        onPick={() => {}}
        onSubmit={() => {}}
        fills="float"
      />
    ),
    open: () => {
      const input = document.querySelector<HTMLElement>('[role="combobox"]');
      input?.focus();
      input?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    },
  },
  select: {
    covers: ["Select"],
    render: () => <Select label="Qualität" options={[{ value: "hd", label: "HD" }, { value: "uhd", label: "Ultra HD" }]} />,
    open: () => {
      const trigger = document.querySelector<HTMLElement>(".k-select");
      trigger?.focus();
      trigger?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    },
  },
  tabs: {
    covers: ["Tabs", "TabsList", "Tab", "TabsPanel"],
    render: () => (
      <Tabs defaultValue="files">
        <TabsList>
          <Tab value="files">Dateien</Tab>
          <Tab value="history">Verlauf</Tab>
        </TabsList>
        <TabsPanel value="files">Zwei Dateien</TabsPanel>
      </Tabs>
    ),
  },
  menu: {
    covers: ["Menu", "MenuTrigger", "MenuContent", "MenuGroup", "MenuGroupLabel", "MenuItem", "MenuCheckboxItem", "MenuSeparator", "MenuContextTrigger"],
    render: () => (
      <div>
        <Menu defaultOpen>
          <MenuTrigger render={<IconButton icon="more" label="Aktionen" />} />
          <MenuContent>
            <MenuGroup>
              <MenuGroupLabel>Werk</MenuGroupLabel>
              <MenuItem value="search" icon="search">Jetzt suchen</MenuItem>
              <MenuCheckboxItem value="watch" description="Gehört zu einer Sammlung">Überwacht</MenuCheckboxItem>
            </MenuGroup>
            <MenuSeparator />
          </MenuContent>
        </Menu>
        <Menu>
          <MenuContextTrigger>Rechtsklick hier</MenuContextTrigger>
        </Menu>
      </div>
    ),
  },
  popover: {
    covers: ["Popover", "PopoverTrigger", "PopoverContent", "PopoverTitle", "PopoverDescription", "PopoverClose"],
    render: () => (
      <Popover defaultOpen>
        <PopoverTrigger render={<Button>Details</Button>} />
        <PopoverContent>
          <PopoverTitle>Freigabe</PopoverTitle>
          <PopoverDescription>Zwei Nutzer sehen es</PopoverDescription>
          <PopoverClose render={<Button>Fertig</Button>} />
        </PopoverContent>
      </Popover>
    ),
  },
  dialog: {
    covers: ["Dialog", "DialogTrigger", "DialogContent", "DialogTitle", "DialogDescription", "DialogBody", "DialogActions", "DialogClose"],
    render: () => (
      <Dialog defaultOpen>
        <DialogTrigger render={<Button>Ordner hinzufügen</Button>} />
        <DialogContent>
          <DialogTitle>Neuer Ordner</DialogTitle>
          <DialogDescription>SlipStream durchsucht ihn</DialogDescription>
          <DialogBody>Inhalt</DialogBody>
          <DialogActions>
            <DialogClose render={<Button>Abbrechen</Button>} />
          </DialogActions>
        </DialogContent>
      </Dialog>
    ),
  },
  alert: {
    covers: ["AlertDialog", "AlertDialogTrigger", "AlertDialogContent", "AlertDialogTitle", "AlertDialogDescription", "AlertDialogClose"],
    render: () => (
      <AlertDialog defaultOpen>
        <AlertDialogTrigger render={<Button>Entfernen</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>Werk entfernen?</AlertDialogTitle>
          <AlertDialogDescription>Die Dateien bleiben</AlertDialogDescription>
          <AlertDialogClose render={<Button>Behalten</Button>} />
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
  sheet: {
    covers: ["Sheet", "SheetTrigger", "SheetContent", "SheetClose"],
    render: () => (
      <Sheet defaultOpen>
        <SheetTrigger render={<Button>Öffnen</Button>} />
        <SheetContent title="Release" handleLabel="Größe ändern" description="Von zwei Indexern" actions={<SheetClose render={<IconButton icon="close" label="Schließen" />} />}>
          Inhalt
        </SheetContent>
      </Sheet>
    ),
  },
  term: { covers: ["Term"], render: () => <Term definition="Spieler draußen erreichen es.">Erreichbar</Term>, open: () => document.querySelector("button")?.click() },
  tooltip: { covers: ["Tooltip"], render: () => <Tooltip content="Hinweis"><Button>Mit Hinweis</Button></Tooltip> },
  toasts: {
    covers: ["Toasts"],
    render: () => <Toasts label="Mitteilungen" dismissLabel="Verwerfen" />,
    open: () => void toast({ title: t("Import fertig"), description: t("Zwei Dateien"), action: { label: t("Rückgängig"), onAction: () => {} } }),
  },
  bars: {
    covers: ["Progress", "Meter", "StepTrail", "LiveNumber"],
    render: () => (
      <div>
        <Progress value={40} label="Lädt" reading="40 %" />
        <Meter value={5} max={6} label="API-Aufrufe" reading="5 von 6" />
        <StepTrail steps={[{ id: "s", label: "Suche", status: "done", meta: "4 s" }, { id: "i", label: "Import", status: "failed", detail: "Keine Datei" }]} />
        <LiveNumber value={1234} />
      </div>
    ),
  },
  blocks: {
    covers: ["Tray", "TrayRow", "StandaloneCard", "Stats", "EmptyState", "ScrollArea", "Collapsible", "CollapsibleTrigger", "CollapsiblePanel", "Facts"],
    render: () => (
      <div>
        <Tray title="Wartend" count={2} footer="Zwei Einträge">
          <TrayRow>Eine Zeile</TrayRow>
        </Tray>
        <StandaloneCard title="Karte" count={1}>Karteninhalt</StandaloneCard>
        <Stats items={[{ label: "Werke", value: 12, fact: "3 neu" }]} />
        <EmptyState icon="search" title="Nichts gefunden">Versuche einen anderen Namen</EmptyState>
        <ScrollArea aria-label="Protokoll">Protokollzeile</ScrollArea>
        <Collapsible defaultOpen>
          <CollapsibleTrigger>Mehr</CollapsibleTrigger>
          <CollapsiblePanel>Ausgeklappt</CollapsiblePanel>
        </Collapsible>
        <Facts items={[{ label: "Pfad", value: "/medien", action: <Button>Ändern</Button> }]} />
      </div>
    ),
  },
  table: {
    covers: ["Table"],
    render: () => (
      <Table
        label="Releases"
        columns={[{ id: "name", header: "Name", cell: (r: { name: string }) => r.name, compare: (a, b) => a.name.localeCompare(b.name) }]}
        rows={[{ name: "Ebbe.1080p" }]}
        rowKey={(r) => r.name}
        sort={{ column: "name", direction: "ascending" }}
        onSortChange={() => {}}
        selection={{ selected: new Set(), onSelectedChange: () => {}, rowLabel: (r) => t(`${r.name} wählen`), allLabel: "Alle wählen" }}
      />
    ),
  },
  skeleton: {
    covers: ["Skeleton"],
    render: () => (
      <Skeleton data={[{ title: "Ebbe" }]} sample={[{ title: "Muster" }]} label="Suche läuft">
        {(rows) => rows.map((r) => <b key={r.title}>{r.title}</b>)}
      </Skeleton>
    ),
  },
  motion: { covers: ["MorphText", "Light", "StageCanvas", "EdgeStrips"], render: () => <div><StageCanvas /><EdgeStrips /><Light kind="alive" active><MorphText>Sucht gerade</MorphText></Light></div> },
  journey: {
    covers: ["JourneyRow", "StageTrack"],
    render: () => <JourneyRow view={failed} copy={journeyCopy} onSearchAgain={() => {}} onBlocklist={() => {}} />,
    open: () => press(journeyCopy.blocklist),
  },
  stageTrack: { covers: ["StageTrack"], render: () => <StageTrack segments={track} /> },
  request: {
    covers: ["RequestRow"],
    render: () => <RequestRow view={pending} copy={requestCopy} onApprove={() => {}} onDeny={() => {}} />,
    open: () => press(requestCopy.deny),
  },
  requestViewing: { covers: ["RequestRow"], render: () => <RequestRow view={pending} copy={{ denied: "Abgelehnt" }} /> },
  requestDenied: { covers: ["RequestRow"], render: () => <RequestRow view={{ ...pending, state: { kind: "denied", reason: "Schon da" } }} copy={requestCopy} /> },
  requestApproved: { covers: ["RequestRow"], render: () => <RequestRow view={{ ...pending, state: { kind: "approved", journey: failed } }} copy={requestCopy} /> },
  work: {
    covers: ["Poster", "WorkHero"],
    render: () => (
      <div>
        <Poster href="#w" view={{ id: "w", title: "Violet Hour", year: 2024, art: null, tone: "downloading", met: 0.5, progress: 0.42, line: "Lädt", label: "Violet Hour, lädt" }} />
        <WorkHero view={{ title: "Violet Hour", facts: "2024 · Drama", overview: "Eine Fähre", art: null, failed: false, chips: [{ label: "Vorhanden", tone: "ok" }] }} actions={<Button>Suchen</Button>} titleImage="/logo.png" />
      </div>
    ),
  },
  season: {
    covers: ["SeasonSection", "EpisodeStrip"],
    render: () => <SeasonSection view={season} copy={{ monitor: (s) => t(`${s.label} überwachen`), strip: stripCopy }} defaultOpen onMonitorChange={() => {}} />,
  },
  seasonMatrix: {
    covers: ["SeasonSection"],
    render: () => (
      <SeasonSection
        view={season}
        copy={{ monitor: (s) => t(`${s.label} überwachen`), strip: stripCopy }}
        defaultOpen
        matrix={seasonMatrix}
        rowActions={(r) => <IconButton icon="more" label={t(`Aktionen für ${r.code}`)} />}
        virtual={{ height: 440, count: 10, first: 0 }}
      />
    ),
    open: () => tap(document.querySelector("[aria-label='Details zu E01']")),
  },
  seasonCards: {
    covers: ["SeasonSection"],
    render: () => {
      configureStage({ theme: "dark", overrides: { device: "phone" } });
      return (
        <SeasonSection
          view={{ ...season, rows: [...season.rows, { key: "e2", code: "E02", title: "Flut", airs: "19. März", status: "unreleased", word: "Unveröffentlicht", monitored: true }] }}
          copy={{ monitor: (s) => t(`${s.label} überwachen`), strip: stripCopy }}
          defaultOpen
          matrix={{ ...seasonMatrix, span: (r) => (r.key === "e2" ? t("Noch nicht gesehen") : null) }}
          rowActions={(r) => <IconButton icon="more" label={t(`Aktionen für ${r.code}`)} />}
        />
      );
    },
    open: () => tap(document.querySelector("[aria-label='Details zu E01']")),
  },
  strip: { covers: ["EpisodeStrip"], render: () => <EpisodeStrip groups={[cells]} label="Staffel 2" copy={stripCopy} /> },
  searchPlan: { covers: ["SearchPlan"], render: () => <SearchPlan copy={planCopy} open onOpenChange={() => {}} plan={plan} onGrab={() => {}} /> },
  searchPlanEmpty: { covers: ["SearchPlan"], render: () => <SearchPlan copy={planCopy} open onOpenChange={() => {}} plan={null} onGrab={() => {}} /> },
  roster: {
    covers: ["NodeRoster"],
    render: () => (
      <NodeRoster
        copy={{ title: "Knoten", list: "Knotenliste", roles: "Rollen" }}
        nodes={[
          {
            id: "tower",
            name: "Turm",
            standing: "online",
            word: "Online",
            line: "Seit 3 Tagen",
            activity: "Lädt zwei Folgen",
            roles: [{ key: "store", label: "Speichern", state: "holding", note: "Hält 4 TB" }, { key: "acq", label: "Beschaffen", state: "covering" }],
            notice: { level: "warning", text: "Platte fast voll" },
          },
        ]}
      />
    ),
  },
  exposure: {
    covers: ["ExposureRoute"],
    render: () => (
      <ExposureRoute
        route={{ id: "r", title: "Web-Oberfläche", hops: ["Internet", "Router", "turm:8080"], path: "Internet zu Router zu turm:8080", state: "exposed", verdict: "Ohne TLS", risk: "Passwörter im Klartext", fix: "TLS einschalten" }}
        onFix={() => {}}
      />
    ),
  },
  exposureWanted: {
    covers: ["ExposureRoute"],
    render: () => (
      <ExposureRoute
        route={{
          id: "w",
          title: "Plex",
          hops: ["Spieler", { label: "Router", result: "geschlossen", status: "bad", note: "nicht erreicht" }],
          path: "Stationen von Plex",
          state: "unreachable",
          verdict: "Braucht Relay",
          kind: { label: "Direkt", definition: "Spieler verbinden sich direkt." },
          untested: { label: "Nicht getestet", definition: "Kein Knoten draußen hat es versucht." },
          definition: "Spieler draußen erreichen es nicht.",
          severity: "warn",
          risk: "Der Router lässt nichts herein.",
        }}
        selectedHop={1}
        onSelectHop={() => {}}
        actions={<IconButton icon="more" label="Plex-Aktionen" />}
      />
    ),
  },
  exposureFolded: {
    covers: ["ExposureRoute"],
    render: () => (
      <ExposureRoute
        route={{ id: "f", title: "Plex", folded: true, kind: { label: "Direkt" }, hops: ["Spieler"], path: "Stationen von Plex", state: "reachable", verdict: "Erreichbar", risk: "Keins" }}
      />
    ),
  },
  exposureUnchecked: {
    covers: ["ExposureRoute"],
    render: () => (
      <ExposureRoute id="route-plex" route={{ id: "u", title: "Plex", hops: [], path: "Stationen von Plex", state: "unchecked" }} detail={<p>{t("Noch nicht geprüft.")}</p>} />
    ),
  },
  pairingLoading: { covers: ["PairingCard"], render: () => <PairingCard copy={pairingCopy} view={{ stage: "loading", line: "Lädt den Code" }} /> },
  pairingUnshown: {
    covers: ["PairingCard"],
    render: () => <PairingCard variant="plain" copy={pairingCopy} view={{ stage: "unshown", line: "Der Code wird nur einmal gezeigt.", renew: "Neuer Code" }} onStart={() => {}} />,
  },
  pairingPlain: {
    covers: ["PairingCard"],
    render: () => (
      <PairingCard
        variant="plain"
        copy={pairingCopy}
        view={{
          stage: "waiting",
          code: "QX7-41B",
          expires: "Gilt 10 Minuten",
          line: "Wartet auf den Rechner",
          ways: { label: "Wege zum Code", items: [{ title: "Befehl.", text: "Auf dem Rechner ausführen:", command: "slipstream join QX7-41B" }] },
        }}
        openCodes={{
          title: "Offene Codes",
          revoke: "Widerrufen",
          codes: [{ id: "a", title: "Dieser Code", meta: "Läuft 14:20 ab", revoke: "Diesen Code widerrufen", error: "Schon benutzt" }],
          onRevoke: () => {},
        }}
        address={{ ask: "Erreicht Turm nicht?", open: true, content: <Input aria-label="Rechneradresse" /> }}
      />
    ),
  },
  pairingIdle: { covers: ["PairingCard"], render: () => <PairingCard copy={pairingCopy} view={{ stage: "idle", host: "Turm" }} onStart={() => {}} /> },
  pairingWaiting: { covers: ["PairingCard"], render: () => <PairingCard copy={pairingCopy} view={{ stage: "waiting", code: "QX7-41B", expires: "Gilt 10 Minuten", line: "Wartet auf den Rechner" }} /> },
  pairingPaired: {
    covers: ["PairingCard"],
    render: () => <PairingCard copy={pairingCopy} view={{ stage: "paired", node: "Keller", line: "Gekoppelt", key: "ed25519:4f2a", link: "Direkt", took: "4 s" }} />,
  },
  pairingChoosing: {
    covers: ["PairingCard"],
    render: () => <PairingCard copy={pairingCopy} view={{ stage: "choosing", node: "Keller", line: "Was soll Keller tun?", groups: [{ group: "Lagern", roles: ["Speichern"] }] }} onChoose={() => {}} />,
  },
  palette: {
    covers: ["CommandPalette"],
    render: () => <CommandPalette copy={paletteCopy} open onOpenChange={() => {}} groups={groups} onRun={() => {}} />,
  },
  paletteEmpty: { covers: ["CommandPalette"], render: () => <CommandPalette copy={paletteCopy} open onOpenChange={() => {}} groups={[]} onRun={() => {}} /> },
};

function gather(value: unknown, into: Set<string>, seen: WeakSet<object>): void {
  if (typeof value === "string") {
    into.add(value);
    return;
  }
  if (typeof value !== "object" || value === null || seen.has(value)) return;
  seen.add(value);
  if (isValidElement(value)) {
    gather(value.props, into, seen);
    return;
  }
  for (const v of value instanceof Set || value instanceof Map ? value.values() : Object.values(value)) gather(v, into, seen);
}

const letters = /\p{L}/u;
const checked = ["aria-label", "aria-description", "aria-roledescription", "aria-valuetext", "title", "placeholder", "alt"];

function stray(text: string, allowed: readonly string[]): boolean {
  let rest = text;
  for (const a of allowed) rest = rest.split(a).join(" ");
  return letters.test(rest);
}

function strays(root: Element, allowed: readonly string[]): string[] {
  const found: string[] = [];
  for (const el of [root, ...root.querySelectorAll("*")]) {
    for (const name of checked) {
      const v = el.getAttribute(name);
      if (v && stray(v, allowed)) found.push(`${el.tagName.toLowerCase()}[${name}="${v}"]`);
    }
  }
  const walk = (el: Element): void => {
    if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || !stray(el.textContent ?? "", allowed)) return;
    for (const node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && stray(node.textContent ?? "", allowed)) found.push(`text "${node.textContent}" in <${el.tagName.toLowerCase()} class="${el.className}">`);
      if (node instanceof Element) walk(node);
    }
  };
  walk(root);
  return found;
}

const components = [...Object.entries(kit), ...Object.entries(features)]
  .filter(([name, value]) => /^[A-Z]/.test(name) && (typeof value === "function" || typeof value === "object"))
  .map(([name]) => name);

afterEach(() => {
  configureStage({ theme: "dark" });
  document.body.replaceChildren();
  said.clear();
});

describe("every visible string comes from the caller", () => {
  it("has a fixture for every exported component", () => {
    const covered = new Set(Object.values(fixtures).flatMap((f) => f.covers));
    expect(components.filter((name) => !covered.has(name))).toEqual([]);
  });

  it.each(Object.entries(fixtures))("%s", async (_, fixture) => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host);
    const element = fixture.render();
    await act(async () => root.render(element));
    if (fixture.open) await act(async () => fixture.open?.());
    await act(async () => {});
    const allowed = new Set<string>([...said, ...(fixture.derived ?? [])]);
    gather(element, allowed, new WeakSet());
    const sorted = [...allowed].filter((s) => letters.test(s)).sort((a, b) => b.length - a.length);
    const found = strays(document.body, sorted);
    await act(async () => root.unmount());
    expect(found).toEqual([]);
  });
});
