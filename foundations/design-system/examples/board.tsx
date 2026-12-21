import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  CircleDashed,
  CircleDot,
  CircleFadingArrowUp,
  Ellipsis,
  Plus,
  Search,
  SignalHigh,
  SignalMedium,
  SignalLow,
  UserRound,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import type { ReactNode } from "react";

import { Avatar } from "../primitives/avatar";
import { Button } from "../primitives/button";
import { Input } from "../primitives/input";
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  ContextMenu,
  ContextMenuTrigger,
} from "../primitives/menu";
import { columns, ordered, owners, statuses, label, type Task, type Column } from "./model";
import { go, type Route } from "./router";

function PageHeader({
  title,
  action,
  children,
}: {
  title: ReactNode;
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <h1>{title}</h1>
        {action}
      </div>
      {children}
    </header>
  );
}

const stages = [CircleDashed, CircleDot, CircleFadingArrowUp, CheckCircle2];
const tones = ["text-ink-muted", "text-warning", "text-brand", "text-success"];
function Stage({ value }: { value: string }) {
  const i = statuses.indexOf(value),
    Icon = stages[i];
  return <Icon aria-hidden className={"size-4 shrink-0 " + tones[i]} />;
}
const keys = Object.keys(columns) as Column[];
const date = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
function Row({ task }: { task: Task }) {
  const open = () => go({ task: task.id });
  const Priority =
    task.priority === "High" ? SignalHigh : task.priority === "Medium" ? SignalMedium : SignalLow;
  const items = (
    <>
      <MenuItem onClick={open}>Inspect task</MenuItem>
      <MenuItem onClick={() => go({ task: task.id, mode: "edit" })}>Edit task</MenuItem>
    </>
  );
  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={
          <tr
            data-id={task.id}
            onClick={(e) => {
              if (!(e.target as Element).closest("button") && !window.getSelection()?.toString()) open();
            }}
          />
        }
      >
        <td className="id tabular-nums text-ink-muted">{label(task)}</td>
        <td>
          <button className="flex items-center gap-2 w-full text-left font-medium text-label" onClick={open}>
            <span className="compact">
              <Stage value={task.status} />
              <span className="sr-only">{task.status}</span>
            </span>
            <span className="truncate">{task.title}</span>
          </button>
        </td>
        <td className="state">
          <span className="flex items-center gap-2">
            <Stage value={task.status} />
            {task.status}
          </span>
        </td>
        <td className="priority">
          <span className="flex gap-1 items-center">
            <Priority aria-hidden className="size-4" />
            {task.priority}
          </span>
        </td>
        <td className="owner">
          <span className="flex items-center gap-2">
            {task.owner ? <Avatar name={task.owner} size="sm" /> : <UserRound className="size-5 p-0.5" />}
            {task.owner || "Unassigned"}
          </span>
        </td>
        <td className="due tabular-nums">
          {task.due ? <time dateTime={task.due}>{date.format(new Date(task.due + "T12:00"))}</time> : "—"}
        </td>
        <td>
          <Menu>
            <MenuTrigger
              render={
                <Button
                  variant="transparent"
                  size="icon-sm"
                  aria-label={"Actions for " + label(task)}
                  title="Task actions"
                />
              }
            >
              <Ellipsis />
            </MenuTrigger>
            <MenuContent align="end">{items}</MenuContent>
          </Menu>
        </td>
      </ContextMenuTrigger>
      <MenuContent>{items}</MenuContent>
    </ContextMenu>
  );
}
export function Board({ tasks, route }: { tasks: Task[]; route: Route }) {
  const { view, status, sort, desc, q } = route;
  const scope = tasks.filter(
    (t) => view === "Overview" || (view === "My tasks" ? t.owner === owners[0] : t.project === view),
  );
  const visible = scope.filter((t) => !status || t.status === status);
  const rows = ordered(
    visible.filter((t) =>
      [label(t), t.title, t.owner, t.project].join(" ").toLowerCase().includes(q.trim().toLowerCase()),
    ),
    sort,
    desc,
  );
  const sortBy = (key: Column) => go({ sort: key, dir: key === sort && !desc ? "desc" : "asc" });
  const direction = desc ? "descending" : "ascending";
  const create = () => go({ mode: "new" });
  return (
    <div className="board @container">
      <PageHeader
        title={
          visible.length + " " + (visible.length === 1 ? "task" : "tasks") + (status ? " · " + status : "")
        }
        action={
          <Button
            variant="primary"
            aria-label="New task"
            title="New task"
            leadingIcon={Plus}
            onClick={create}
          >
            <span className="max-sm:hidden">New task</span>
          </Button>
        }
      >
        <div className="grid grid-cols-2 @xl:grid-cols-4 border border-line-divider rounded-card overflow-hidden">
          {statuses.map((s, i) => {
            const count = scope.filter((t) => t.status === s).length;
            return (
              <button
                key={s}
                aria-pressed={status === s}
                className="metric hover:bg-hover aria-pressed:bg-selected"
                onClick={() => go({ status: status === s ? "" : s })}
              >
                <span className="flex gap-2 items-center text-meta text-ink-secondary">
                  <Stage value={s} />
                  {s}
                </span>
                <span className="flex items-end gap-3">
                  <strong className="font-semibold tabular-nums text-title">{count}</strong>
                  <span aria-hidden className="flex flex-1 gap-0.5 pb-2">
                    {scope.slice(0, 20).map((t, j) => (
                      <span
                        key={t.id}
                        className={
                          "h-2 flex-1 rounded-full " +
                          (j < Math.round((count * Math.min(scope.length, 20)) / scope.length)
                            ? "bg-current " + tones[i]
                            : "bg-selected")
                        }
                      />
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </PageHeader>
      <div className="flex gap-2 items-center mb-3">
        <div className="min-w-0 w-64 mr-auto">
          <Input
            type="search"
            aria-label="Search tasks"
            placeholder="Search tasks…"
            leading={<Search />}
            value={q}
            onChange={(e) => go({ q: e.target.value }, true)}
          />
        </div>
        <Menu>
          <MenuTrigger
            render={
              <Button
                leadingIcon={SlidersHorizontal}
                size="sm"
                title="Filter by status"
                aria-label="Filter by status"
              />
            }
          >
            <span className="max-sm:hidden">{status || "Filter"}</span>
            {status && <span className="sm:hidden">1</span>}
          </MenuTrigger>
          <MenuContent align="end">
            {["", ...statuses].map((s) => (
              <MenuItem key={s} icon={s === status ? <Check /> : undefined} onClick={() => go({ status: s })}>
                {s || "All statuses"}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger
            render={
              <Button
                leadingIcon={desc ? ArrowDown : ArrowUp}
                size="sm"
                title={"Sort by " + columns[sort] + " " + direction}
                aria-label={"Sort by " + columns[sort] + " " + direction}
              />
            }
          >
            <span className="max-sm:hidden">{columns[sort]}</span>
          </MenuTrigger>
          <MenuContent align="end">
            {keys.map((k) => (
              <MenuItem
                key={k}
                icon={sort === k ? desc ? <ArrowDown /> : <ArrowUp /> : undefined}
                onClick={() => sortBy(k)}
              >
                {columns[k]}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      </div>
      <div className="sr-only" role="status">
        {rows.length} results sorted by {columns[sort]} {direction}
      </div>
      <table aria-label="Tasks">
        <thead>
          <tr>
            {keys.map((k, i) => {
              const Icon = k === sort ? (desc ? ArrowDown : ArrowUp) : ArrowUpDown;
              return (
                <th
                  key={k}
                  scope="col"
                  className={["id", "", "state", "priority", "owner", "due"][i]}
                  aria-sort={k === sort ? direction : undefined}
                >
                  <button onClick={() => sortBy(k)}>
                    {columns[k]}
                    <Icon aria-hidden className="size-3" />
                  </button>
                </th>
              );
            })}
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((task) => (
            <Row key={task.id} task={task} />
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <div className="text-center py-12">
          <h2 className="font-medium mb-3">{q || status ? "No matching tasks" : "No tasks yet"}</h2>
          {q || status ? (
            <Button onClick={() => go({ q: "", status: "" })}>Clear filters</Button>
          ) : (
            <Button onClick={create}>Create a task</Button>
          )}
        </div>
      )}
    </div>
  );
}
