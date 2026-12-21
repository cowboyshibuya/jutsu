import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Check, ChevronRight, Search } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "../lib/utils";
import { Input } from "./input";
import { Kbd } from "./kbd";
import { menuItem, menuLabel, menuSeparator, overlaySurface, type OverlayPlacement } from "./overlay";

/** Dropdown and context menus share every part below; only the root and trigger differ. */
export const Menu = BaseMenu.Root;
export const MenuTrigger = BaseMenu.Trigger;
export const MenuGroup = BaseMenu.Group;
export const MenuSub = BaseMenu.SubmenuRoot;
export const MenuRadioGroup = BaseMenu.RadioGroup;
export const ContextMenu = BaseContextMenu.Root;
export const ContextMenuTrigger = BaseContextMenu.Trigger;


/** Physical number keys too, so AZERTY layouts work. */
function digitOf(event: globalThis.KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return null;
  const physical = /^(?:Digit|Numpad)([1-9])$/.exec(event.code);
  return /^[1-9]$/.test(event.key) ? Number(event.key) : physical ? Number(physical[1]) : null;
}

/** Open numbered menus, innermost last: the digit goes to the innermost one wherever focus is. */
const numberedMenus: HTMLElement[] = [];

function useNumberedMenu(enabled: boolean) {
  // A callback ref: the popup mounts after its first render, inside the portal.
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!enabled || !popup) return;
    numberedMenus.push(popup);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (numberedMenus.at(-1) !== popup || !(event.target as HTMLElement | null)?.closest?.("[role=menu]")) return;
      const digit = digitOf(event);
      if (!digit) return;
      const item = popup.querySelectorAll<HTMLElement>('[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]')[digit - 1];
      if (!item) return;
      event.preventDefault();
      event.stopPropagation();
      item.click();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      numberedMenus.splice(numberedMenus.indexOf(popup), 1);
    };
  }, [enabled, popup]);
  return setPopup;
}

/** A search line at the top of a menu; the menu filters its own items from `value`. */
export type MenuSearchProps = { label: string; value: string; onChange: (value: string) => void };

const itemSelector = '[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]';

export function MenuContent({
  className,
  align = "start",
  side,
  sideOffset = 4,
  numbered = false,
  search,
  children,
  ...props
}: ComponentProps<typeof BaseMenu.Popup> & OverlayPlacement & {
  /** 1–9 choose an item; pair with `index` hints on the items. */
  numbered?: boolean;
  /**
   * A search line, as in `Picker`: the menu opens focused on its items, and the search takes
   * focus when the pointer comes onto the menu or a letter is typed anywhere in it.
   */
  search?: MenuSearchProps;
}) {
  const numberedRef = useNumberedMenu(numbered && !search?.value);
  const field = useRef<HTMLInputElement>(null);
  const focusSearch = () => {
    if (field.current && document.activeElement !== field.current) field.current.focus({ preventScroll: true });
  };
  // Letters typed on an item go into the search instead of Base UI's typeahead.
  const onKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!search || event.target === field.current || event.metaKey || event.ctrlKey || event.altKey) return;
    if ((event.key.length === 1 && event.key !== " " && !/^[1-9]$/.test(event.key)) || (event.key === "Backspace" && search.value)) {
      // Stopped here, the menu's own typeahead never moves focus back to an item; the key's
      // default action still types into the search, which now has focus.
      event.stopPropagation();
      focusSearch();
    }
  };
  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const popup = event.currentTarget.closest<HTMLElement>("[role=menu]");
    const items = [...(popup?.querySelectorAll<HTMLElement>(itemSelector) ?? [])].filter((item) => !item.hasAttribute("data-disabled"));
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      (event.key === "ArrowDown" ? items[0] : items.at(-1))?.focus();
    } else if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      items[0]?.click();
    } else if (event.key === "Escape" && search?.value) {
      event.preventDefault();
      event.stopPropagation();
      search.onChange("");
    } else if (event.key !== "Escape" && event.key !== "Tab") {
      // Keep typing (space included) out of the menu's own keys.
      event.stopPropagation();
    }
  };
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner alignOffset={0} align={align} side={side} sideOffset={sideOffset} collisionPadding={8} className="z-50">
        <BaseMenu.Popup
          ref={numberedRef}
          className={cn(overlaySurface, "max-h-(--available-height) w-max min-w-40 max-w-(--available-width) overflow-y-auto overscroll-contain", className)}
          onKeyDownCapture={search ? onKeyDownCapture : undefined}
          onPointerEnter={search ? focusSearch : undefined}
          {...props}
        >
          {search ? (
            <>
              <Input
                ref={field}
                appearance="search"
                leading={<Search />}
                aria-label={`Find ${search.label}`}
                placeholder={`Find ${search.label}…`}
                value={search.value}
                onChange={(event) => search.onChange(event.target.value)}
                onKeyDown={onSearchKey}
                className="[&_svg]:size-3.5"
              />
              <div role="separator" className={menuSeparator} />
            </>
          ) : null}
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export function MenuItem({
  className,
  icon,
  shortcut,
  destructive,
  children,
  ...props
}: ComponentProps<typeof BaseMenu.Item> & { icon?: ReactNode; shortcut?: string; destructive?: boolean; children: ReactNode }) {
  return (
    <BaseMenu.Item className={cn(menuItem, destructive && "text-danger-ink data-[highlighted]:bg-danger-soft data-[highlighted]:text-danger-ink", className)} {...props}>
      <ItemIcon icon={icon} tone={destructive ? "danger" : undefined} />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut ? <Kbd className="ml-auto">{shortcut}</Kbd> : null}
    </BaseMenu.Item>
  );
}

/**
 * An item's icon, a step quieter than its label so the words lead. Icons that carry their own
 * colour (status, priority, a label's dot) keep it; a destructive item's icon takes its red.
 */
function ItemIcon({ icon, tone }: { icon?: ReactNode; tone?: "danger" }) {
  return icon ? <span className={cn("grid shrink-0 place-items-center", tone === "danger" ? "text-danger-ink" : "text-ink-muted")}>{icon}</span> : null;
}

/** The number that picks an item in a `numbered` menu, shown at the row's end. */
function IndexHint({ index }: { index?: number }) {
  return index !== undefined && index < 9 ? <span className="w-3 text-right text-meta tabular-nums text-ink-disabled">{index + 1}</span> : null;
}

export function MenuCheckboxItem({ className, children, icon, index, ...props }: ComponentProps<typeof BaseMenu.CheckboxItem> & { icon?: ReactNode; index?: number }) {
  return (
    <BaseMenu.CheckboxItem className={cn(menuItem, className)} {...props}>
      <ItemIcon icon={icon} />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <BaseMenu.CheckboxItemIndicator className="ml-auto text-ink">
        <Check />
      </BaseMenu.CheckboxItemIndicator>
      <IndexHint index={index} />
    </BaseMenu.CheckboxItem>
  );
}

/** One choice among several: picking it closes the menu (unlike checkbox items, which stay open). */
export function MenuRadioItem({ className, children, icon, index, closeOnClick = true, ...props }: ComponentProps<typeof BaseMenu.RadioItem> & { icon?: ReactNode; index?: number }) {
  return (
    <BaseMenu.RadioItem className={cn(menuItem, className)} closeOnClick={closeOnClick} {...props}>
      <ItemIcon icon={icon} />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <BaseMenu.RadioItemIndicator className="ml-auto text-ink">
        <Check />
      </BaseMenu.RadioItemIndicator>
      <IndexHint index={index} />
    </BaseMenu.RadioItem>
  );
}

export function MenuSubTrigger({ className, children, icon, shortcut, ...props }: ComponentProps<typeof BaseMenu.SubmenuTrigger> & { icon?: ReactNode; shortcut?: string }) {
  return (
    <BaseMenu.SubmenuTrigger className={cn(menuItem, "data-[popup-open]:bg-hover data-[popup-open]:text-ink", className)} {...props}>
      <ItemIcon icon={icon} />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut ? <Kbd>{shortcut}</Kbd> : null}
      <ChevronRight aria-hidden className="ms-auto rtl:rotate-180" />
    </BaseMenu.SubmenuTrigger>
  );
}

export function MenuSubContent(props: ComponentProps<typeof MenuContent>) {
  return <MenuContent side="right" align="start" sideOffset={6} {...props} />;
}

export function MenuLabel({ className, ...props }: ComponentProps<"div">) {
  return <div role="presentation" className={cn(menuLabel, className)} {...props} />;
}

export function MenuSeparator({ className, ...props }: ComponentProps<typeof BaseMenu.Separator>) {
  return <BaseMenu.Separator className={cn(menuSeparator, className)} {...props} />;
}
