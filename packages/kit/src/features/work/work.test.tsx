// @vitest-environment happy-dom
import { act, type AnchorHTMLAttributes } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { EpisodeStrip } from "./EpisodeStrip";
import { Poster } from "./Poster";
import type { PosterView } from "./types";
import { WorkHero, type WorkHeroProps } from "./WorkHero";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => document.body.replaceChildren());

async function show(node: React.ReactNode): Promise<void> {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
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
