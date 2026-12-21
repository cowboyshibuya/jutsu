import { ChevronRight } from "lucide-react";
import { storageScope } from "../lib/scope";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { ContextMenu, ContextMenuTrigger, MenuContent } from "../primitives/menu";
import { useShellState } from "./shell-state";

/**
 * A sidebar row: 28px, 12px text, tone only. Selected steps up the frame ladder; nothing else
 * changes. Used by the app sidebar and the settings nav, so both read as one system.
 */
export const navRowClass = cn(
  "group/nav flex h-row min-w-0 shrink-0 items-center gap-2 rounded-field px-2 text-meta font-medium text-ink-secondary outline-none transition-colors duration-150",
  "hover:bg-hover hover:text-ink focus-visible:bg-hover focus-visible:inset-ring focus-visible:inset-ring-focus",
  "data-[status=active]:bg-selected data-[status=active]:text-ink data-[status=active]:hover:bg-selected-hover",
  "[&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-ink-muted data-[status=active]:[&_svg]:text-ink",
);

export function NavRow({
  icon,
  label,
  active,
  trailing,
  className,
  menu,
  onClick,
  ...link
}: Omit<ComponentProps<"a">, "children"> & {
  icon?: ReactNode;
  label: string;
  active?: boolean;
  trailing?: ReactNode;
  menu?: ReactNode;
}) {
  const { closeSidebarOverlay } = useShellState();
  const row = (
    <a
      {...link}
      data-inset-focus=""
      aria-current={active ? "page" : undefined}
      data-status={active ? "active" : undefined}
      className={cn(navRowClass, className)}
      onClick={(e) => {
        onClick?.(e);
        if (
          !e.defaultPrevented &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey &&
          link.target !== "_blank"
        )
          closeSidebarOverlay();
      }}
    >
      {icon && <span className="flex size-4 shrink-0 items-center justify-center">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </a>
  );
  if (!menu) return row;
  return (
    <ContextMenu>
      <ContextMenuTrigger render={row} />
      <MenuContent>{menu}</MenuContent>
    </ContextMenu>
  );
}

/** Supply a stable, workspace-scoped id to enable folding. The action stays available. */
type SectionProps = {
  label: ReactNode;
  action?: ReactNode;
  id?: string;
  children: ReactNode;
};

export function NavSection(props: SectionProps) {
  return <Section key={props.id} {...props} />;
}

function Section({ label, action, id, children }: SectionProps) {
  const panelId = useId();
  const key = storageScope + ".nav." + id + ".open";
  const [open, setOpen] = useState(() => {
    try {
      return !id || localStorage.getItem(key) !== "false";
    } catch {
      return true;
    }
  });
  const [moving, setMoving] = useState(false);
  function toggle() {
    setOpen(!open);
    setMoving(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      localStorage.setItem(key, String(!open));
    } catch {
      /* Session-only when storage is disabled. */
    }
  }
  return (
    <div className="flex shrink-0 flex-col gap-px">
      <div className="group/section flex h-7 items-center justify-between pr-1 text-meta text-ink-muted">
        {id ? (
          <button
            type="button"
            data-inset-focus=""
            aria-expanded={open}
            aria-controls={panelId}
            onClick={toggle}
            className="press flex h-6 min-w-0 items-center gap-1 rounded-field pl-2 pr-1.5 outline-none transition-colors duration-150 hover:bg-hover hover:text-ink-secondary focus-visible:inset-ring focus-visible:inset-ring-focus"
          >
            <span className="truncate">{label}</span>
            <ChevronRight
              aria-hidden
              className={cn(
                "size-3 shrink-0 opacity-0 motion-safe:transition-[opacity,rotate] duration-150 ease-out group-hover/section:opacity-100 group-focus-within/section:opacity-100",
                open && "rotate-90",
                !open && "opacity-100",
              )}
            />
          </button>
        ) : (
          <span className="pl-2">{label}</span>
        )}
        {action}
      </div>
      {/* Folding animates the height (grid rows 1fr → 0fr), so the sections below glide up. */}
      <div
        className={cn(
          "grid min-w-0 grid-cols-1",
          "transition-[grid-template-rows,opacity] duration-200 ease-out-quart motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        id={panelId}
        inert={!open}
        onTransitionEnd={(event) => event.target === event.currentTarget && setMoving(false)}
      >
        <div
          className={cn(
            "flex min-h-0 flex-col gap-px",
            !open && "overflow-hidden",
            moving && "motion-safe:overflow-hidden",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
