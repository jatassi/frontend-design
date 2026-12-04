import { renderElement } from "@ui-sdk/react/primitive";
import { useRef } from "react";
import { Artwork } from "../../artwork/Artwork.js";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "../../primitives/alert-dialog.js";
import { Button } from "../../primitives/button.js";
import { Chip } from "../../primitives/chip.js";
import { DialogActions } from "../../primitives/dialog.js";
import { StatusMark } from "../../primitives/status-mark.js";
import { useEnv } from "../../stage/react.js";
import { StageTrack } from "./StageTrack.js";
import { Swap } from "./Swap.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/features/journey/JourneyRow.tsx
function useActionSize() {
	return useEnv().device === "phone" ? "md" : "sm";
}
function JourneyTitle({ title, href, link, onOpen }) {
	if (href === void 0 && link === void 0) return /* @__PURE__ */ jsx("span", {
		className: "jr-title",
		children: title
	});
	return renderElement("a", {
		className: "jr-title",
		href,
		onClick: onOpen,
		children: title
	}, link);
}
function Mark({ tone }) {
	if (tone === "done") return /* @__PURE__ */ jsx("span", {
		className: "jr-mark",
		children: /* @__PURE__ */ jsx(StatusMark, {
			status: "ok",
			size: 14
		})
	});
	if (tone === "failed") return /* @__PURE__ */ jsx("span", {
		className: "jr-mark",
		children: /* @__PURE__ */ jsx(StatusMark, {
			status: "bad",
			size: 14
		})
	});
	if (tone === "wait") return /* @__PURE__ */ jsx("span", {
		className: "jr-mark",
		children: /* @__PURE__ */ jsx(StatusMark, {
			status: "warn",
			shape: "dot"
		})
	});
	return null;
}
function Narration({ view }) {
	return /* @__PURE__ */ jsx(Swap, {
		swapKey: view.step,
		children: /* @__PURE__ */ jsxs("span", {
			className: "jr-line",
			"data-tone": view.tone,
			children: [
				/* @__PURE__ */ jsx(Mark, { tone: view.tone }),
				/* @__PURE__ */ jsx("span", {
					className: "jr-text jr-text-full",
					children: view.line
				}),
				/* @__PURE__ */ jsx("span", {
					className: "jr-text jr-text-brief",
					children: view.brief
				})
			]
		})
	});
}
var release = (failure) => /* @__PURE__ */ jsx("span", {
	className: "jr-release",
	children: failure.release
});
function Blocklist({ failure, copy, onBlocklist, size }) {
	return /* @__PURE__ */ jsxs(AlertDialog, { children: [/* @__PURE__ */ jsx(AlertDialogTrigger, { render: /* @__PURE__ */ jsx(Button, {
		variant: "ghost",
		size,
		children: copy.blocklist
	}) }), /* @__PURE__ */ jsxs(AlertDialogContent, { children: [
		/* @__PURE__ */ jsx(AlertDialogTitle, { children: copy.confirm.title }),
		/* @__PURE__ */ jsx(AlertDialogDescription, { children: copy.confirm.body(release(failure), failure.indexer) }),
		/* @__PURE__ */ jsxs(DialogActions, { children: [/* @__PURE__ */ jsx(AlertDialogClose, { render: /* @__PURE__ */ jsx(Button, { children: copy.confirm.cancel }) }), /* @__PURE__ */ jsx(AlertDialogClose, { render: /* @__PURE__ */ jsx(Button, {
			variant: "danger-solid",
			onClick: onBlocklist,
			children: copy.blocklist
		}) })] })
	] })] });
}
function Failure({ open, failure, copy, onSearchAgain, onBlocklist }) {
	const shown = useRef(failure);
	if (failure) shown.current = failure;
	const f = shown.current;
	const size = useActionSize();
	return /* @__PURE__ */ jsx("div", {
		className: "jr-more",
		"data-open": open || void 0,
		"aria-hidden": open ? void 0 : true,
		inert: !open,
		children: /* @__PURE__ */ jsx("div", {
			className: "jr-more-in",
			children: /* @__PURE__ */ jsx("div", {
				className: "jr-more-body",
				children: f ? /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx("p", {
						className: "jr-cause",
						children: f.cause
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "jr-window",
						children: [f.window, f.blocklisted ? /* @__PURE__ */ jsx(Chip, { children: copy.blocklisted }) : null]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "jr-from",
						children: copy.source(release(f), f.indexer)
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "jr-actions",
						children: [onSearchAgain ? /* @__PURE__ */ jsx(Button, {
							size,
							icon: "retry",
							onClick: onSearchAgain,
							children: copy.searchAgain
						}) : null, onBlocklist && !f.blocklisted ? /* @__PURE__ */ jsx(Blocklist, {
							failure: f,
							copy,
							onBlocklist,
							size
						}) : null]
					})
				] }) : null
			})
		})
	});
}
function JourneyRow({ view, copy, flipKey = view.key, href, link, onOpen, onSearchAgain, onBlocklist }) {
	const open = view.tone === "failed" && view.failure !== null;
	return /* @__PURE__ */ jsxs("div", {
		className: "jr",
		"data-flip-key": flipKey,
		"data-tone": view.tone,
		"data-open": open || void 0,
		children: [/* @__PURE__ */ jsxs("div", {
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
				/* @__PURE__ */ jsxs("div", {
					className: "jr-journey",
					children: [/* @__PURE__ */ jsx(Narration, { view }), /* @__PURE__ */ jsx(StageTrack, { segments: view.track })]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "jr-side",
					children: view.node ? /* @__PURE__ */ jsx(Chip, { children: view.node }) : null
				})
			]
		}), /* @__PURE__ */ jsx(Failure, {
			open,
			failure: view.failure,
			copy,
			onSearchAgain,
			onBlocklist
		})]
	});
}
export { JourneyRow, JourneyTitle, Narration, useActionSize };
