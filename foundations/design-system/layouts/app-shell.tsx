import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { SidebarSwap } from "../interactions/sidebar-swap";
import { PageArrival } from "../interactions/page-arrival";
import { Search } from "lucide-react";
import { Button } from "../primitives/button";
import { Tooltip, TooltipProvider } from "../primitives/tooltip";
import { cn } from "../lib/utils";
import { ShellStateProvider, useShellState } from "./shell-state";
import { SidebarToggle, NAVIGATION_SIDEBAR_ID as id, PROPERTIES_SIDEBAR_ID } from "./sidebar-toggle";

export type ShellProps = {
  path: string;
  scope?: string;
  layout?: string;
  /** Includes filter/query changes that dismiss mobile navigation without replaying arrival. */
  locationKey?: string;
  workspace: ReactNode;
  /** Bind Cmd/Ctrl+K only when a search action exists. */
  onSearch?: () => void;
  /** Allow shell shortcuts in plain fields. Rich text always keeps formatting shortcuts. */
  shortcutsInFields?: boolean;
  inspectorKind?: "default" | "document";
  navigation: ReactNode;
  settings?: ReactNode;
  tabs?: ReactNode;
  breadcrumbs: ReactNode;
  actions?: ReactNode;
  inspector?: ReactNode;
  children: ReactNode;
};

export function AppShell(props: ShellProps) {
  return (
    <ShellStateProvider
      onSearch={props.onSearch}
      shortcutsInFields={props.shortcutsInFields}
      inspectorKind={props.inspectorKind}
    >
      <TooltipProvider>
        <Frame {...props} />
      </TooltipProvider>
    </ShellStateProvider>
  );
}

function Frame({
  path,
  scope,
  layout,
  locationKey,
  workspace,
  onSearch,
  navigation,
  settings,
  tabs,
  breadcrumbs,
  actions,
  inspector,
  children,
}: ShellProps) {
  const shell = useShellState();
  const frame = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const { closeSidebarOverlay, registerInspector, sidebarOverlay: overlay } = shell;
  useEffect(closeSidebarOverlay, [path, scope, layout, locationKey, closeSidebarOverlay]);
  const hasInspector = inspector != null;
  useEffect(() => (hasInspector ? registerInspector() : undefined), [hasInspector, registerInspector]);
  useLayoutEffect(() => {
    const selector = 'button[aria-controls="' + id + '"]';
    if (overlay || wasOpen.current)
      frame.current
        ?.querySelector<HTMLButtonElement>((overlay ? "aside " : "[data-breadcrumbs] ") + selector)
        ?.focus();
    wasOpen.current = overlay;
  }, [overlay]);
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (content.current) content.current.scrollTop = 0;
  }, [path, scope, layout]);
  const inSettings = settings != null;
  return (
    <div ref={frame} className="flex h-dvh min-h-0 bg-app">
      {overlay && (
        <div
          data-scrim
          aria-hidden
          className="fixed inset-0 z-40 bg-scrim md:hidden"
          onClick={closeSidebarOverlay}
        />
      )}
      <div
        className={cn(
          "shrink-0 md:overflow-clip motion-safe:md:transition-[width] md:duration-200 md:ease-out-quart",
          shell.sidebarCollapsed ? "md:w-0" : "md:w-sidebar",
        )}
      >
        <aside
          id={id}
          aria-label="Workspace sidebar"
          inert={!shell.sidebarOpen}
          role={overlay ? "dialog" : undefined}
          aria-modal={overlay || undefined}
          className={cn(
            "flex h-full w-sidebar max-w-[90vw] shrink-0 flex-col gap-3.5 bg-app px-4 pt-shell pb-3",
            overlay
              ? "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-50 max-md:shadow-popover"
              : "max-md:hidden",
          )}
        >
          <div data-workspace-bar className="flex h-8 shrink-0 items-center gap-1">
            {workspace}
            {onSearch && (
              <Tooltip
                disabled={overlay}
                label="Search"
                side="bottom"
                shortcut={[
                  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)
                    ? "⌘"
                    : "Ctrl",
                  "K",
                ]}
              >
                <Button
                  type="button"
                  aria-label="Search"
                  aria-keyshortcuts="Meta+K Control+K"
                  variant="transparent"
                  size="icon-sm"
                  className="ml-auto"
                  onClick={onSearch}
                >
                  <Search />
                </Button>
              </Tooltip>
            )}
            {overlay && (
              <SidebarToggle
                side="left"
                open
                controls={id}
                showHint={false}
                onToggle={closeSidebarOverlay}
                className={onSearch ? "md:hidden" : "ml-auto md:hidden"}
              />
            )}
          </div>
          <SidebarSwap swapKey={inSettings ? "settings" : "app"} forward={inSettings}>
            <nav
              aria-label={inSettings ? "Settings" : "Workspace"}
              className={cn(
                "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
                inSettings ? "gap-4" : "gap-6",
              )}
            >
              {settings ?? navigation}
            </nav>
          </SidebarSwap>
        </aside>
      </div>
      <div
        inert={overlay}
        className={cn(
          "flex min-h-0 min-w-0 flex-1 flex-col py-shell pr-shell max-md:pl-shell motion-safe:md:transition-[padding-left] md:duration-200 md:ease-out-quart",
          shell.sidebarCollapsed && "pl-shell",
        )}
      >
        {tabs && (
          <div data-tab-bar className="flex h-[38px] min-w-0 shrink-0 items-center gap-1 pb-1.5">
            {tabs}
          </div>
        )}
        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-card bg-surface after:pointer-events-none after:absolute after:inset-0 after:z-30 after:rounded-card after:inset-ring after:inset-ring-line-divider">
          <div
            data-breadcrumbs
            className="flex h-11 shrink-0 items-center gap-1.5 border-b border-line-divider px-2.5 text-meta text-ink-muted"
          >
            <SidebarToggle
              side="left"
              open={shell.sidebarOpen}
              controls={id}
              onToggle={shell.toggleSidebar}
            />
            <div className="flex min-w-0 flex-1 items-center gap-1.5 truncate ps-1.5">{breadcrumbs}</div>
            {actions}
            {hasInspector && (
              <SidebarToggle
                side="right"
                open={shell.inspectorOpen}
                controls={PROPERTIES_SIDEBAR_ID}
                onToggle={shell.toggleInspector}
              />
            )}
          </div>
          <div className="relative flex min-h-0 flex-1">
            <div ref={content} className="min-w-0 flex-1 overflow-auto">
              <PageArrival path={path} scope={scope} layout={layout}>
                {children}
              </PageArrival>
            </div>
            {hasInspector && (
              <section
                id={PROPERTIES_SIDEBAR_ID}
                aria-label="Properties"
                inert={!shell.inspectorOpen}
                className={cn(
                  "shrink-0 overflow-clip bg-surface motion-safe:transition-[width] duration-200 ease-out-quart max-lg:absolute max-lg:inset-y-0 max-lg:right-0",
                  shell.inspectorOpen ? "w-72 max-w-full border-l border-line" : "w-0",
                )}
              >
                <div className="h-full w-72 max-w-full overflow-auto">{inspector}</div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
