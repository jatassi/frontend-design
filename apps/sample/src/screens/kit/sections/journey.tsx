import { useEffect, useState, type ReactNode } from "react";
import { Button, Tray } from "@jatassi/kit";
import { JourneyRow, RequestRow, StageTrack, type JourneyView, type RequestView } from "@jatassi/kit/features";
import { homeView, journeyOf } from "../../../map/home";
import { seconds, worldAt, type Action, type GrabId } from "../../../world";
import { ids } from "../../../world/story";
import { journeyCopy, requestCopy } from "../../../map/copy";
import type { KitSection } from "../section";
import "./journey.css";

const approve: Action = { type: "approve", request: ids.harbourWeather, at: seconds(5) };
const requestGrab = `grab-${ids.harbourWeather}` as GrabId;

function moment(t: number, grab: GrabId, actions: readonly Action[] = []): JourneyView {
  const world = worldAt(t, actions);
  const g = world.grabs.find((x) => x.id === grab);
  if (!g) throw new Error(`${grab} has not started at ${t}.`);
  return journeyOf(g, world.works.find((w) => w.id === g.work));
}

const states: readonly { name: string; view: JourneyView }[] = [
  { name: "Searching", view: moment(6.5, requestGrab, [approve]) },
  { name: "Downloading", view: moment(0, ids.lowTide) },
  { name: "Transfer", view: moment(30, ids.lowTide) },
  { name: "Import", view: moment(41, ids.lowTide) },
  { name: "Conversion", view: moment(0, ids.glasswater) },
  { name: "Paused", view: moment(33, ids.glasswater) },
  { name: "Waiting", view: moment(62, ids.saltAndSignal) },
  { name: "Imported", view: moment(47, ids.lowTide) },
  { name: "Failed", view: moment(0, ids.northOfEmber) },
];

function Tracks(): ReactNode {
  return (
    <Tray title="Stage track" count="6 stops, one per stage">
      <div className="jy-tracks">
        {states.map((s) => (
          <div key={s.name} className="jy-track">
            <span className="jy-label">{s.name}</span>
            <StageTrack segments={s.view.track} />
            <span className="jy-line">{s.view.line}</span>
          </div>
        ))}
      </div>
    </Tray>
  );
}

function Rows(): ReactNode {
  return (
    <Tray title="Journey row" count={`${states.length} states`}>
      {states.map((s) => (
        <JourneyRow key={s.name} view={{ ...s.view, key: s.name }} copy={journeyCopy} href="#kit-journey" />
      ))}
    </Tray>
  );
}

const playFrom = 22;
const playTo = 49;
const speed = 4;

function Played(): ReactNode {
  const [t, setT] = useState(playFrom);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const id = setInterval(() => {
      const next = playFrom + ((performance.now() - start) / 1000) * speed;
      if (next >= playTo) {
        setT(playTo);
        setRunning(false);
      } else setT(next);
    }, 100);
    return () => clearInterval(id);
  }, [running]);
  return (
    <Tray
      title="Handoffs"
      count={`${speed}× story time`}
      actions={
        <Button size="sm" icon={running ? "pause" : "play"} onClick={() => setRunning((r) => !r)} morphKey={running ? "pause" : "play"}>
          {running ? "Pause" : t >= playTo ? "Replay" : "Play"}
        </Button>
      }
    >
      <JourneyRow copy={journeyCopy} view={moment(t >= playTo && !running ? playTo : t, ids.lowTide)} href="#kit-journey" />
    </Tray>
  );
}

const importing = moment(-1085, ids.northOfEmber);
const failed = moment(0, ids.northOfEmber);
const retrying = moment(5.5, ids.northOfEmber, [{ type: "searchAgain", grab: ids.northOfEmber, at: seconds(5) }]);

function Failure(): ReactNode {
  const [state, setState] = useState<"importing" | "failed" | "retrying">("importing");
  const view = state === "failed" ? failed : state === "retrying" ? retrying : importing;
  return (
    <Tray
      title="Failure grows in place"
      count="Same row, never a new card"
      actions={
        <Button size="sm" onClick={() => setState(state === "importing" ? "failed" : "importing")}>
          {state === "importing" ? "Fail at Import" : "Reset"}
        </Button>
      }
    >
      <JourneyRow copy={journeyCopy} view={view} href="#kit-journey" onSearchAgain={() => setState("retrying")} onBlocklist={() => setState("failed")} />
    </Tray>
  );
}

function harbourAt(t: number, actions: readonly Action[]): RequestView {
  const item = homeView(worldAt(t, actions), actions).needs.find((n) => n.view.key === ids.harbourWeather);
  if (item?.kind !== "request") throw new Error(`Harbour Weather is not in Needs you at ${t}.`);
  return item.view;
}

const pendingView = harbourAt(4, []);
const approvedView = harbourAt(5.5, [approve]);

function Requests(): ReactNode {
  const [state, setState] = useState<RequestView["state"]>({ kind: "pending" });
  const view: RequestView = { ...pendingView, state };
  return (
    <Tray
      title="Request row"
      count="Decide inline"
      actions={
        state.kind !== "pending" ? (
          <Button size="sm" onClick={() => setState({ kind: "pending" })}>
            Reset
          </Button>
        ) : null
      }
    >
      <RequestRow
        copy={requestCopy}
        view={view}
        href="#kit-journey"
        onApprove={() => setState(approvedView.state)}
        onDeny={(reason) => setState({ kind: "denied", reason })}
      />
      <RequestRow copy={requestCopy} view={{ ...approvedView, key: "approved" }} href="#kit-journey" />
      <RequestRow copy={requestCopy} view={{ ...pendingView, key: "denied", state: { kind: "denied", reason: "Already in the library in 2160p." } }} href="#kit-journey" />
      <RequestRow
        copy={{ denied: requestCopy.denied }}
        view={{ ...pendingView, key: "member", asked: "Requested 2 h ago", limit: "Waits for an Admin to approve it" }}
        href="#kit-journey"
      />
    </Tray>
  );
}

function Journey(): ReactNode {
  return (
    <div className="jy">
      <Tracks />
      <Rows />
      <div className="jy-pair">
        <Played />
        <Failure />
      </div>
      <Requests />
    </div>
  );
}

export const section: KitSection = {
  id: "journey",
  title: "Journey",
  description: "A Grab's whole life in one row: it narrates, fails in place and hands off to Recent.",
  order: 50,
  Component: Journey,
};
