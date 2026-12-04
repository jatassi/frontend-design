// @vitest-environment happy-dom
import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { configureStage } from "../../stage/react";
import { EpisodeStrip } from "./EpisodeStrip";
import { Poster } from "./Poster";
import { SeasonSection, type SeasonMatrix, type SeasonSectionProps } from "./SeasonSection";
import type { EpisodeRow, PosterView, SeasonView } from "./types";
import { WorkHero, type WorkHeroProps } from "./WorkHero";

const still = { finished: Promise.resolve(), cancel() {}, finish() {}, onfinish: null, playState: "finished" };
Object.assign(Element.prototype, { getAnimations: () => [], animate: () => still });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const roots: Root[] = [];

afterEach(async () => {
  for (const root of roots.splice(0)) await act(async () => root.unmount());
  document.body.replaceChildren();
  configureStage({ theme: "dark" });
});

async function show(node: React.ReactNode): Promise<void> {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  roots.push(root);
  await act(async () => root.render(node));
}

const view: PosterView = { id: "w", title: "Violet Hour", year: 2024, art: null, tone: "missing", met: 0, progress: null, line: null, label: "Violet Hour" };

function RouterLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }): React.ReactNode {
  const { to, ...rest } = props;
  return <a {...rest} href={to} />;
}

describe("Poster", () => {
  it("is the link its render element makes, carrying that element's props", async () => {
    await show(<Poster view={view} render={<RouterLink to="/works/w" tabIndex={-1} data-work="w" />} />);
    const links = document.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe("/works/w");
    expect(links[0]?.getAttribute("tabindex")).toBe("-1");
    expect(links[0]?.getAttribute("data-work")).toBe("w");
    expect(links[0]?.getAttribute("aria-label")).toBe("Violet Hour");
  });
});

describe("Poster mark", () => {
  it.each<[string, Partial<PosterView>, boolean]>([
    ["nothing met and nothing running", { tone: "missing", met: 0 }, false],
    ["part met", { tone: "missing", met: 0.5 }, true],
    ["running from nothing", { tone: "downloading", met: 0, progress: 0 }, true],
    ["failed", { tone: "failed", met: 0, line: "Import failed" }, true],
    ["complete", { tone: "complete", met: 1 }, false],
  ])("with %s, shows a mark: %s", async (_, change, shown) => {
    await show(<Poster view={{ ...view, ...change }} href="/works/w" />);
    const mark = document.querySelector(".wk-mark");
    const hidden = mark?.hasAttribute("data-empty") === true || document.querySelector(".wk-poster")?.getAttribute("data-tone") === "complete";
    expect(!hidden).toBe(shown);
  });
});

describe("WorkHero", () => {
  const hero = { title: "Violet Hour", facts: "2024", overview: "", art: null, failed: false, chips: [] };
  it.each<[WorkHeroProps["titleLevel"], string, string | null]>([
    [undefined, "H2", null],
    [1, "H1", null],
    [null, "P", "true"],
  ])("sets the title at level %s", async (titleLevel, tag, hidden) => {
    await show(<WorkHero view={hero} titleLevel={titleLevel} />);
    const title = document.querySelector(".wk-hero-title");
    expect(title?.tagName).toBe(tag);
    expect(title?.getAttribute("aria-hidden")).toBe(hidden);
  });

  it.each<[string, string | undefined, boolean, string]>([
    ["no image", undefined, false, "Violet Hour"],
    ["an image", "/logo.png", false, "img Violet Hour"],
    ["an image that fails", "/gone.png", true, "Violet Hour"],
  ])("with %s, names its title by the image's alt or its text", async (_, titleImage, fails, shown) => {
    await show(<WorkHero view={hero} titleLevel={1} titleImage={titleImage} />);
    const img = document.querySelector("h1 img");
    if (fails) await act(async () => img?.dispatchEvent(new Event("error")));
    const title = document.querySelector("h1");
    const logo = title?.querySelector("img");
    expect(logo ? `img ${logo.getAttribute("alt")}` : title?.textContent).toBe(shown);
  });

  it("lists its chips under their name", async () => {
    await show(<WorkHero view={{ ...hero, chips: [{ label: "1 of 2 met" }, { label: "1 failed", tone: "bad" }] }} chipsLabel="Download status" />);
    const list = document.querySelector('ul[aria-label="Download status"]');
    expect([...(list?.querySelectorAll("li") ?? [])].map((li) => li.textContent)).toEqual(["1 of 2 met", "1 failed"]);
  });
});

describe("EpisodeStrip", () => {
  it("names each segment as an image, so its label is allowed", async () => {
    const copy = { range: () => "", count: () => "" };
    await show(<EpisodeStrip groups={[[{ key: "e1", code: "S1E1", status: "met", word: "Met", monitored: true }]]} label="1 Met" copy={copy} />);
    const named = [...document.querySelectorAll("[aria-label]")].filter((el) => el.getAttribute("aria-label") === "S1E1, Met");
    expect(named.map((el) => el.getAttribute("role"))).toEqual(["img"]);
  });
});

interface Ep extends EpisodeRow {
  quality: string;
}

const ep = (n: number, monitored = true): Ep => ({ key: `e${n}`, code: `E0${n}`, title: `Part ${n}`, airs: "", status: "met", word: "Met", monitored, quality: `${n}080p` });

const season: SeasonView<Ep> = { number: 1, label: "Season 1", count: "2 episodes", tally: "2 met", monitored: true, cells: [], rows: [ep(1), ep(2)] };
const seasonCopy = { monitor: () => "Monitor", strip: { range: () => "", count: () => "" } };

const matrix: SeasonMatrix<Ep> = {
  episode: "Episode",
  columns: [{ id: "hd", header: "HD", cell: (r) => r.quality, detail: (r) => (r.key === "e1" ? { label: `Details of ${r.code}`, content: <p>{r.title} file</p> } : null) }],
};

const phone = (): void => configureStage({ theme: "dark", overrides: { device: "phone" } });
const bodyRows = '[role="listitem"], [role="rowgroup"]:last-child > [role="row"], .wk-season-cards > li';

function Season(props: Partial<SeasonSectionProps<Ep>>): ReactNode {
  return <SeasonSection view={season} copy={seasonCopy} defaultOpen {...props} />;
}

describe("SeasonSection", () => {
  const toggle = (): HTMLElement => document.querySelector<HTMLElement>("button[aria-expanded]") as HTMLElement;

  it("opens and closes only as the caller says when the caller holds its open state", async () => {
    const asked: boolean[] = [];
    await show(<Season defaultOpen={undefined} open={false} onOpenChange={(next) => asked.push(next)} />);
    await act(async () => toggle().click());
    const closed = document.querySelectorAll(bodyRows).length;
    await show(<Season defaultOpen={undefined} open />);
    expect([asked, closed, document.querySelectorAll(bodyRows).length]).toEqual([[true], 0, 2]);
  });

  it.each<[string, Partial<SeasonSectionProps<Ep>>, string[]]>([
    ["no control", {}, []],
    ["the built-in switch", { onMonitorChange: () => {} }, ["switch"]],
    ["the caller's control", { onMonitorChange: () => {}, monitor: <input type="checkbox" aria-label="Monitor" /> }, ["checkbox"]],
  ])("monitors with %s", async (_, props, kinds) => {
    await show(<Season {...props} />);
    const controls = [...document.querySelectorAll('[aria-label="Monitor"]')];
    expect(controls.map((el) => el.getAttribute("role") ?? (el as HTMLInputElement).type)).toEqual(kinds);
  });

  it("shows the caller's art in its toggle, hidden from assistive technology so the name stays the season's", async () => {
    await show(<Season art={<img src="/s1.jpg" alt="" data-art="" />} />);
    const art = toggle().querySelector("[data-art] img, img[data-art]");
    expect(art?.closest('[aria-hidden="true"]') !== null && toggle().contains(art ?? null)).toBe(true);
  });

  it.each<[string, Partial<SeasonView<Ep>>, string, boolean]>([
    ["tally and count", { cells: [] }, "Season 12 met · 2 episodes", true],
    ["a tally alone", { count: undefined, cells: [] }, "Season 12 met", true],
    ["neither, and no strip", { count: undefined, tally: undefined, cells: undefined }, "Season 1", false],
  ])("sums itself up with %s", async (_, change, name, strip) => {
    await show(<Season view={{ ...season, ...change }} />);
    expect([toggle().textContent, document.querySelector('[role="group"][aria-label^="Season 1"]') !== null]).toEqual([name, strip]);
  });

  it.each([
    ["a press", false, false, true],
    ["hover, without hover", false, true, false],
    ["hover, with hover", true, true, true],
  ] as const)("on %s, opens a cell's detail or not", async (_, hover, byHover, opens) => {
    await show(<Season matrix={{ ...matrix, columns: [{ ...matrix.columns[0], detail: (r) => ({ label: `Details of ${r.code}`, content: "File", hover }) }] }} />);
    const button = document.querySelector<HTMLElement>("[aria-label='Details of E01']");
    await act(async () => {
      if (!byHover) return button?.click();
      for (const type of ["pointerenter", "pointermove", "mouseenter", "mousemove"]) button?.dispatchEvent(new PointerEvent(type, { bubbles: type.endsWith("move"), pointerType: "mouse" }));
      await new Promise((done) => setTimeout(done, 400));
    });
    expect(document.querySelector('[role="dialog"][aria-label="Details of E01"]') !== null).toBe(opens);
  });

  it.each<[string, SeasonMatrix<Ep>["name"], string[]]>([
    ["by default", undefined, ["E01 Part 1", "E02 Part 2"]],
    ["by the matrix's name", (r) => `Edition ${r.key}`, ["Edition e1", "Edition e2"]],
  ])("names each phone card %s", async (_, name, names) => {
    phone();
    await show(<Season matrix={{ ...matrix, name }} />);
    expect([...document.querySelectorAll(".wk-season-cards > li")].map((li) => li.getAttribute("aria-label"))).toEqual(names);
  });

  it("on a phone, lays each episode out as a card of the matrix's headers and cells, named by the season", async () => {
    phone();
    await show(<Season matrix={matrix} />);
    const cards = [...document.querySelectorAll('ul[aria-label="Season 1"] > li')];
    expect([document.querySelector('[role="table"]'), cards.map((c) => [...c.querySelectorAll(".wk-card-cell")].map((cell) => cell.textContent))]).toEqual([
      null,
      [["HD1080p"], ["HD2080p"]],
    ]);
  });

  it.each([["desktop", false], ["phone", true]] as const)("on a %s, shows a row's span in place of its cells, keeping the episode", async (_, onPhone) => {
    if (onPhone) phone();
    await show(<Season matrix={{ ...matrix, span: (r) => (r.key === "e2" ? "Not seen yet" : null) }} />);
    const rows = [...document.querySelectorAll(bodyRows)];
    expect(rows.map((r) => [r.querySelector(".wk-ep-code")?.textContent, r.querySelector("[data-span], .wk-card-span")?.textContent ?? null, r.querySelectorAll('[data-col="hd"]').length])).toEqual([
      ["E01", null, 1],
      ["E02", "Not seen yet", 0],
    ]);
  });

  it.each<[string, boolean, SeasonMatrix<Ep>["lead"], string[]]>([
    ["desktop", false, undefined, ["E01Part 1⋯", "E02Part 2⋯"]],
    ["phone", true, undefined, ["E01Part 1⋯", "E02Part 2⋯"]],
    ["desktop", false, (r) => `Cut ${r.key}`, ["Cut e1⋯", "Cut e2⋯"]],
    ["phone", true, (r) => `Cut ${r.key}`, ["Cut e1⋯", "Cut e2⋯"]],
  ])("on a %s, leads each row with the episode or the matrix's own lead, beside the row's actions", async (_, onPhone, lead, shown) => {
    if (onPhone) phone();
    await show(<Season matrix={{ ...matrix, lead }} rowActions={() => <button type="button">⋯</button>} />);
    expect([...document.querySelectorAll(".wk-ep-lead")].map((el) => el.textContent)).toEqual(shown);
  });

  it("lays each episode out against the matrix's columns, in a table named by the season", async () => {
    await show(<Season matrix={matrix} />);
    const table = document.querySelector('[role="table"][aria-label="Season 1"]');
    const text = (sel: string): (string | null)[] => [...(table?.querySelectorAll(sel) ?? [])].map((el) => el.textContent);
    expect([text('[role="columnheader"]'), text('[role="cell"][data-col="hd"]')]).toEqual([
      ["Episode", "HD"],
      ["1080p", "2080p"],
    ]);
  });

  it.each([["desktop", false], ["phone", true]] as const)("on a %s, opens a cell's detail in a popover from a button its detail names", async (_, onPhone) => {
    if (onPhone) phone();
    await show(<Season matrix={matrix} />);
    const buttons = [...document.querySelectorAll("button[aria-label^='Details of']")];
    expect(buttons.map((b) => b.getAttribute("aria-label"))).toEqual(["Details of E01"]);
    await act(async () => (buttons[0] as HTMLElement).click());
    expect(document.querySelector('[role="dialog"][aria-label="Details of E01"]')?.textContent).toBe("Part 1 file");
  });

  it.each<[string, SeasonMatrix<Ep> | undefined, boolean]>([
    ["list", undefined, false],
    ["matrix", matrix, false],
    ["phone matrix", matrix, true],
  ])("as a %s, puts each row's actions in that row", async (_, m, onPhone) => {
    if (onPhone) phone();
    await show(<Season matrix={m} rowActions={(r) => <button type="button">{`Search ${r.code}`}</button>} />);
    const rows = [...document.querySelectorAll(bodyRows)];
    expect(rows.map((r) => r.querySelector("button:last-of-type")?.textContent)).toEqual(["Search E01", "Search E02"]);
  });

  it.each<[string, SeasonMatrix<Ep> | undefined, boolean, string, string]>([
    ["list", undefined, false, '[role="listitem"]', "aria-posinset"],
    ["matrix", matrix, false, '[role="rowgroup"]:last-child > [role="row"]', "aria-rowindex"],
    ["phone matrix", matrix, true, ".wk-season-cards > li", "aria-posinset"],
  ])("as a %s, places a window of rows where the caller says and announces where it sits", async (_, m, onPhone, rowSel, index) => {
    if (onPhone) phone();
    let body: HTMLElement | null = null;
    await show(
      <Season
        matrix={m}
        virtual={{ height: 4400, count: 100, first: 40, ref: (node) => void (body = node) }}
        rowProps={(_r, i) => ({ style: { transform: `translateY(${(40 + i) * 44}px)` } })}
      />,
    );
    const rows = [...document.querySelectorAll<HTMLElement>(rowSel)];
    expect([
      body === rows[0]?.parentElement,
      (body as HTMLElement | null)?.style.height,
      rows.map((r) => [r.getAttribute(index), r.style.transform]),
    ]).toEqual([
      true,
      "4400px",
      index === "aria-rowindex"
        ? [["42", "translateY(1760px)"], ["43", "translateY(1804px)"]]
        : [["41", "translateY(1760px)"], ["42", "translateY(1804px)"]],
    ]);
  });
});
