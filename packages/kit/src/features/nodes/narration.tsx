import { useLayoutEffect, useRef, type ReactNode } from "react";
import { settleIn } from "../../motion";

const shapeOf = (text: string): string => text.replace(/\d[\d.,:]*/g, "#");

function Line({ text, className, settle }: { text: string; className?: string | undefined; settle: boolean }): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);
  const atMount = useRef(settle);
  useLayoutEffect(() => {
    if (atMount.current && ref.current) settleIn(ref.current);
  }, []);
  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}

export function Narration({ text, className }: { text: string; className?: string | undefined }): ReactNode {
  const mounted = useRef(false);
  useLayoutEffect(() => {
    mounted.current = true;
  }, []);
  return <Line key={shapeOf(text)} text={text} className={className} settle={mounted.current} />;
}
