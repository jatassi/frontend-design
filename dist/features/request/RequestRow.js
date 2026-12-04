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
function Deny({ view, copy, onDeny }) {
	const [open, setOpen] = useState(false);
	const [reason, setReason] = useState("");
	const size = useActionSize();
	const form = copy.denyForm;
	return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, { render: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size,
			children: copy.deny
		}) }), /* @__PURE__ */ jsxs(PopoverContent, {
			className: "rq-pop",
			side: "bottom",
			align: "end",
			children: [
				/* @__PURE__ */ jsx(PopoverTitle, { children: form.title(view) }),
				/* @__PURE__ */ jsx(PopoverDescription, { children: form.note(view) }),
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
						label: form.reason,
						children: /* @__PURE__ */ jsx(Textarea, {
							value: reason,
							onChange: (e) => setReason(e.currentTarget.value),
							rows: 3,
							placeholder: form.placeholder
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "rq-form-actions",
						children: [/* @__PURE__ */ jsx(PopoverClose, { render: /* @__PURE__ */ jsx(Button, {
							size: "sm",
							children: form.cancel
						}) }), /* @__PURE__ */ jsx(Button, {
							variant: "ink",
							size: "sm",
							type: "submit",
							disabled: reason.trim() === "",
							children: form.submit
						})]
					})]
				})
			]
		})]
	});
}
function Journey({ view, copy }) {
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
			children: copy.denied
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
function Side({ view, decide }) {
	const size = useActionSize();
	const s = view.state;
	if (s.kind === "approved") return s.journey.node ? /* @__PURE__ */ jsx(Chip, { children: s.journey.node }) : /* @__PURE__ */ jsx("span", {});
	if (s.kind === "denied" || !decide) return /* @__PURE__ */ jsx("span", {});
	return /* @__PURE__ */ jsxs("span", {
		className: "rq-decide",
		children: [/* @__PURE__ */ jsx(Deny, {
			view,
			copy: decide.copy,
			onDeny: decide.onDeny
		}), /* @__PURE__ */ jsx(Button, {
			size,
			onClick: decide.onApprove,
			children: decide.copy.approve
		})]
	});
}
function RequestRow(props) {
	const { view, copy, flipKey = view.key, href, link, onOpen } = props;
	const decide = props.onApprove ? {
		copy: props.copy,
		onApprove: props.onApprove,
		onDeny: props.onDeny
	} : null;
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
						link,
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
						children: /* @__PURE__ */ jsx(Journey, {
							view,
							copy
						})
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "jr-side",
					children: /* @__PURE__ */ jsx(Swap, {
						swapKey: view.state.kind,
						className: "rq-side",
						children: /* @__PURE__ */ jsx(Side, {
							view,
							decide
						})
					})
				})
			]
		})
	});
}
export { RequestRow };
