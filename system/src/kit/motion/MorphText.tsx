import { useRef, useState, type ReactNode } from "react";
import { useMorph } from "./morph";
import "./motion.css";

export interface MorphTextProps {
  children: string;
  className?: string;
}

export function MorphText({ children: text, className }: MorphTextProps): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  const [old, setOld] = useState<{ text: string; n: number } | null>(null);
  if (text !== shown) {
    setOld({ text: shown, n: (old?.n ?? 0) + 1 });
    setShown(text);
  }
  useMorph(ref, shown);
  return (
    <span ref={ref} className={className ? `k-morph-text ${className}` : "k-morph-text"}>
      <span data-morph-content>{shown}</span>
      {old ? (
        <span key={old.n} className="k-morph-text-old" aria-hidden="true" onAnimationEnd={() => setOld(null)}>
          {old.text}
        </span>
      ) : null}
    </span>
  );
}
