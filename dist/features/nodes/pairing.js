import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../../icons/Icon.js";
import { MorphText } from "../../motion/MorphText.js";
import { useMorph } from "../../motion/morph.js";
import { Button, IconButton } from "../../primitives/button.js";
import { Chip } from "../../primitives/chip.js";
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
function Ways({ ways }) {
	return /* @__PURE__ */ jsx("ol", {
		className: "pc-ways",
		"aria-label": ways.label,
		children: ways.items.map((w) => /* @__PURE__ */ jsxs("li", {
			className: "pc-way",
			children: [/* @__PURE__ */ jsxs("p", { children: [
				/* @__PURE__ */ jsx("b", {
					className: "pc-way-title",
					children: w.title
				}),
				" ",
				w.text
			] }), w.command ? /* @__PURE__ */ jsx("code", {
				className: "pc-command",
				children: w.command
			}) : null]
		}, w.title))
	});
}
var focusable = "input, textarea, select, button, a[href], [tabindex]";
function Address({ address }) {
	const [asked, setAsked] = useState(false);
	const shown = asked || address.open === true;
	const region = useRef(null);
	useLayoutEffect(() => {
		if (asked) region.current?.querySelector(focusable)?.focus();
	}, [asked]);
	if (!shown) return /* @__PURE__ */ jsx(Button, {
		variant: "ghost",
		className: "pc-address-ask",
		onClick: () => setAsked(true),
		children: address.ask
	});
	return /* @__PURE__ */ jsx("div", {
		ref: region,
		className: "pc-address",
		children: address.content
	});
}
function OpenCodes({ open }) {
	if (open.codes.length === 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "pc-codes",
		children: [/* @__PURE__ */ jsxs("p", {
			className: "pc-codes-head",
			children: [/* @__PURE__ */ jsx("b", { children: open.title }), /* @__PURE__ */ jsx(Chip, {
				variant: "count",
				children: open.codes.length
			})]
		}), /* @__PURE__ */ jsx("ul", {
			className: "pc-code-list",
			"aria-label": open.title,
			children: open.codes.map((c) => /* @__PURE__ */ jsxs("li", {
				className: "pc-open",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "pc-open-main",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "pc-open-title",
							children: c.title
						}),
						/* @__PURE__ */ jsx("span", {
							className: "pc-open-meta",
							children: c.meta
						}),
						c.error ? /* @__PURE__ */ jsxs("span", {
							className: "pc-open-error",
							children: [/* @__PURE__ */ jsx(StatusMark, {
								status: "bad",
								size: 14
							}), /* @__PURE__ */ jsx("span", { children: c.error })]
						}) : null
					]
				}), /* @__PURE__ */ jsx(Button, {
					size: "sm",
					"aria-label": c.revoke,
					pendingLabel: open.revoke,
					onClick: () => open.onRevoke(c.id),
					children: open.revoke
				})]
			}, c.id))
		})]
	});
}
function Body({ view, copy, onStart, onChoose, address }) {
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
					pendingLabel: copy.idle.start,
					children: copy.idle.start
				})
			]
		});
		case "loading": return /* @__PURE__ */ jsx("div", {
			className: "pc-section",
			children: /* @__PURE__ */ jsx(Status, {
				mark: "run",
				children: view.line
			})
		});
		case "unshown":
		case "expired":
		case "revoked": return /* @__PURE__ */ jsxs("div", {
			className: "pc-section pc-closed",
			children: [/* @__PURE__ */ jsx("p", {
				className: "pc-lead",
				children: view.line
			}), /* @__PURE__ */ jsx(Button, {
				className: "pc-action",
				onClick: onStart,
				disabled: !onStart,
				pendingLabel: view.renew,
				children: view.renew
			})]
		});
		case "waiting":
		case "dialing": return /* @__PURE__ */ jsxs("div", {
			className: "pc-section",
			children: [
				/* @__PURE__ */ jsx(Code, {
					code: view.code,
					used: view.stage === "dialing",
					expires: view.stage === "waiting" ? view.expires : void 0,
					copy: copy.code
				}),
				view.stage === "waiting" && view.ways ? /* @__PURE__ */ jsx(Ways, { ways: view.ways }) : null,
				/* @__PURE__ */ jsx(Status, {
					mark: view.stage === "waiting" ? "wait" : "run",
					children: view.line
				}),
				view.stage === "waiting" && address ? /* @__PURE__ */ jsx(Address, { address }) : null
			]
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
					view.took === void 0 ? null : /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: copy.facts.took }), /* @__PURE__ */ jsx("dd", { children: view.took })] })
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
function PairingCard({ variant = "card", ...props }) {
	const { view, openCodes } = props;
	const body = useRef(null);
	useMorph(body, view.stage);
	const listening = view.stage === "waiting" || view.stage === "dialing";
	const paired = view.stage === "paired" || view.stage === "choosing";
	const content = /* @__PURE__ */ jsxs("div", {
		ref: body,
		className: "pc-body",
		"data-variant": variant,
		children: [/* @__PURE__ */ jsx(Body, { ...props }), openCodes && !paired ? /* @__PURE__ */ jsx(OpenCodes, { open: openCodes }) : null]
	});
	if (variant === "plain") return content;
	return /* @__PURE__ */ jsx(Light, {
		kind: paired ? "precious" : "alive",
		active: listening || paired,
		className: "pc-light",
		children: /* @__PURE__ */ jsx(StandaloneCard, {
			title: props.copy.title,
			className: "pc",
			children: content
		})
	});
}
export { PairingCard };
