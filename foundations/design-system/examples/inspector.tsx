import { useState, useLayoutEffect } from "react";
import { Button, CloseButton } from "../primitives/button";
import { Dialog, SheetShell, DialogClose, ModalShell } from "../primitives/dialog";
import { Select } from "../primitives/select";
import { Input, Textarea } from "../primitives/input";
import { blank, label, owners, priorities, statuses, projects, type Task } from "./model";
import { go, type Route } from "./router";

const fields = [
  ["status", "Status", statuses],
  ["priority", "Priority", priorities],
  ["owner", "Assignee", owners],
  ["project", "Project", projects],
] as const;
type Props = { tasks: Task[]; route: Route; commit: (tasks: Task[]) => void };
export function Inspector(props: Props) {
  const { route } = props;
  const open = route.create || !!route.id;
  // Keep the sheet mounted across mode changes and retain its contents for the exit.
  const [last, setLast] = useState(route);
  useLayoutEffect(() => {
    if (open) setLast(route);
  }, [route.raw]);
  const current = open ? route : last;
  const title = current.create
    ? "New task"
    : current.edit
      ? "Edit task"
      : (props.tasks.find((t) => t.id === current.id)?.title ?? "Task unavailable");
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) close();
      }}
    >
      <SheetShell
        title={title}
        className="max-w-xl"
        finalFocus={() =>
          document.querySelector<HTMLElement>('tr[data-id="' + current.id + '"] td:nth-child(2) button') ??
          document.querySelector<HTMLElement>('button[aria-label="New task"]')
        }
      >
        <Editor {...props} route={current} key={[current.id, current.edit, current.create].join("-")} />
      </SheetShell>
    </Dialog>
  );
}
function close() {
  go({ task: "", mode: "" }, true);
}
function Editor({ tasks, route, commit }: Props) {
  const original = tasks.find((t) => t.id === route.id);
  const initial = route.create
    ? {
        ...blank,
        project: projects.includes(route.view) ? route.view : blank.project,
        status: route.status || blank.status,
        owner: route.view === "My tasks" ? owners[0] : "",
      }
    : original;
  const [draft, set] = useState(initial);
  const [confirm, ask] = useState(false);
  const [error, fail] = useState(false);
  const edit = route.edit || route.create;

  const title = route.create ? "New task" : !draft ? "Task unavailable" : edit ? "Edit task" : draft.title;
  function save() {
    if (!draft) return;
    const task = {
      ...draft,
      title: draft.title.trim(),
      id: route.create ? tasks.reduce((max, t) => Math.max(max, t.id), 100) + 1 : draft.id,
    };
    try {
      commit(route.create ? [task, ...tasks] : tasks.map((t) => (t.id === task.id ? task : t)));
      ask(false);
      go({ task: task.id, mode: "" }, true);
    } catch {
      fail(true);
    }
  }
  return (
    <>
      <div className="flex items-center justify-between border-b border-line-divider px-4 py-2 text-ink-muted">
        <span>{original ? label(original) : title}</span>
        <DialogClose render={<CloseButton />} />
      </div>
      {draft ? (
        <form
          className="overflow-auto p-5 sm:p-8 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (edit && draft.title.trim()) ask(true);
          }}
        >
          {edit ? (
            <label className="block space-y-2">
              Title
              <Input
                autoFocus
                required
                maxLength={140}
                value={draft.title}
                onChange={(e) => set({ ...draft, title: e.target.value })}
              />
            </label>
          ) : (
            <p className="font-semibold text-title wrap-anywhere">{draft.title}</p>
          )}
          {edit ? (
            <label className="block">
              Description
              <Textarea
                className="mt-2"
                value={draft.notes}
                onChange={(e) => set({ ...draft, notes: e.target.value })}
              />
            </label>
          ) : (
            <p className="text-ink-secondary whitespace-pre-wrap wrap-anywhere">
              {draft.notes || "No description"}
            </p>
          )}
          <dl className="grid gap-3 border-y py-5 border-line-divider">
            {fields.map(([key, text, options]) => (
              <div key={key} className="grid grid-cols-3 items-center">
                <dt className="text-ink-muted">{text}</dt>
                <dd className="col-span-2">
                  {edit ? (
                    <Select
                      label={text}
                      value={draft[key]}
                      options={options.map((value) => ({ value, label: value || "Unassigned" }))}
                      onChange={(value) => set({ ...draft, [key]: value })}
                    />
                  ) : (
                    draft[key] || "Unassigned"
                  )}
                </dd>
              </div>
            ))}
            <div className="grid grid-cols-3 items-center">
              <dt className="text-ink-muted">Due date</dt>
              <dd className="col-span-2 min-w-0">
                {edit ? (
                  <Input
                    type="date"
                    aria-label="Due date"
                    value={draft.due}
                    onChange={(e) => set({ ...draft, due: e.target.value })}
                  />
                ) : (
                  draft.due || "No date"
                )}
              </dd>
            </div>
          </dl>
          <div className="flex gap-2 justify-end">
            {edit ? (
              <>
                <Button onClick={() => (route.create ? close() : go({ mode: "" }, true))}>Cancel</Button>
                <Button disabled={!draft.title.trim()} type="submit" variant="primary">
                  Review changes
                </Button>
              </>
            ) : (
              <Button variant="primary" onClick={() => go({ mode: "edit" }, true)}>
                Edit task
              </Button>
            )}
          </div>
          <Dialog open={confirm} onOpenChange={ask}>
            <ModalShell title="Confirm changes" size="sm">
              <div className="p-5 space-y-4 overflow-auto">
                <p className="text-label font-semibold">Confirm changes</p>
                <p className="wrap-anywhere">
                  {route.create ? "Create" : "Save"} “{draft.title.trim()}” in {draft.project}?
                </p>
                <dl>
                  {(
                    [
                      ...fields.map(([k, text]) => [k, text] as const),
                      ["due", "Due date"],
                      ["notes", "Description"],
                    ] as const
                  ).map(
                    ([k, text]) =>
                      draft[k] !== original?.[k] && (
                        <div key={k} className="py-1">
                          <dt className="text-ink-muted">{text}</dt>
                          <dd className="wrap-anywhere">{draft[k] || "None"}</dd>
                        </div>
                      ),
                  )}
                </dl>
                {error && <p role="alert">Could not save on this device. Check browser storage and retry.</p>}
                <div className="flex gap-2 justify-end">
                  <Button onClick={() => ask(false)}>Back</Button>
                  <Button variant="primary" onClick={save}>
                    {route.create ? "Create task" : "Save changes"}
                  </Button>
                </div>
              </div>
            </ModalShell>
          </Dialog>
        </form>
      ) : (
        <p className="p-6">This task is unavailable on this device.</p>
      )}
    </>
  );
}
