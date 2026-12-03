import type { ToastsProps } from "@jatassi/kit";
import type { DecisionCopy, JourneyCopy, NodeRosterCopy, PairingCopy, PaletteCopy, RequestCopy, SearchPlanCopy, SeasonCopy, StripCopy } from "@jatassi/kit/features";

const list = (words: readonly string[]): string =>
  words.length <= 1 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

export const journeyCopy: JourneyCopy = {
  searchAgain: "Search again",
  blocklist: "Blocklist release",
  blocklisted: "Release blocklisted",
  source: (release, indexer) => (
    <>
      {release} from {indexer}
    </>
  ),
  confirm: {
    title: "Blocklist this release?",
    body: (release, indexer) => (
      <>
        SlipStream won't download {release} from {indexer} again. The failed download stays in Pending imports.
      </>
    ),
    cancel: "Cancel",
  },
};

export const requestCopy: RequestCopy & DecisionCopy = {
  approve: "Approve",
  deny: "Deny",
  denied: "Denied",
  denyForm: {
    title: (view) => `Deny ${view.title}`,
    note: (view) => `${view.requester.split(" ")[0] ?? view.requester} sees the reason with the Request.`,
    reason: "Reason",
    placeholder: "Already in the library in 2160p.",
    cancel: "Cancel",
    submit: "Deny request",
  },
};

export const planCopy: SearchPlanCopy = {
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

export const pairingCopy: PairingCopy = {
  title: "Pair a Node",
  idle: {
    lead: (host) => `Start SlipStream on the new machine and enter a Join Code there. It pairs with ${host}, then you choose its Roles.`,
    start: "Create join code",
  },
  code: { label: "Join Code", copy: "Copy join code", copied: "Copied" },
  facts: { key: "Key", link: "Link", took: "Took" },
  choose: {
    paired: (node) => `${node} paired`,
    groups: "Roles",
    summary: (node, roles) => (roles.length === 0 ? "Pick at least one of Acquire, Store, Process, Connect or Reach." : `${node} runs ${list(roles)}.`),
    add: (node) => `Add ${node}`,
  },
};

export const rosterCopy: NodeRosterCopy = { title: "Nodes", list: "Nodes list", roles: "Roles" };

export const stripCopy: StripCopy = {
  range: (first, last) => `${first.code} to ${last.code}`,
  count: (cells, word) => `${cells} episodes · ${word}`,
};

export const seasonCopy: SeasonCopy = { monitor: (season) => `Monitor ${season.label}`, strip: stripCopy };

export const paletteCopy: PaletteCopy = {
  title: "Commands",
  search: "Search commands",
  placeholder: "Search Works, screens and settings",
  cancel: "Cancel",
  escape: "esc",
  empty: (query) => `No match for "${query}".`,
  current: "Current",
};

export const toastsCopy: ToastsProps = { label: "Notifications", dismissLabel: "Dismiss" };

export const sheetHandle = "Resize";
