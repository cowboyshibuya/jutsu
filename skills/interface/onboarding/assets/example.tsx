import { Check, Circle, CircleDashed, FileText, ListChecks } from "lucide-react";
import { type FormEvent, useState } from "react";
import { cn } from "@example/design-system/cn";
import { Avatar, EntityMark } from "@example/design-system/primitives/avatar";
import { Button } from "@example/design-system/primitives/button";
import { Field } from "@example/design-system/primitives/field";
import { Input, Textarea } from "@example/design-system/primitives/input";
import { AppPreview, Bar, Block, EmptyScene, type Mark, PictureField, PreviewHead, SetupScreen, SetupSubmit, usePicked } from "./onboarding";

// Fixtures. The host supplies its own colours, address, person and requests.
const COLORS = ["#2f6fed", "#7a5af8", "#d6409f", "#e5484d", "#e2620e", "#2b9a66", "#0e8a94"];
const SITE = "example.com/";
const ME = { name: "Maya Torres", email: "maya@example.com" };
const slugify = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const suggestKey = (name: string) => name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
const parseEmails = (text: string) => [...new Set(text.toLowerCase().split(/[\s,;]+/).filter((word) => /^\S+@\S+\.\S+$/.test(word)))];

/** Three steps with everything held in one place, so Back never loses an answer. */
export function Onboarding({ onCreate, onDone }: {
  /** Makes the workspace and its first project together. Throw an Error with a sentence to show. */
  onCreate: (made: { name: string; slug: string; color: string; logo?: File; project: string; key: string }) => Promise<void>;
  onDone: (invited: string[]) => void;
}) {
  const [at, setAt] = useState<"workspace" | "project" | "people">("workspace");
  const [name, setName] = useState("");
  // What the person wrote themselves; null while it still follows the name.
  const [ownSlug, setOwnSlug] = useState<string | null>(null);
  const [color, setColor] = useState(COLORS[0]!);
  const [logo, setLogo] = usePicked();
  const [project, setProject] = useState("");
  const [ownKey, setOwnKey] = useState<string | null>(null);
  const [emails, setEmails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const slug = ownSlug ?? slugify(name);
  const key = ownKey ?? suggestKey(project);
  const people = parseEmails(emails);
  const workspace: Mark = { name: name.trim(), color, src: logo?.src };
  const navigation = project.trim() ? (
    <div className="flex flex-col gap-px text-label font-medium text-ink">
      <span className="px-2 pb-1 text-meta text-ink-muted">Projects</span>
      <span className="flex h-7 items-center gap-2 px-2"><EntityMark name={project.trim()} color={COLORS[1]} size="xs" /><span className="truncate">{project}</span></span>
      <span className="ms-4 flex h-7 items-center gap-2 rounded-control bg-selected px-2 [&_svg]:size-3.5"><ListChecks />Tasks</span>
      <span className="ms-4 flex h-7 items-center gap-2 px-2 text-ink-muted [&_svg]:size-3.5"><FileText />Documents</span>
    </div>
  ) : undefined;

  const go = (step: typeof at) => {
    setError(null);
    setAt(step);
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (at === "workspace") return go("project");
    if (at === "people") return onDone(people);
    setPending(true);
    setError(null);
    try {
      await onCreate({ name: name.trim(), slug, color, logo: logo?.file, project: project.trim(), key });
      go("people");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That didn’t work. Try again.");
    } finally {
      setPending(false);
    }
  }

  const shared = {
    logo: <CircleDashed />,
    onSubmit: submit,
    footer: <><span className="truncate">{ME.email}</span><Button variant="danger-subtle" size="sm">Log out</Button></>,
  };

  if (at === "workspace")
    return (
      <SetupScreen {...shared} title="Create a workspace" step={{ at: 1, of: 3 }} preview={<AppPreview scene="workspace" workspace={workspace}><EmptyScene /></AppPreview>}>
        <PictureField label="Workspace logo" filled={Boolean(logo)} onPick={(picked) => { setLogo(picked); setError(null); }} onProblem={setError} picture={<EntityMark {...workspace} name={workspace.name || "?"} size="lg" />} />
        <Field label={<span className="sr-only">Company</span>} htmlFor="workspace">
          <Input id="workspace" className="h-control-lg" placeholder="Your company" autoComplete="organization" maxLength={60} value={name} onChange={(event) => setName(event.target.value)} required autoFocus />
        </Field>
        <Field label={<span className="sr-only">Address</span>} htmlFor="slug">
          {/* Show the server's answer here when an address is taken or reserved. Emptied, it follows the name again. */}
          <Input id="slug" className="h-control-lg gap-0" leading={SITE} placeholder="your-company" value={slug} maxLength={40} spellCheck={false} autoCapitalize="none" autoComplete="off" onChange={(event) => setOwnSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") || null)} />
        </Field>
        {/* A logo hides the colour, so the choice goes with it. */}
        {logo ? null : <Swatches value={color} onChange={setColor} />}
        {error ? <p role="alert" className="text-center text-meta text-danger-ink">{error}</p> : null}
        <SetupSubmit disabled={!name.trim() || !slug}>Continue</SetupSubmit>
      </SetupScreen>
    );

  if (at === "project")
    return (
      <SetupScreen
        {...shared}
        title="Add your first project"
        step={{ at: 2, of: 3 }}
        onBack={() => go("workspace")}
        preview={
          <AppPreview scene="project" workspace={workspace} navigation={navigation}>
            <PreviewHead>{project.trim() ? <><span className="truncate">{project}</span><span className="text-ink-disabled">/</span><span>Tasks</span></> : undefined}</PreviewHead>
            <div className="p-1.5">
              {["w-40", "w-28", "w-44", "w-32", "w-24"].map((width, index) => (
                <span key={width} className="flex h-12 items-center gap-3 px-3 text-ink-muted [&_svg]:size-4">
                  <span className="w-14 shrink-0 text-meta tabular-nums">{key ? `${key}-${index + 1}` : <Bar className="w-10" />}</span>
                  {index === 0 ? <Check /> : <Circle />}<Bar className={width} />
                </span>
              ))}
            </div>
          </AppPreview>
        }
      >
        <div className="grid grid-cols-[1fr_6rem] gap-3">
          <Field label={<span className="sr-only">Project</span>} htmlFor="project">
            <Input id="project" className="h-control-lg" placeholder="Project name" maxLength={60} value={project} onChange={(event) => setProject(event.target.value)} required autoFocus />
          </Field>
          <Field label={<span className="sr-only">Key</span>} htmlFor="key">
            <Input id="key" className="h-control-lg font-code" placeholder="KEY" maxLength={5} value={key} onChange={(event) => setOwnKey(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") || null)} required />
          </Field>
        </div>
        <p className="text-center text-meta text-ink-muted">Its tasks are numbered {key || "KEY"}-1, {key || "KEY"}-2…</p>
        {error ? <p role="alert" className="text-center text-meta text-danger-ink">{error}</p> : null}
        <SetupSubmit pending={pending} disabled={!project.trim() || !key}>Create workspace</SetupSubmit>
      </SetupScreen>
    );

  return (
    <SetupScreen
      {...shared}
      title="Invite your team"
      step={{ at: 3, of: 3 }}
      preview={
        <AppPreview scene="people" workspace={workspace} navigation={navigation}>
          <PreviewHead><span>Members</span></PreviewHead>
          <div className="p-1.5 text-label">
            <span className="flex h-13 items-center gap-3 px-3"><Avatar name={ME.name} size="lg" /><span className="truncate font-medium text-ink">{ME.name}</span><span className="ms-auto text-ink-muted">Owner</span></span>
            {people.slice(0, 8).map((email) => <span key={email} className="page-in flex h-13 items-center gap-3 px-3"><Avatar name={email} size="lg" /><span className="truncate text-ink">{email}</span><span className="ms-auto shrink-0 text-ink-muted">Invited</span></span>)}
            {people.length ? null : ["w-32", "w-24"].map((width) => <span key={width} className="flex h-13 items-center gap-3 px-3"><Block className="size-8 rounded-full" /><Bar className={width} /></span>)}
          </div>
        </AppPreview>
      }
    >
      <Field label={<span className="sr-only">Emails</span>} htmlFor="emails">
        <Textarea id="emails" rows={2} placeholder="sam@company.com, ines@company.com" value={emails} onChange={(event) => setEmails(event.target.value)} autoFocus />
      </Field>
      {/* The same button leaves the step: its words say which. */}
      <SetupSubmit>{people.length ? `Invite ${people.length} ${people.length > 1 ? "people" : "person"}` : "Skip for now"}</SetupSubmit>
    </SetupScreen>
  );
}

function Swatches({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <fieldset className="flex justify-center gap-2 py-2">
      <legend className="sr-only">Workspace color</legend>
      {COLORS.map((color, index) => (
        <label key={color} style={{ backgroundColor: color }} className={cn("grid size-5 cursor-pointer place-items-center rounded-full text-brand-ink has-focus-visible:ring-2 has-focus-visible:ring-focus has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-surface")}>
          <input type="radio" name="color" aria-label={`Color ${index + 1}`} checked={value === color} onChange={() => onChange(color)} className="sr-only" />
          {value === color ? <Check aria-hidden className="size-3" /> : null}
        </label>
      ))}
    </fieldset>
  );
}
