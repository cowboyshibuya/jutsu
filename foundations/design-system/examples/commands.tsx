import { useState, type ReactNode } from "react";
import { useShellState } from "../layouts/shell-state";
import { Input } from "../primitives/input";
import { Dialog, ModalShell } from "../primitives/dialog";

type Command = { title: string; icon: ReactNode; run: () => void };

export function Commands({ items, close }: { items: Command[]; close: () => void }) {
  const { closeSidebarOverlay } = useShellState();
  const [query, search] = useState("");
  const [index, focus] = useState(0);
  const options = items.filter((o) => o.title.toLowerCase().includes(query.toLowerCase().trim()));
  function choose(i: number) {
    if (options[i]) {
      closeSidebarOverlay();
      close();
      options[i].run();
    }
  }
  return (
    <Dialog
      defaultOpen
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <ModalShell title="Commands" placement="top">
        <div className="p-3 pr-12 border-b border-line-divider">
          <Input
            autoFocus
            role="combobox"
            aria-controls="commands"
            aria-expanded="true"
            aria-activedescendant={options[index] ? "option-" + index : undefined}
            aria-label="Search commands"
            placeholder="Search commands…"
            appearance="search"
            value={query}
            onChange={(e) => {
              focus(0);
              search(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter") {
                // Focus may return to the drawer toggle before the default click runs.
                e.preventDefault();
                choose(index);
              }
              if (options.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                e.preventDefault();
                const next = (index + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
                focus(next);
                document.getElementById("option-" + next)?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
        </div>
        <div role="listbox" id="commands" aria-label="Results" className="overflow-auto p-2">
          {options.map((o, i) => (
            <div
              role="option"
              aria-selected={i === index}
              key={o.title}
              id={"option-" + i}
              className="flex items-center gap-2 px-2 py-2 rounded-field cursor-pointer aria-selected:bg-selected [&_svg]:size-4 [&_svg]:shrink-0"
              onPointerMove={() => focus(i)}
              onClick={() => choose(i)}
            >
              {o.icon}
              <span className="truncate">{o.title}</span>
            </div>
          ))}
          {!options.length && <p className="p-3">No results</p>}
        </div>
      </ModalShell>
    </Dialog>
  );
}
