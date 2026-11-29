import { useMemo, useState, type ReactNode } from "react";
import { Button, Kbd, Tray, TrayRow } from "../../../../kit";
import { CommandPalette, searchPalette, type PaletteOrigin } from "../../../../kit/features/command";
import { paletteGroups } from "../../../command/groups";
import { useHarness } from "../../../harness/store";
import { useWorld, type Work } from "../../../world";
import type { KitSection } from "../section";
import "./command.css";

const tiers: readonly { name: string; query: string; rule: string }[] = [
  { name: "Exact", query: "kit", rule: "The whole label" },
  { name: "Prefix", query: "low", rule: "The label starts with it" },
  { name: "Word", query: "orbit", rule: "A word starts with it" },
  { name: "All words", query: "long orb", rule: "Every typed word starts a word" },
  { name: "Contains", query: "eat", rule: "Anywhere in the label" },
  { name: "In order", query: "hrbr", rule: "Its letters in order, from a word start" },
  { name: "Keyword", query: "failed", rule: "A state, kind, year or synonym, ranked below labels" },
];

const keys: readonly { keys: readonly string[]; does: string }[] = [
  { keys: ["⌘K", "Ctrl K"], does: "Opens or closes it from anywhere" },
  { keys: ["/"], does: "Opens it when you're not typing" },
  { keys: ["↑", "↓"], does: "Moves the active row. It never animates" },
  { keys: ["↵"], does: "Runs the active row and closes" },
  { keys: ["esc"], does: "Closes. Focus goes back where it was" },
];

const pickWorks = (w: { works: readonly Work[] }): readonly Work[] => w.works;

function CommandSpecimen(): ReactNode {
  const works = useWorld(pickWorks);
  const { screen, colour, glass, theme } = useHarness();
  const palette = useMemo(() => paletteGroups({ works, screen, colour, glass, theme }), [works, screen, colour, glass, theme]);
  const [open, setOpen] = useState<PaletteOrigin | null>(null);
  const [ran, setRan] = useState<string | null>(null);
  const label = (id: string): string => palette.groups.flatMap((g) => g.items).find((i) => i.id === id)?.label ?? id;

  return (
    <div className="fd">
      <div className="fd-block">
        <h3>Palette</h3>
        <p>A float near the top third on desktop, a full-height sheet on a phone. In Window and Liquid it takes the lens. It grows from the search pill in 160ms and closes in 110ms.</p>
        <Tray title="Try it" count={ran ? `Ran ${label(ran)}` : "Nothing run yet"}>
          <TrayRow>
            <span className="kc-spec-main">
              <b>Open the palette</b>
              <span>Runs here only report what they would do. The top bar's pill opens the live one.</span>
            </span>
            <Button
              variant="ink"
              icon="search"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setOpen({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
            >
              Open
            </Button>
          </TrayRow>
        </Tray>
      </div>

      <div className="fd-block">
        <h3>Ranking</h3>
        <p>Groups follow their best match. Inside a group, rows rank by tier and keep their order on a tie. The first row is active, so Enter runs it.</p>
        <Tray title="Tiers" count={`${tiers.length} rules`}>
          {tiers.map((t) => {
            const top = searchPalette(palette.groups, palette.suggestions, t.query)[0]?.items[0];
            return (
              <TrayRow key={t.name}>
                <span className="kc-spec-tier">{t.name}</span>
                <span className="kc-spec-main">
                  <b>
                    <span className="kc-spec-query">{t.query}</span> finds {top?.label ?? "nothing"}
                  </b>
                  <span>{t.rule}</span>
                </span>
              </TrayRow>
            );
          })}
        </Tray>
      </div>

      <div className="fd-block">
        <h3>Keys</h3>
        <p>Focus stays in the field. Hover moves the active row instantly.</p>
        <Tray title="Keyboard">
          {keys.map((k) => (
            <TrayRow key={k.does}>
              <span className="kc-spec-keys">
                {k.keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </span>
              <span className="kc-spec-does">{k.does}</span>
            </TrayRow>
          ))}
        </Tray>
      </div>

      <CommandPalette
        open={open !== null}
        onOpenChange={(next) => {
          if (!next) setOpen(null);
        }}
        origin={open}
        groups={palette.groups}
        suggestions={palette.suggestions}
        onRun={setRan}
      />
    </div>
  );
}

export const section: KitSection = {
  id: "command",
  title: "Command palette",
  description: "The fastest way around the sample. Liquid glass on a floating surface.",
  order: 50,
  Component: CommandSpecimen,
};
