import { createTooltipController, Tooltip as Base, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "./tooltip.css";

type TooltipSide = "top" | "right" | "bottom" | "left";

export interface TooltipProps {
  content: ReactNode;
  side?: TooltipSide;
  disabled?: boolean;
  children: ReactElement;
}

interface Tip {
  content: ReactNode;
  side: TooltipSide;
}

interface Details {
  event?: Event;
  cancel: () => void;
}

const off = ({ event }: Details): boolean => event?.target instanceof Element && event.target.closest("[data-tip-off]") !== null;

interface Label {
  key: number;
  content: ReactNode;
  enter: boolean;
  leaving: boolean;
}

const tips = createTooltipController<Tip>();
const delay = 450;
const gliding = new Set(["left", "top", "width", "height"]);
let hosted = false;

function host(): void {
  if (hosted) return;
  hosted = true;
  const el = document.createElement("div");
  el.className = "k-tip-host";
  document.body.append(el);
  createRoot(el).render(<Host />);
}

function Host(): ReactNode {
  const popup = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const sizer = useRef<HTMLSpanElement>(null);
  const count = useRef(0);
  const glides = useRef(0);
  const [labels, setLabels] = useState<readonly Label[]>([]);
  const [side, setSide] = useState<TooltipSide>("top");

  const fit = (): void => {
    const s = sizer.current;
    const b = box.current;
    if (!s || !b) return;
    const { width, height } = getComputedStyle(s);
    b.style.width = width;
    b.style.height = height;
    const current = b.lastElementChild;
    if (current instanceof HTMLElement) current.style.width = width;
  };

  useLayoutEffect(fit, [labels]);
  useLayoutEffect(() => {
    const s = sizer.current;
    if (!s) return;
    const observer = new ResizeObserver(fit);
    observer.observe(s);
    return () => observer.disconnect();
  }, []);

  const glide = (): void => {
    const el = popup.current;
    if (!el) return;
    el.dataset.glide = "";
    const token = ++glides.current;
    const settle = (): void => {
      const moving = el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSTransition && gliding.has(a.transitionProperty));
      void Promise.allSettled(moving.map((a) => a.finished)).then(() => {
        console.debug("TT settle", JSON.stringify({ t: performance.now(), token, cur: glides.current, n: moving.length }));
        if (token === glides.current) el.removeAttribute("data-glide");
      });
    };
    requestAnimationFrame(() => requestAnimationFrame(settle));
  };

  const onPayloadChange = (payload: unknown, details: Details): void => {
    const tip = payload as Tip | undefined;
    if (!tip || off(details)) {
      details.cancel();
      tips.close();
      return;
    }
    const moving = tips.isOpen();
    { const el = popup.current; const cs = el ? getComputedStyle(el) : null; console.debug("TT payload", JSON.stringify({ t: performance.now(), reason: (details as unknown as { reason?: string }).reason, isOpen: moving, hidden: el?.hidden, attrs: el ? [...el.attributes].map((a) => a.name).filter((n) => n.startsWith("data-")).join(",") : "", sl: el?.style.left, st: el?.style.top, cl: cs?.left, ct: cs?.top, op: cs?.opacity })); }
    if (moving) glide();
    const key = ++count.current;
    flushSync(() => {
      setLabels((prev) => {
        const last = prev[prev.length - 1];
        const next = { key, content: tip.content, enter: moving, leaving: false };
        return moving && last ? [{ ...last, leaving: true }, next] : [next];
      });
      setSide(tip.side);
    });
  };

  const current = labels[labels.length - 1];
  return (
    <Base
      controller={tips}
      delay={delay}
      onPayloadChange={onPayloadChange}
      onOpenChange={(open, details) => {
        { const el = popup.current; console.debug("TT open", JSON.stringify({ t: performance.now(), open, reason: (details as unknown as { reason?: string }).reason, isOpen: tips.isOpen(), attrs: el ? [...el.attributes].map((a) => a.name).filter((n) => n.startsWith("data-")).join(",") : "", sl: el?.style.left, st: el?.style.top })); }
        if (open && off(details)) details.cancel();
      }}
    >
      <TooltipContent ref={popup} className="k-tip" side={side} sideOffset={6}>
        <span ref={box} className="k-tip-box" data-role="tooltip" aria-hidden="true">
          {labels.map((l) => (
            <span
              key={l.key}
              className="k-tip-label"
              data-enter={(l.enter && !l.leaving) || undefined}
              data-leaving={l.leaving || undefined}
              onAnimationEnd={l.leaving ? () => setLabels((prev) => prev.filter((p) => p.key !== l.key)) : undefined}
            >
              {l.content}
            </span>
          ))}
        </span>
        <span ref={sizer} className="k-tip-sizer">
          {current?.content}
        </span>
      </TooltipContent>
    </Base>
  );
}

export function Tooltip({ content, side = "top", disabled = false, children }: TooltipProps): ReactNode {
  useEffect(host, []);
  const payload = useMemo<Tip>(() => ({ content, side }), [content, side]);
  return <TooltipTrigger controller={tips} payload={payload} render={children} data-tip-off={disabled || undefined} />;
}
