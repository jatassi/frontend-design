import { Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandItemIcon, CommandList } from "@ui-sdk/react/command";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Artwork } from "../../artwork/Artwork.js";
import { Icon } from "../../icons/Icon.js";
import { pageBody } from "../../primitives/body.js";
import { Kbd } from "../../primitives/chip.js";
import { StatusMark } from "../../primitives/status-mark.js";
import { ms, reducedMotion } from "../../motion/timing.js";
import { useEnv } from "../../stage/react.js";
import { firstItem, searchPalette } from "./search.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/features/command/CommandPalette.tsx
var holds = (groups, id) => id !== null && groups.some((g) => g.items.some((i) => i.id === id));
function CommandPalette({ open, onOpenChange, ...rest }) {
	const [session, setSession] = useState({
		open,
		n: 0
	});
	if (session.open !== open) setSession({
		open,
		n: open ? session.n + 1 : session.n
	});
	return /* @__PURE__ */ jsxs(Dialog, {
		open,
		onOpenChange,
		container: pageBody(),
		children: [/* @__PURE__ */ jsx(DialogBackdrop, { className: "kc-backdrop" }), /* @__PURE__ */ jsx(Surface, {
			close: () => onOpenChange(false),
			...rest
		}, session.n)]
	});
}
function Surface({ copy, groups, suggestions, onRun, origin, query: asked, onQueryChange, close }) {
	const phone = useEnv().device === "phone";
	const ref = useRef(null);
	const input = useRef(null);
	const list = useRef(null);
	const [own, setOwn] = useState("");
	const query = asked ?? own;
	const local = onQueryChange === void 0;
	const results = useMemo(() => local ? searchPalette(groups, suggestions ?? groups, query) : groups, [
		local,
		groups,
		suggestions,
		query
	]);
	const first = firstItem(results)?.id ?? null;
	const [pin, setPin] = useState({
		query,
		id: first
	});
	if (pin.query !== query || pin.id !== first && !holds(results, pin.id)) setPin({
		query,
		id: first
	});
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (!origin || phone) {
			el.style.removeProperty("--kc-origin");
			return;
		}
		el.style.setProperty("--kc-origin", `${Math.round(origin.x - el.offsetLeft)}px ${Math.round(origin.y - el.offsetTop)}px`);
	}, [
		ref,
		origin,
		phone
	]);
	useLayoutEffect(() => {
		const el = ref.current;
		const box = list.current;
		if (!el || !box || phone) return;
		const size = () => {
			const bottom = Math.max(0, ...[...box.children].map((child) => child instanceof HTMLElement ? child.offsetTop + child.offsetHeight : 0));
			const content = bottom > 0 ? bottom + Number.parseFloat(getComputedStyle(box).paddingBottom) : 0;
			const height = `${box.offsetTop + content}px`;
			if (el.style.getPropertyValue("--kc-h") === height) return;
			const before = el.offsetHeight;
			el.style.setProperty("--kc-h", height);
			if (el.dataset.sized === void 0) {
				el.offsetHeight;
				el.dataset.sized = "";
				return;
			}
			if (reducedMotion() && el.offsetHeight !== before) box.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: ms.label,
				easing: "ease"
			});
		};
		size();
		const rendered = new MutationObserver(size);
		rendered.observe(el, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["hidden"]
		});
		return () => rendered.disconnect();
	}, [ref, phone]);
	const changeQuery = (next) => {
		setOwn(next);
		onQueryChange?.(next);
	};
	const escape = (e) => {
		if (e.key !== "Escape") return;
		e.preventDefault();
		e.stopPropagation();
		close();
	};
	return /* @__PURE__ */ jsxs(DialogContent, {
		ref,
		className: "kc",
		"data-device": phone ? "phone" : "desktop",
		initialFocus: () => input.current,
		"data-role": phone ? "sheet" : "float",
		children: [/* @__PURE__ */ jsx(DialogTitle, {
			className: "kc-sr",
			children: copy.title
		}), /* @__PURE__ */ jsxs(Command, {
			className: "kc-command",
			filter: false,
			loop: true,
			query,
			onQueryChange: changeQuery,
			value: pin.id,
			onValueChange: (id) => setPin({
				query,
				id
			}),
			onAction: (id) => {
				close();
				onRun(id);
			},
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "kc-field",
					children: [
						/* @__PURE__ */ jsx(Icon, {
							name: "search",
							size: 14
						}),
						/* @__PURE__ */ jsx(CommandInput, {
							ref: input,
							className: "kc-input",
							"aria-label": copy.search,
							placeholder: copy.placeholder,
							autoComplete: "off",
							spellCheck: false,
							onKeyDown: escape
						}),
						phone ? /* @__PURE__ */ jsx(DialogClose, {
							className: "kc-cancel",
							children: copy.cancel
						}) : /* @__PURE__ */ jsx("span", {
							className: "kc-esc",
							"aria-hidden": "true",
							children: /* @__PURE__ */ jsx(Kbd, { children: copy.escape })
						})
					]
				}),
				/* @__PURE__ */ jsx(CommandEmpty, {
					className: "kc-empty",
					children: copy.empty(query.trim())
				}),
				/* @__PURE__ */ jsx(CommandList, {
					ref: list,
					className: "kc-list",
					children: results.map((group) => /* @__PURE__ */ jsxs(CommandGroup, {
						className: "kc-group",
						children: [/* @__PURE__ */ jsx(CommandGroupLabel, {
							className: "kc-group-label",
							children: group.label
						}), group.items.map((item) => /* @__PURE__ */ jsx(Row, {
							item,
							current: copy.current
						}, item.id))]
					}, group.id))
				})
			]
		})]
	});
}
var Row = memo(function Row({ item, current }) {
	const { lead, state, keys } = item;
	return /* @__PURE__ */ jsxs(CommandItem, {
		value: item.id,
		label: item.label,
		className: "kc-item",
		"data-lead": lead?.kind,
		children: [
			lead?.kind === "poster" ? /* @__PURE__ */ jsx(CommandItemIcon, {
				className: "kc-poster",
				children: /* @__PURE__ */ jsx(Artwork, {
					id: lead.art,
					title: item.label,
					kind: "poster"
				})
			}) : lead ? /* @__PURE__ */ jsx(CommandItemIcon, {
				className: "kc-icon",
				children: /* @__PURE__ */ jsx(Icon, {
					name: lead.icon,
					size: 14
				})
			}) : null,
			/* @__PURE__ */ jsxs("span", {
				className: "kc-text",
				children: [/* @__PURE__ */ jsx("span", {
					className: "kc-label",
					children: item.label
				}), item.detail ? /* @__PURE__ */ jsx("span", {
					className: "kc-detail",
					children: item.detail
				}) : null]
			}),
			state ? /* @__PURE__ */ jsxs("span", {
				className: "kc-state",
				children: [state.status ? /* @__PURE__ */ jsx(StatusMark, {
					status: state.status,
					shape: "dot"
				}) : null, state.word]
			}) : null,
			item.current ? /* @__PURE__ */ jsx("span", {
				className: "kc-current",
				"aria-label": current,
				children: /* @__PURE__ */ jsx(Icon, {
					name: "check",
					size: 14
				})
			}) : null,
			keys && keys.length > 0 ? /* @__PURE__ */ jsx("span", {
				className: "kc-keys",
				"aria-hidden": "true",
				children: keys.map((k) => /* @__PURE__ */ jsx(Kbd, { children: k }, k))
			}) : null
		]
	});
});
export { CommandPalette };
