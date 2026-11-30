import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { EmptyState, Tray, useAmbient, useEnv, useFlipList, type AmbientSource, type Device, type IconName } from "@jatassi/kit";
import { JourneyRow, RequestRow, type JourneyView } from "@jatassi/kit/features";
import { journeyCopy, requestCopy } from "../map/copy";
import { homeView, type HomeView, type JobItem, type NeedsItem } from "../map/home";
import { openWork, workHref } from "../map/open";
import { dispatch, getActions, useWorld, type World } from "../world";
import { Page } from "../shell";
import "./home.css";

const select = (w: World): HomeView => homeView(w, getActions());

const rowKey = (row: HTMLElement): string | null => row.dataset.flipKey?.split(":").slice(1).join(":") ?? null;

const dwell = 90;
const returnDelay = 450;

function usePointedRow(box: RefObject<HTMLElement | null>, device: Device, rows: string): string | null {
  const [pointed, setPointed] = useState<string | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || device === "phone") return;
    let shown: string | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const later = (fn: () => void, ms: number): void => {
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(fn, ms);
    };
    const show = (key: string | null): void => {
      shown = key;
      setPointed(key);
    };
    const keyAt = (target: EventTarget | null): string | null => {
      const row = target instanceof Element ? target.closest<HTMLElement>(".jr:not(.rq)") : null;
      return row ? rowKey(row) : null;
    };
    const over = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse") return;
      const key = keyAt(e.target);
      if (key === null) return;
      if (key === shown) {
        if (timer !== null) clearTimeout(timer);
        timer = null;
      } else later(() => show(key), dwell);
    };
    const out = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse" || keyAt(e.relatedTarget) !== null) return;
      later(() => show(null), shown === null ? 0 : returnDelay);
    };
    el.addEventListener("pointerover", over);
    el.addEventListener("pointerout", out);
    return () => {
      el.removeEventListener("pointerover", over);
      el.removeEventListener("pointerout", out);
      if (timer !== null) clearTimeout(timer);
    };
  }, [box, device]);

  useEffect(() => {
    const el = box.current;
    if (!el || device !== "phone") return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).at(-1)?.target;
        const key = hit instanceof HTMLElement ? rowKey(hit) : null;
        if (key !== null) setPointed(key);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const row of el.querySelectorAll(".jr:not(.rq)")) io.observe(row);
    return () => io.disconnect();
  }, [box, device, rows]);

  return pointed;
}

function tintOf(home: HomeView, pointed: string | null, device: Device): AmbientSource {
  const views: JourneyView[] = [
    ...home.needs.flatMap((n) => (n.kind === "journey" ? [n.view] : [])),
    ...home.jobs.map((j) => j.view),
    ...home.recent.map((r) => r.view),
  ];
  const hovered = pointed === null ? undefined : views.find((v) => v.key === pointed);
  const failed = hovered?.tone === "failed";
  if (hovered?.art && !(failed && device === "phone")) return { kind: "artwork", id: hovered.art, failed };
  return home.tint ? { kind: "artwork", id: home.tint, failed: false } : { kind: "neutral" };
}

function FlipList({ empty, children }: { empty: { icon: IconName; title: string; body: string } | null; children: ReactNode }): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  useFlipList(ref);
  return (
    <>
      <div ref={ref} className="hm-list">
        {children}
      </div>
      {empty ? (
        <EmptyState icon={empty.icon} title={empty.title}>
          {empty.body}
        </EmptyState>
      ) : null}
    </>
  );
}

const open = (item: { work: JobItem["work"] }) => () => openWork(item.work);

function Job({ tray, item }: { tray: string; item: JobItem }): ReactNode {
  return (
    <JourneyRow
      view={item.view}
      copy={journeyCopy}
      flipKey={`${tray}:${item.view.key}`}
      href={workHref()}
      onOpen={open(item)}
      onSearchAgain={() => dispatch({ type: "searchAgain", grab: item.grab })}
      onBlocklist={() => dispatch({ type: "blocklist", grab: item.grab })}
    />
  );
}

function Need({ item }: { item: NeedsItem }): ReactNode {
  if (item.kind === "journey") return <Job tray="needs" item={item} />;
  return (
    <RequestRow
      view={item.view}
      copy={requestCopy}
      flipKey={`needs:${item.view.key}`}
      href={workHref()}
      onOpen={open(item)}
      onApprove={() => dispatch({ type: "approve", request: item.request })}
      onDeny={(reason) => dispatch({ type: "deny", request: item.request, reason })}
    />
  );
}

export function Home(): ReactNode {
  const home = useWorld(select);
  const { device } = useEnv();
  const box = useRef<HTMLDivElement>(null);
  const rows = [...home.needs, ...home.jobs, ...home.recent].map((i) => i.view.key).join(" ");
  const pointed = usePointedRow(box, device, rows);
  useAmbient(tintOf(home, pointed, device));

  return (
    <Page title="Home" status={home.status}>
      <div ref={box} className="hm">
        <Tray title="Needs you" count={home.needs.length}>
          <FlipList empty={home.needs.length === 0 ? { icon: "check", title: "Nothing needs you", body: "Failed Grabs and Requests waiting for a decision show up here." } : null}>
            {home.needs.map((item) => (
              <Need key={`needs:${item.view.key}`} item={item} />
            ))}
          </FlipList>
        </Tray>
        <Tray title="Jobs" count={home.jobs.length}>
          <FlipList empty={home.jobs.length === 0 ? { icon: "activity", title: "Nothing moving", body: "Grabs, Transfers, Imports and Conversions show up here while they run." } : null}>
            {home.jobs.map((item) => (
              <Job key={`jobs:${item.view.key}`} tray="jobs" item={item} />
            ))}
          </FlipList>
        </Tray>
        <Tray title="Recent" actions={<span className="hm-today">{home.today}</span>}>
          <FlipList empty={home.recent.length === 0 ? { icon: "clock", title: "Nothing imported yet", body: "Finished Grabs land here with what they imported." } : null}>
            {home.recent.map((item) => (
              <Job key={`recent:${item.view.key}`} tray="recent" item={item} />
            ))}
          </FlipList>
        </Tray>
      </div>
    </Page>
  );
}
