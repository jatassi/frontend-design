import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../../icons/Icon.js";
import { MorphText } from "../../motion/MorphText.js";
import { useMorph } from "../../motion/morph.js";
import { Button, IconButton } from "../../primitives/button.js";
import { StandaloneCard } from "../../primitives/blocks.js";
import { StatusMark } from "../../primitives/status-mark.js";
import { Light } from "../../light/react.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/features/nodes/pairing.tsx
var chosenRoles = (groups, chosen) => groups.filter((g) => chosen.includes(g.group)).flatMap((g) => g.roles);
function CopyCode({ code, copy }) {
	const [copied, setCopied] = useState(false);
	useEffect(() => {
		if (!copied) return;
		const id = setTimeout(() => setCopied(false), 1200);
		return () => clearTimeout(id);
	}, [copied]);
	const write = () => {
		navigator.clipboard?.writeText(code).catch(() => {});
		setCopied(true);
	};
	return /* @__PURE__ */ jsx("span", {
		className: "pc-copy",
		"data-copied": copied || void 0,
		children: /* @__PURE__ */ jsx(IconButton, {
			icon: copied ? "check" : "copy",
			label: copied ? copy.copied : copy.copy,
			onClick: write
		}, copied ? "done" : "copy")
	});
}
function Code({ code, used, expires, copy }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "pc-code-block",
		"data-used": used || void 0,
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "pc-label",
				children: copy.label
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "pc-code-row",
				children: [/* @__PURE__ */ jsx("code", {
					className: "pc-code",
					"data-rx": "text",
					children: code
				}), used ? null : /* @__PURE__ */ jsx(CopyCode, {
					code,
					copy
				})]
			}),
			expires ? /* @__PURE__ */ jsx("span", {
				className: "pc-expires",
				children: expires
			}) : null
		]
	});
}
function Status({ mark, children }) {
	return /* @__PURE__ */ jsxs("p", {
		className: "pc-status",
		"data-rx": "text",
		children: [/* @__PURE__ */ jsx("span", {
			className: "pc-status-mark",
			children: /* @__PURE__ */ jsx(StatusMark, {
				status: mark,
				size: 16
			})
		}, mark), /* @__PURE__ */ jsx(MorphText, {
			className: "pc-status-text",
			children
		})]
	});
}
function Picker({ view, copy, onChoose }) {
	const [chosen, setChosen] = useState([]);
	return /* @__PURE__ */ jsxs("div", {
		className: "pc-section",
		children: [
			/* @__PURE__ */ jsx("b", {
				className: "pc-ask",
				children: view.line
			}),
			/* @__PURE__ */ jsx(ToggleGroup, {
				multiple: true,
				"aria-label": copy.groups,
				className: "pc-groups",
				value: [...chosen],
				onValueChange: setChosen,
				children: view.groups.map((g) => /* @__PURE__ */ jsx(Toggle, {
					value: g.group,
					className: "pc-group",
					children: g.group
				}, g.group))
			}),
			/* @__PURE__ */ jsx("p", {
				className: "pc-summary",
				"aria-live": "polite",
				children: /* @__PURE__ */ jsx(MorphText, { children: copy.summary(view.node, chosenRoles(view.groups, chosen)) })
			}),
			/* @__PURE__ */ jsx(Button, {
				className: "pc-action",
				disabled: chosen.length === 0,
				onClick: () => onChoose(chosen),
				children: copy.add(view.node)
			})
		]
	});
}
function Body({ view, copy, onStart, onChoose }) {
	switch (view.stage) {
		case "idle": return /* @__PURE__ */ jsxs("div", {
			className: "pc-section pc-idle",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "pc-tile",
					"aria-hidden": "true",
					children: /* @__PURE__ */ jsx(Icon, { name: "nodes" })
				}),
				/* @__PURE__ */ jsx("p", {
					className: "pc-lead",
					children: copy.idle.lead(view.host)
				}),
				/* @__PURE__ */ jsx(Button, {
					className: "pc-action",
					icon: "plus",
					onClick: onStart,
					disabled: !onStart,
					children: copy.idle.start
				})
			]
		});
		case "waiting":
		case "dialing": return /* @__PURE__ */ jsxs("div", {
			className: "pc-section",
			children: [/* @__PURE__ */ jsx(Code, {
				code: view.code,
				used: view.stage === "dialing",
				expires: view.stage === "waiting" ? view.expires : void 0,
				copy: copy.code
			}), /* @__PURE__ */ jsx(Status, {
				mark: view.stage === "waiting" ? "wait" : "run",
				children: view.line
			})]
		});
		case "paired": return /* @__PURE__ */ jsxs("div", {
			className: "pc-section pc-paired",
			children: [/* @__PURE__ */ jsx(Status, {
				mark: "ok",
				children: view.line
			}), /* @__PURE__ */ jsxs("dl", {
				className: "pc-facts",
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: copy.facts.key }), /* @__PURE__ */ jsx("dd", {
						className: "pc-mono",
						children: view.key
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: copy.facts.link }), /* @__PURE__ */ jsx("dd", { children: view.link })] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: copy.facts.took }), /* @__PURE__ */ jsx("dd", { children: view.took })] })
				]
			})]
		});
		case "choosing": return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("p", {
			className: "pc-done",
			children: [/* @__PURE__ */ jsx(StatusMark, {
				status: "ok",
				size: 16
			}), /* @__PURE__ */ jsx("span", { children: copy.choose.paired(view.node) })]
		}), /* @__PURE__ */ jsx(Picker, {
			view,
			copy: copy.choose,
			onChoose: (g) => onChoose?.(g)
		}, view.node)] });
	}
}
function PairingCard({ view, copy, onStart, onChoose }) {
	const body = useRef(null);
	useMorph(body, view.stage);
	const listening = view.stage === "waiting" || view.stage === "dialing";
	const paired = view.stage === "paired" || view.stage === "choosing";
	return /* @__PURE__ */ jsx(Light, {
		kind: paired ? "precious" : "alive",
		active: listening || paired,
		className: "pc-light",
		children: /* @__PURE__ */ jsx(StandaloneCard, {
			title: copy.title,
			className: "pc",
			children: /* @__PURE__ */ jsx("div", {
				ref: body,
				className: "pc-body",
				children: /* @__PURE__ */ jsx(Body, {
					view,
					copy,
					onStart,
					onChoose
				})
			})
		})
	});
}
export { PairingCard };
