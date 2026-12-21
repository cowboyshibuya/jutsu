import { useSyncExternalStore } from "react";
import { columns, projects, statuses, type Column } from "./model";
export const views = ["Overview", "My tasks", ...projects, "Settings"];
type Query = Record<string, string | number | undefined>;
const listeners = new Set<() => void>();
function listen(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("hashchange", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("hashchange", fn);
  };
}
function url(patch: Query) {
  const params = new URLSearchParams(location.hash.slice(1));
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  return "#" + params.toString();
}
export function link(view: string) {
  return "#" + new URLSearchParams({ view });
}
export function go(patch: Query, replace = false) {
  if (!replace) {
    location.hash = url(patch);
    return;
  }
  history.replaceState(null, "", url(patch));
  listeners.forEach((fn) => fn());
}
export function useRoute() {
  const raw = useSyncExternalStore(listen, () => location.hash);
  const params = new URLSearchParams(raw.slice(1));
  const read = (key: string) => params.get(key) ?? "";
  const view = views.find((v) => v === read("view")) ?? views[0];
  const sort = Object.hasOwn(columns, read("sort")) ? (read("sort") as Column) : "id";
  const status = statuses.find((s) => s === read("status")) ?? "";
  return {
    raw,
    view,
    sort,
    status,
    desc: read("dir") ? read("dir") === "desc" : sort === "id",
    q: read("q"),
    id: Number(read("task")),
    edit: read("mode") === "edit",
    create: read("mode") === "new",
  };
}
export type Route = ReturnType<typeof useRoute>;
