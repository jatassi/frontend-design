import { useRef, useState } from "react";
import { Icon } from "../../icons/Icon.js";
import { MorphText } from "../../motion/MorphText.js";
import { useFlipList } from "../../motion/flip.js";
import { Button, IconButton } from "../../primitives/button.js";
import { Spinner } from "../../primitives/spinner.js";
import { Checkbox } from "../../primitives/checkbox.js";
import { Chip } from "../../primitives/chip.js";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../../primitives/collapsible.js";
import { Sheet, SheetClose, SheetContent } from "../../primitives/sheet.js";
import { StatusMark } from "../../primitives/status-mark.js";
import { Light } from "../../light/react.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/features/search-plan/SearchPlan.tsx
var indexerMark = {
	searching: "run",
	found: "ok",
	none: "wait",
	limit: "warn"
};
function Title({ text }) {
	const cut = Math.max(0, text.length - 14);
	return /* @__PURE__ */ jsxs("span", {
		className: "sp-title",
		title: text,
		children: [/* @__PURE__ */ jsx("span", {
			className: "sp-title-a",
			children: text.slice(0, cut)
		}), /* @__PURE__ */ jsx("span", {
			className: "sp-title-b",
			children: text.slice(cut)
		})]
	});
}
function Release({ r, copy, picked, onPick, locked }) {
	const pick = onPick !== void 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "sp-row",
		"data-flip-key": r.id,
		"data-rx": "row",
		children: [pick ? /* @__PURE__ */ jsx(Checkbox, {
			checked: picked === true,
			onCheckedChange: (on) => onPick(on === true),
			disabled: locked,
			"aria-label": copy.pick(r)
		}) : null, /* @__PURE__ */ jsxs("div", {
			className: "sp-row-main",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "sp-row-top",
					children: [/* @__PURE__ */ jsx(Title, { text: r.title }), /* @__PURE__ */ jsx(Chip, { children: r.quality })]
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "sp-row-facts",
					children: [
						r.fills ? /* @__PURE__ */ jsx("span", {
							className: "sp-fills",
							children: r.fills
						}) : null,
						/* @__PURE__ */ jsx("span", { children: r.facts }),
						r.freeleech ? /* @__PURE__ */ jsx("span", {
							className: "sp-free",
							children: copy.freeleech
						}) : null
					]
				}),
				r.why ? /* @__PURE__ */ jsx("p", {
					className: "sp-row-why",
					children: r.why
				}) : null,
				r.verdict ? /* @__PURE__ */ jsx("p", {
					className: "sp-row-verdict",
					"data-refused": r.refused || void 0,
					children: r.verdict
				}) : null
			]
		})]
	});
}
function Body({ plan, copy, onGrab }) {
	const [ticks, setTicks] = useState(/* @__PURE__ */ new Map());
	const picks = useRef(null);
	const others = useRef(null);
	useFlipList(picks);
	useFlipList(others);
	const locked = plan.status === "grabbing" || plan.status === "grabbed";
	const chosen = plan.picks.filter((r) => ticks.get(r.id) ?? true);
	const label = locked ? plan.button : copy.grab(chosen.length);
	const lead = plan.status === "grabbing" ? /* @__PURE__ */ jsx(Spinner, {}) : plan.status === "grabbed" ? /* @__PURE__ */ jsx(Icon, {
		name: "check",
		size: 14
	}) : void 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "sp-body",
		"data-status": plan.status,
		children: [
			/* @__PURE__ */ jsx("ul", {
				className: "sp-indexers",
				"aria-label": copy.indexers,
				children: plan.indexers.map((i) => /* @__PURE__ */ jsxs("li", {
					className: "sp-indexer",
					"data-state": i.state,
					children: [
						/* @__PURE__ */ jsx(StatusMark, {
							status: indexerMark[i.state],
							size: 16
						}),
						/* @__PURE__ */ jsx("b", { children: i.name }),
						/* @__PURE__ */ jsx(MorphText, {
							className: "sp-indexer-line",
							children: i.line
						})
					]
				}, i.name))
			}),
			/* @__PURE__ */ jsxs("section", {
				className: "sp-plan",
				"aria-label": copy.plan,
				children: [/* @__PURE__ */ jsx("h3", {
					className: "sp-plan-line",
					children: /* @__PURE__ */ jsx(MorphText, { children: plan.plan })
				}), /* @__PURE__ */ jsx("div", {
					ref: picks,
					className: "sp-list",
					"data-rx": "card",
					children: plan.picks.map((r) => /* @__PURE__ */ jsx(Release, {
						r,
						copy,
						picked: ticks.get(r.id) ?? true,
						locked,
						onPick: (on) => setTicks((m) => new Map(m).set(r.id, on))
					}, r.id))
				})]
			}),
			plan.others.length > 0 ? /* @__PURE__ */ jsxs(Collapsible, {
				className: "sp-fold",
				children: [/* @__PURE__ */ jsx(CollapsibleTrigger, {
					className: "sp-fold-toggle",
					children: plan.fold
				}), /* @__PURE__ */ jsx(CollapsiblePanel, { children: /* @__PURE__ */ jsx("div", {
					ref: others,
					className: "sp-list sp-others",
					"data-rx": "card",
					children: plan.others.map((r) => /* @__PURE__ */ jsx(Release, {
						r,
						copy,
						locked
					}, r.id))
				}) })]
			}) : null,
			/* @__PURE__ */ jsxs("footer", {
				className: "sp-foot",
				children: [/* @__PURE__ */ jsx("span", {
					className: "sp-foot-note",
					children: plan.status === "grabbed" ? copy.grabbed : chosen.length === 0 ? copy.none : copy.picked(chosen.length, plan.picks.length)
				}), /* @__PURE__ */ jsx(Button, {
					variant: "ink",
					lead,
					morphKey: label,
					disabled: !locked && chosen.length === 0,
					"aria-disabled": locked || void 0,
					onClick: () => {
						if (!locked && chosen.length > 0) onGrab(chosen.map((r) => r.id));
					},
					children: label
				})]
			})
		]
	});
}
function useNewest(plan) {
	const seen = useRef({
		plan: null,
		ids: []
	});
	if (seen.current.plan !== (plan?.id ?? null)) seen.current = {
		plan: plan?.id ?? null,
		ids: []
	};
	const picks = plan?.picks.map((r) => r.id) ?? [];
	const ids = [...picks, ...plan?.others.map((r) => r.id) ?? []];
	for (const id of ids) if (!seen.current.ids.includes(id)) seen.current.ids.push(id);
	const newest = seen.current.ids.findLast((id) => ids.includes(id));
	if (!newest) return ".sp-plan-line";
	return picks.includes(newest) ? `.sp-row[data-flip-key=${JSON.stringify(newest)}]` : ".sp-fold-toggle";
}
function SearchPlan({ copy, open, onOpenChange, plan, onGrab }) {
	const searching = open && plan?.status === "streaming";
	const follow = useNewest(plan);
	return /* @__PURE__ */ jsx(Sheet, {
		open,
		onOpenChange,
		snapPoints: [1],
		defaultSnapPoint: 1,
		children: /* @__PURE__ */ jsxs(SheetContent, {
			className: "sp-sheet",
			title: plan?.title ?? copy.title,
			handleLabel: copy.handle,
			description: plan ? /* @__PURE__ */ jsx(MorphText, { children: plan.narration }) : void 0,
			actions: /* @__PURE__ */ jsx(SheetClose, { render: /* @__PURE__ */ jsx(IconButton, {
				icon: "close",
				label: copy.close,
				size: "sm"
			}) }),
			children: [/* @__PURE__ */ jsx(Light, {
				kind: "alive",
				active: searching,
				follow,
				className: "sp-light"
			}), plan ? /* @__PURE__ */ jsx(Body, {
				plan,
				copy,
				onGrab
			}, plan.id) : null]
		})
	});
}
export { SearchPlan };
