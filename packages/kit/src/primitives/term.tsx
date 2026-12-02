import { useState, type FocusEvent, type ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { cx } from "./cx";

export interface TermProps {
  /** What the term means, in a sentence. */
  definition: string;
  /** The term as it reads, such as its word or a chip with its word. */
  children: ReactNode;
  className?: string | undefined;
}

const keyboardFocus = (event: FocusEvent<HTMLElement>): boolean => event.currentTarget.matches(":focus-visible");

/**
 * A word that opens what it means. The word underlines with a dotted line
 * and is one button, which opens the definition in a float on hover, on
 * keyboard focus, on tap and on Enter, and carries it as its description.
 */
export function Term({ definition, children, className }: TermProps): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen} openOnHover closeDelay={160}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className={cx("k-term", className)}
            aria-description={definition}
            onFocus={(event) => (keyboardFocus(event) ? setOpen(true) : undefined)}
            onBlur={() => setOpen(false)}
          >
            {children}
          </button>
        }
      />
      <PopoverContent initialFocus="none" finalFocus="none" collisionPadding={12} className="k-term-note">
        {definition}
      </PopoverContent>
    </Popover>
  );
}
