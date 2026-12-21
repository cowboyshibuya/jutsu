import { storageScope } from "./scope";
import { useSyncExternalStore } from "react";

export type Theme = "system" | "light" | "dark";

const KEY = storageScope + ".theme";
const listeners = new Set<() => void>();

function read(): Theme {
  if (typeof window === "undefined") return "system";
  let value: string | null;
  try {
    value = window.localStorage.getItem(KEY);
  } catch {
    return "system";
  }
  return value === "light" || value === "dark" ? value : "system";
}

/** System follows the device (light-dark() in the tokens); Light and Dark force one. */
function apply(theme: Theme) {
  if (typeof document === "undefined") return;
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

// Applied as soon as the app loads, before the first paint of a page: no flash of the wrong theme.
let current = read();
apply(current);

export function setTheme(theme: Theme) {
  current = theme;
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    /* Private storage may be unavailable. Keep the session choice. */
  }
  apply(theme);
  for (const listener of listeners) listener();
}

/** The person's theme on this device, and the way to change it. */
export function useTheme() {
  const theme = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => "system" as Theme,
  );
  return { theme, setTheme };
}

/** The choices, in the order every theme control shows them. */
export const THEMES: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];
