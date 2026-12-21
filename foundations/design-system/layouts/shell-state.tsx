import { storageScope } from "../lib/scope";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

type ShellState = {
  /** Desktop: the sidebar is folded away. */
  sidebarCollapsed: boolean;
  sidebarOpen: boolean;
  /** Small screens: the sidebar is open over the page. */
  sidebarOverlay: boolean;
  toggleSidebar: () => void;
  closeSidebarOverlay: () => void;
  /** The properties panel of a task, project or document. */
  inspectorOpen: boolean;
  toggleInspector: () => void;
  /** True while a page with a properties panel is shown, so the bar offers its toggle. */
  inspectorAvailable: boolean;
  /** `inPage`: the inspector draws its own fold button, so the bar leaves its toggle out. */
  registerInspector: (inPage?: boolean) => () => void;
};

const ShellStateContext = createContext<ShellState>({
  sidebarCollapsed: false,
  sidebarOpen: true,
  sidebarOverlay: false,
  toggleSidebar: () => {},
  closeSidebarOverlay: () => {},
  inspectorOpen: true,
  toggleInspector: () => {},
  inspectorAvailable: false,
  registerInspector: () => () => {},
});

/** The shell's own state: sidebar (⌘B) and inspector (⌘I), remembered on this device. */
export const useShellState = () => useContext(ShellStateContext);

const SIDEBAR_KEY = storageScope + ".sidebarCollapsed";
const INSPECTOR_KEY = storageScope + ".inspectorOpen";
const sidebarMedia = () => window.matchMedia("(width < 48rem)");
const isNarrow = () => sidebarMedia().matches;
const subscribeSidebarMedia = (onChange: () => void) => {
  const media = sidebarMedia();
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const desktop = () => false;
function stored(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function ShellStateProvider({
  children,
  onSearch,
  shortcutsInFields = false,
  inspectorKind = "default",
}: {
  children: ReactNode;
  onSearch?: () => void;
  shortcutsInFields?: boolean;
  inspectorKind?: "default" | "document";
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => stored(SIDEBAR_KEY) === "true");
  const [sidebarOverlay, setSidebarOverlay] = useState(false);
  const narrow = useSyncExternalStore(subscribeSidebarMedia, isNarrow, desktop);
  const closeSidebarOverlay = useCallback(() => setSidebarOverlay(false), []);
  useEffect(() => {
    if (!narrow) closeSidebarOverlay();
  }, [narrow, closeSidebarOverlay]);
  const [panels, setPanels] = useState(() => ({
    default: stored(INSPECTOR_KEY) !== "false",
    document: stored(INSPECTOR_KEY + ".document") === "true",
  }));
  const inspectorOpen = panels[inspectorKind];
  const [inspectors, setInspectors] = useState(0);
  // Inspectors that carry their own fold button; the bar shows its toggle only for the others.
  const [inPageInspectors, setInPageInspectors] = useState(0);

  const toggleSidebar = useCallback(() => {
    if (isNarrow()) setSidebarOverlay((open) => !open);
    else setSidebarCollapsed((collapsed) => !collapsed);
  }, []);
  const toggleInspector = useCallback(
    () =>
      setPanels((prev) => ({
        ...prev,
        [inspectorKind]: !prev[inspectorKind],
      })),
    [inspectorKind],
  );
  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, String(sidebarCollapsed));
    } catch {}
  }, [sidebarCollapsed]);
  useEffect(() => {
    try {
      localStorage.setItem(
        inspectorKind === "document" ? INSPECTOR_KEY + ".document" : INSPECTOR_KEY,
        String(inspectorOpen),
      );
    } catch {}
  }, [inspectorOpen, inspectorKind]);
  const registerInspector = useCallback((inPage = false) => {
    setInspectors((count) => count + 1);
    if (inPage) setInPageInspectors((count) => count + 1);
    return () => {
      setInspectors((count) => count - 1);
      if (inPage) setInPageInspectors((count) => count - 1);
    };
  }, []);

  // Leave editor formatting shortcuts and the topmost overlay to their owners.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const escape = key === "escape" && sidebarOverlay;
      if (
        !escape &&
        (event.metaKey === event.ctrlKey || event.altKey || event.shiftKey || !["b", "i", "k"].includes(key))
      )
        return;
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        Array.from(
          document.querySelectorAll(
            '[role="menu"],[role="dialog"]:not(#workspace-sidebar),[role="alertdialog"],dialog[open],[role="listbox"]',
          ),
        ).some((node) => !node.closest("[inert]") && node.getClientRects().length > 0)
      )
        return;
      if (escape) {
        closeSidebarOverlay();
        return;
      }
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          (!shortcutsInFields && event.target.closest('input,textarea,select,[role="textbox"]')))
      )
        return;
      if (key === "b") toggleSidebar();
      else if (key === "i" && inspectors > 0 && !sidebarOverlay) toggleInspector();
      else if (key === "k" && onSearch) onSearch();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    toggleSidebar,
    toggleInspector,
    inspectors,
    sidebarOverlay,
    closeSidebarOverlay,
    shortcutsInFields,
    onSearch,
  ]);

  const value = useMemo(
    () => ({
      sidebarCollapsed,
      sidebarOpen: narrow ? sidebarOverlay : !sidebarCollapsed,
      sidebarOverlay,
      toggleSidebar,
      closeSidebarOverlay,
      inspectorOpen,
      toggleInspector,
      inspectorAvailable: inspectors > inPageInspectors,
      registerInspector,
    }),
    [
      sidebarCollapsed,
      narrow,
      sidebarOverlay,
      toggleSidebar,
      closeSidebarOverlay,
      inspectorOpen,
      toggleInspector,
      inspectors,
      inPageInspectors,
      registerInspector,
    ],
  );
  return <ShellStateContext.Provider value={value}>{children}</ShellStateContext.Provider>;
}
