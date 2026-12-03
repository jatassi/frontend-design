import { Autocomplete as Autocomplete$1, AutocompleteContent, AutocompleteGroup, AutocompleteGroupLabel, AutocompleteInput, AutocompleteItem, AutocompleteItemIcon, AutocompleteList } from "@ui-sdk/react/autocomplete";
import { useId, useRef, useState } from "react";
import { Artwork } from "../artwork/Artwork.js";
import { Icon } from "../icons/Icon.js";
import { useEnv } from "../stage/react.js";
import { pageBody } from "./body.js";
import "./room.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/primitives/autocomplete.tsx
var valueOf = (group, row) => `${group.key}/${row.key}`;
/** The screen's width beside the field, so suggestions placed under it fill the page below. */
var screenBeside = (field) => ({ getBoundingClientRect: () => {
	const box = field.current.getBoundingClientRect();
	return new DOMRect(0, box.top, document.documentElement.clientWidth, box.height);
} });
function Note({ id, children }) {
	return /* @__PURE__ */ jsx("div", {
		id,
		className: "k-ac-note",
		children
	});
}
function Autocomplete({ label, value, onValueChange, groups, onPick, onSubmit, fills, placeholder }) {
	const phone = useEnv().device === "phone";
	const field = useRef(null);
	const [beside] = useState(() => screenBeside(field));
	const [wanted, setWanted] = useState(false);
	const id = useId();
	const page = fills === "page" && phone;
	const noted = groups.filter((g) => g.note !== void 0).map((g) => `${id}-${g.key}`);
	const shown = groups.some((g) => g.rows.length > 0 || g.note !== void 0);
	const rows = new Map(groups.flatMap((g) => g.rows.map((row) => [valueOf(g, row), row])));
	return /* @__PURE__ */ jsxs(Autocomplete$1, {
		value,
		onValueChange: (next, details) => {
			if (details.reason !== "item-press") return onValueChange(next);
			details.cancel();
			const row = details.item && rows.get(details.item.value);
			if (row) onPick(row);
		},
		open: wanted && shown,
		onOpenChange: setWanted,
		onSubmit,
		filter: false,
		container: pageBody(),
		children: [/* @__PURE__ */ jsxs("div", {
			ref: field,
			className: "k-input-group k-ac-field",
			"data-icon": "",
			children: [/* @__PURE__ */ jsx(Icon, {
				name: "search",
				size: 14,
				className: "k-input-icon"
			}), /* @__PURE__ */ jsx(AutocompleteInput, {
				className: "k-input",
				"aria-label": label,
				"aria-describedby": noted.length > 0 ? noted.join(" ") : void 0,
				placeholder,
				autoComplete: "off",
				spellCheck: false
			})]
		}), /* @__PURE__ */ jsx(AutocompleteContent, {
			className: "k-float k-list k-ac-list",
			"data-role": "float",
			"data-fills": page ? "page" : "float",
			...page ? {
				anchor: beside,
				sideOffset: 0,
				collisionPadding: 0
			} : { sideOffset: 6 },
			children: /* @__PURE__ */ jsx(AutocompleteList, { children: groups.map((g) => {
				const note = g.note === void 0 ? null : /* @__PURE__ */ jsx(Note, {
					id: `${id}-${g.key}`,
					children: g.note
				});
				if (g.rows.length === 0) return note === null ? null : /* @__PURE__ */ jsxs("div", {
					className: "k-ac-group",
					children: [/* @__PURE__ */ jsx("div", {
						className: "k-group-label",
						"aria-hidden": "true",
						children: g.label
					}), note]
				}, g.key);
				return /* @__PURE__ */ jsxs(AutocompleteGroup, {
					className: "k-ac-group",
					children: [
						/* @__PURE__ */ jsx(AutocompleteGroupLabel, {
							className: "k-group-label",
							children: g.label
						}),
						g.rows.map((row) => /* @__PURE__ */ jsxs(AutocompleteItem, {
							value: valueOf(g, row),
							label: row.title,
							className: "k-item k-ac-item",
							children: [
								/* @__PURE__ */ jsx(AutocompleteItemIcon, {
									className: "k-ac-art",
									children: /* @__PURE__ */ jsx(Artwork, {
										id: row.art,
										title: row.title,
										kind: "poster"
									})
								}),
								/* @__PURE__ */ jsxs("span", {
									className: "k-ac-text",
									children: [/* @__PURE__ */ jsx("span", {
										className: "k-ac-title",
										children: row.title
									}), /* @__PURE__ */ jsx("span", {
										className: "k-ac-meta",
										children: row.meta
									})]
								}),
								/* @__PURE__ */ jsx("span", {
									className: "k-ac-tag",
									children: row.tag
								})
							]
						}, row.key)),
						note
					]
				}, g.key);
			}) })
		})]
	});
}
export { Autocomplete };
