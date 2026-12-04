// @vitest-environment happy-dom
import { act, type AnchorHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { JourneyRow, type JourneyRowProps } from "../journey/JourneyRow";
import type { JourneyCopy, JourneyView } from "../journey/types";
import { RequestRow } from "./RequestRow";

const still = { finished: Promise.resolve(), cancel() {}, finish() {}, onfinish: null, playState: "finished" };
Object.assign(Element.prototype, { getAnimations: () => [], animate: () => still });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const roots: Root[] = [];

afterEach(async () => {
  for (const root of roots.splice(0)) await act(async () => root.unmount());
  document.body.replaceChildren();
});

async function show(node: ReactNode): Promise<void> {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  roots.push(root);
  await act(async () => root.render(node));
}

const journey: JourneyView = {
  key: "lt", title: "Low Tide Country", art: null, facts: "Movie", tone: "run", step: "download", line: "Downloading 42%", brief: "42%", node: null, failure: null,
  track: [{ stop: "download", state: "current", progress: 0.42, waiting: false, tip: "Downloading" }],
};
const copy: JourneyCopy = { searchAgain: "Search again", blocklist: "Blocklist", blocklisted: "Blocklisted", source: (r) => r, confirm: { title: "Blocklist", body: (r) => r, cancel: "Cancel" } };

const routed: string[] = [];

function RouterLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }): ReactNode {
  const { to, onClick, ...rest } = props;
  return (
    <a
      {...rest}
      href={to}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        routed.push(to);
      }}
    />
  );
}

const rows: [string, (link: Pick<JourneyRowProps, "href" | "link">) => ReactNode][] = [
  ["JourneyRow", (link) => <JourneyRow view={journey} copy={copy} {...link} />],
  ["RequestRow", (link) => <RequestRow view={{ key: "r", title: "Low Tide Country", art: null, facts: "Movie", requester: "Sam", asked: "Requested today", limit: "", state: { kind: "approved", journey } }} copy={{ denied: "Denied" }} {...link} />],
];

describe.each(rows)("%s", (_, row) => {
  it("opens through the link element it is given, with that element's target", async () => {
    routed.length = 0;
    await show(row({ link: <RouterLink to="/requests/r" /> }));
    const links = document.querySelectorAll("a");
    expect([...links].map((a) => [a.textContent, a.getAttribute("href")])).toEqual([["Low Tide Country", "/requests/r"]]);
    await act(async () => links[0]?.click());
    expect(routed).toEqual(["/requests/r"]);
  });

  it("links its title to href, and has no link without one", async () => {
    await show(<>{row({ href: "/requests/r" })}{row({})}</>);
    expect([...document.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["/requests/r"]);
  });
});
