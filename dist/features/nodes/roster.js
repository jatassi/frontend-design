import { renderElement } from "@ui-sdk/react/primitive";
import { useLayoutEffect, useRef } from "react";
import { ease, ms, reducedMotion } from "../../motion/timing.js";
import { MorphText } from "../../motion/MorphText.js";
import { useFlipList } from "../../motion/flip.js";
import { useMorph } from "../../motion/morph.js";
import { Chip } from "../../primitives/chip.js";
import { StatusMark } from "../../primitives/status-mark.js";
import { Tooltip } from "../../primitives/tooltip.js";
import { Tray, TrayRow } from "../../primitives/tray.js";
import { Narration } from "./narration.js";
import { usePresence } from "./presence.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/features/nodes/roster.tsx
var lamp = {
	online: "ok",
	reconnecting: "run",
	offline: "run",
	lapsed: "bad",
	restarting: "info"
};
var roleKey = (r) => r.key;
function RoleChip({ role, leaving, live, onGone }) {
	const ref = useRef(null);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el || !live.current) return;
		const w = el.offsetWidth;
		el.animate(reducedMotion() ? [{ opacity: 0 }, { opacity: 1 }] : [{
			width: "0px",
			marginInlineEnd: "-6px",
			opacity: 0
		}, {
			width: `${w}px`,
			marginInlineEnd: "0px",
			opacity: 1
		}], {
			duration: ms.state,
			easing: ease
		});
	}, [live]);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el || !leaving) return;
		const w = el.offsetWidth;
		const a = el.animate(reducedMotion() ? [{ opacity: 1 }, { opacity: 0 }] : [{
			width: `${w}px`,
			marginInlineEnd: "0px",
			opacity: 1
		}, {
			width: "0px",
			marginInlineEnd: "-6px",
			opacity: 0
		}], {
			duration: ms.state,
			easing: ease,
			fill: "forwards"
		});
		a.finished.then(() => onGone(role.key), () => {});
		return () => a.cancel();
	}, [
		leaving,
		onGone,
		role.key
	]);
	const chip = /* @__PURE__ */ jsx("span", {
		ref,
		className: "nr-chip",
		"data-state": role.state,
		"aria-hidden": leaving || void 0,
		children: /* @__PURE__ */ jsx(Chip, {
			status: role.state === "covering" ? "run" : void 0,
			dot: role.state === "covering",
			children: role.label
		})
	});
	if (!role.note || leaving) return chip;
	return /* @__PURE__ */ jsx(Tooltip, {
		content: role.note,
		children: /* @__PURE__ */ jsx("span", {
			className: "nr-chip-tip",
			tabIndex: 0,
			children: chip
		})
	});
}
function RoleChips({ roles, label }) {
	const live = useRef(false);
	const [shown, gone] = usePresence(roles, roleKey);
	useLayoutEffect(() => {
		live.current = true;
	}, []);
	const held = roles.filter((r) => r.state !== "covering");
	return /* @__PURE__ */ jsxs("div", {
		className: "nr-roles",
		children: [/* @__PURE__ */ jsx("div", {
			className: "nr-chips",
			role: "group",
			"aria-label": label,
			children: shown.map(({ item, leaving }) => /* @__PURE__ */ jsx(RoleChip, {
				role: item,
				leaving,
				live,
				onGone: gone
			}, item.key))
		}), /* @__PURE__ */ jsx("p", {
			className: "nr-roles-text",
			"aria-hidden": "true",
			children: held.map((r, i) => /* @__PURE__ */ jsxs("span", {
				"data-state": r.state,
				children: [r.label, i < held.length - 1 ? ", " : ""]
			}, r.key))
		})]
	});
}
function NodeRow({ node, copy, link, actions, detail }) {
	const main = useRef(null);
	useMorph(main, node.notice?.text ?? "");
	const head = /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs("div", {
			className: "nr-head",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "nr-lamp",
					children: /* @__PURE__ */ jsx(StatusMark, {
						status: lamp[node.standing],
						shape: "dot",
						label: node.word
					})
				}),
				/* @__PURE__ */ jsx("b", {
					className: "nr-name",
					children: node.name
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "nr-state",
					children: [
						/* @__PURE__ */ jsx(MorphText, {
							className: "nr-word",
							children: node.word
						}),
						/* @__PURE__ */ jsx("span", {
							className: "nr-sep",
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ jsx(Narration, {
							className: "nr-line",
							text: node.line
						})
					]
				})
			]
		}),
		/* @__PURE__ */ jsx(Narration, {
			className: "nr-activity",
			text: node.activity
		}),
		node.notice ? /* @__PURE__ */ jsxs("p", {
			className: "nr-notice",
			"data-morph-content": true,
			children: [/* @__PURE__ */ jsx(StatusMark, {
				status: node.notice.level === "error" ? "bad" : "warn",
				size: 14
			}), /* @__PURE__ */ jsx("span", { children: node.notice.text })]
		}) : null,
		detail?.(node)
	] });
	const end = actions?.(node);
	return /* @__PURE__ */ jsxs(TrayRow, {
		className: "nr-row",
		role: "listitem",
		"data-flip-key": node.id,
		"data-actions": end === void 0 ? void 0 : "",
		children: [
			/* @__PURE__ */ jsx("div", {
				ref: main,
				className: "nr-main",
				children: link ? renderElement("a", {
					className: "nr-link",
					children: head
				}, link(node)) : head
			}),
			/* @__PURE__ */ jsx(RoleChips, {
				roles: node.roles,
				label: copy.roles
			}),
			end === void 0 ? null : /* @__PURE__ */ jsx("div", {
				className: "nr-actions",
				children: end
			})
		]
	});
}
/**
* `link` renders each row's name, state and activity through the caller's
* link, such as a router's link to the Node. `actions` sits at the end of a
* row, such as a menu, and `detail` under its notice, such as a list of
* findings.
*/
function NodeRoster({ nodes, copy, footer, ...parts }) {
	const list = useRef(null);
	useFlipList(list);
	return /* @__PURE__ */ jsx(Tray, {
		title: copy.title,
		count: nodes.length,
		footer,
		children: /* @__PURE__ */ jsx("div", {
			ref: list,
			className: "nr-list",
			role: "list",
			"aria-label": copy.list,
			children: nodes.map((n) => /* @__PURE__ */ jsx(NodeRow, {
				node: n,
				copy,
				...parts
			}, n.id))
		})
	});
}
export { NodeRoster };
