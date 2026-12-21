import { useEffect, useState } from "react";

export const projects = ["Launch", "Platform", "Design system"];
export const owners = ["Maya Chen", "Theo Park", "Nina Ellis", "Sam Rivera", ""];
export const statuses = ["Backlog", "In progress", "In review", "Done"];
export const priorities = ["High", "Medium", "Low"];
export type Task = {
  id: number;
  title: string;
  notes: string;
  project: string;
  status: string;
  owner: string;
  due: string;
  priority: string;
};
export const columns = {
  id: "ID",
  title: "Task",
  status: "Status",
  priority: "Priority",
  owner: "Assignee",
  due: "Due date",
};
export type Column = keyof typeof columns;
export const code = "DEMO";
export const key = "demo.tasks.v1";
export const label = (task: Task) => code + "-" + task.id;
export const blank: Task = {
  id: 0,
  title: "",
  notes: "",
  status: statuses[0],
  priority: "Medium",
  project: projects[0],
  owner: "",
  due: "",
};

function seed(): Task[] {
  const rows: [string, number, number, number, number, number | null, string][] = [
    [
      "Polish the onboarding flow",
      0,
      1,
      0,
      0,
      1,
      "Check the first workspace experience with a fresh account.",
    ],
    ["Review keyboard navigation", 2, 2, 1, 1, 2, "Check focus order in menus and dialogs."],
    ["Publish release notes", 0, 0, 2, 2, 4, "Include migration steps and screenshots."],
    ["Improve search ranking", 1, 1, 0, 3, 5, "Prioritize exact title matches."],
    ["Update the icon library", 2, 3, 1, 0, 0, "Align the filled glyphs on a common grid."],
    ["Add workspace invitations", 1, 1, 1, 1, 7, "Support email invites and expiring links."],
    ["Write the quickstart guide", 0, 2, 2, 2, 9, "Test setup on a clean machine."],
    ["Audit dark mode contrast", 2, 0, 1, 4, null, "Check muted labels and focus rings."],
    ["Set up error reporting", 1, 3, 0, 3, 0, "Remove personal information from logs."],
    ["Prepare launch assets", 0, 1, 1, 0, 8, "Export social and newsletter sizes."],
    ["Simplify table filters", 2, 2, 2, 1, 6, "Confirm that clearing a filter preserves sorting."],
    ["Tune background sync", 1, 0, 2, 4, null, "Back off on slow connections."],
    ["Document component tokens", 2, 3, 1, 2, 0, "Add size and color examples."],
    ["Test import recovery", 1, 0, 0, 3, 10, "Resume after a failed upload."],
    ["Check signup analytics", 0, 3, 1, 1, 0, "Validate that retries do not duplicate events."],
  ];
  return rows.map(([title, p, s, r, o, offset, notes], i) => {
    const date = new Date();
    date.setDate(date.getDate() + (offset ?? 0));
    return {
      id: 115 - i,
      title,
      project: projects[p],
      status: statuses[s],
      priority: priorities[r],
      owner: owners[o],
      due: offset === null ? "" : date.toLocaleDateString("sv-SE"),
      notes,
    };
  });
}
function isTask(t: Task) {
  return (
    t &&
    Number.isSafeInteger(t.id) &&
    t.id > 0 &&
    typeof t.title === "string" &&
    typeof t.notes === "string" &&
    projects.includes(t.project) &&
    statuses.includes(t.status) &&
    priorities.includes(t.priority) &&
    owners.includes(t.owner) &&
    typeof t.due === "string" &&
    (!t.due || (/^\d{4}-\d\d-\d\d$/.test(t.due) && Number.isFinite(Date.parse(t.due))))
  );
}
export const localProvider = {
  async read(): Promise<Task[]> {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      const initial = seed();
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const data = JSON.parse(raw);
    if (!Array.isArray(data) || !data.every(isTask) || new Set(data.map((t) => t.id)).size !== data.length)
      throw Error("Invalid task data");
    return data;
  },
  write(tasks: Task[]) {
    localStorage.setItem(key, JSON.stringify(tasks));
  },
};
export function useTasks(provider = localProvider) {
  const [tasks, set] = useState<Task[]>();
  const [error, fail] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let current = true;
    fail(false);
    provider.read().then(
      (data) => {
        if (current) set(data);
      },
      () => {
        if (current) fail(true);
      },
    );
    return () => {
      current = false;
    };
  }, [attempt, provider]);
  return {
    tasks,
    error,
    retry: () => retry((a) => a + 1),
    commit(next: Task[]) {
      provider.write(next);
      set(next);
    },
  };
}
export function ordered(tasks: Task[], column: Column, descending: boolean) {
  const rank = column === "status" ? statuses : column === "priority" ? priorities : null;
  return [...tasks].sort((a, b) => {
    const x = a[column],
      y = b[column];
    if (x === "" || y === "") return Number(x === "") - Number(y === "");
    const result = rank
      ? rank.indexOf(String(x)) - rank.indexOf(String(y))
      : String(x).localeCompare(String(y), "en", { numeric: true });
    return (descending ? -result : result) || b.id - a.id;
  });
}
