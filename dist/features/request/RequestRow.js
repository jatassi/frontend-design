import { useState } from "react";
import { Artwork } from "../../artwork/Artwork.js";
import { Button } from "../../primitives/button.js";
import { Chip } from "../../primitives/chip.js";
import { Field, Textarea } from "../../primitives/field.js";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "../../primitives/popover.js";
import { JourneyTitle, Narration, useActionSize } from "../journey/JourneyRow.js";
import { StageTrack } from "../journey/StageTrack.js";
import { Swap } from "../journey/Swap.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/features/request/RequestRow.tsx
function Deny({ view, onDeny }) {
	const [open, setOpen] = useState(false);
	const [reason, setReason] = useState("");
	const size = useActionSize();
	const first = view.requester.split(" ")[0] ?? view.requester;
	return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, { render: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size,
			children: "Deny"
		}) }), /* @__PURE__ */ jsxs(PopoverContent, {
			className: "rq-pop",
			side: "bottom",
			align: "end",
			children: [
				/* @__PURE__ */ jsxs(PopoverTitle, { children: ["Deny ", view.title] }),
				/* @__PURE__ */ jsxs(PopoverDescription, { children: [first, " sees the reason with the Request."] }),
				/* @__PURE__ */ jsxs("form", {
					className: "rq-form",
					onSubmit: (event) => {
						event.preventDefault();
						const text = reason.trim();
						if (!text) return;
						setOpen(false);
						onDeny(text);
					},
					children: [/* @__PURE__ */ jsx(Field, {
						label: "Reason",
						children: /* @__PURE__ */ jsx(Textarea, {
							value: reason,
							onChange: (e) => setReason(e.currentTarget.value),
							rows: 3,
							placeholder: "Already in the library in 2160p."
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "rq-form-actions",
						children: [/* @__PURE__ */ jsx(PopoverClose, { render: /* @__PURE__ */ jsx(Button, {
							size: "sm",
							children: "Cancel"
						}) }), /* @__PURE__ */ jsx(Button, {
							variant: "ink",
							size: "sm",
							type: "submit",
							disabled: reason.trim() === "",
							children: "Deny request"
						})]
					})]
				})
			]
		})]
	});
}
function Journey({ view }) {
	const s = view.state;
	if (s.kind === "approved") return /* @__PURE__ */ jsxs("span", {
		className: "rq-cell",
		"data-kind": s.kind,
		children: [/* @__PURE__ */ jsx(Narration, { view: s.journey }), /* @__PURE__ */ jsx(StageTrack, { segments: s.journey.track })]
	});
	if (s.kind === "denied") return /* @__PURE__ */ jsxs("span", {
		className: "rq-cell",
		"data-kind": s.kind,
		children: [/* @__PURE__ */ jsx("span", {
			className: "rq-line rq-strong",
			children: "Denied"
		}), /* @__PURE__ */ jsx("span", {
			className: "rq-note",
			children: s.reason
		})]
	});
	return /* @__PURE__ */ jsxs("span", {
		className: "rq-cell",
		"data-kind": s.kind,
		children: [/* @__PURE__ */ jsx("span", {
			className: "rq-line",
			children: view.asked
		}), /* @__PURE__ */ jsx("span", {
			className: "rq-note",
			children: view.limit
		})]
	});
}
function Side({ view, onApprove, onDeny }) {
	const size = useActionSize();
	const s = view.state;
	if (s.kind === "approved") return s.journey.node ? /* @__PURE__ */ jsx(Chip, { children: s.journey.node }) : /* @__PURE__ */ jsx("span", {});
	if (s.kind === "denied") return /* @__PURE__ */ jsx("span", {});
	return /* @__PURE__ */ jsxs("span", {
		className: "rq-decide",
		children: [onDeny ? /* @__PURE__ */ jsx(Deny, {
			view,
			onDeny
		}) : null, onApprove ? /* @__PURE__ */ jsx(Button, {
			size,
			onClick: onApprove,
			children: "Approve"
		}) : null]
	});
}
function RequestRow({ view, flipKey = view.key, href, onOpen, onApprove, onDeny }) {
	return /* @__PURE__ */ jsx("div", {
		className: "jr rq",
		"data-flip-key": flipKey,
		"data-state": view.state.kind,
		children: /* @__PURE__ */ jsxs("div", {
			className: "jr-top",
			children: [
				/* @__PURE__ */ jsx(Artwork, {
					className: "jr-art",
					id: view.art,
					title: view.title
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "jr-main",
					children: [/* @__PURE__ */ jsx(JourneyTitle, {
						title: view.title,
						href,
						onOpen
					}), /* @__PURE__ */ jsx("span", {
						className: "jr-facts",
						children: view.facts
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "jr-journey",
					children: /* @__PURE__ */ jsx(Swap, {
						swapKey: view.state.kind,
						children: /* @__PURE__ */ jsx(Journey, { view })
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "jr-side",
					children: /* @__PURE__ */ jsx(Swap, {
						swapKey: view.state.kind,
						className: "rq-side",
						children: /* @__PURE__ */ jsx(Side, {
							view,
							onApprove,
							onDeny
						})
					})
				})
			]
		})
	});
}
export { RequestRow };
