import { ChevronDown, ChevronLeft, PanelLeft } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@example/design-system/cn";
import { blurSwap } from "@example/design-system/motion";
import { EntityMark } from "@example/design-system/primitives/avatar";
import { Button } from "@example/design-system/primitives/button";
import { Kbd } from "@example/design-system/primitives/kbd";

/**
 * A screen before the app: sign-up, the account's first steps, a first workspace. The form sits
 * alone in the middle of a panel on the app's own frame. With a `preview`, the panel keeps to the
 * left half and what is being made takes shape beside it.
 */
export function SetupScreen({ logo, homeHref = "/", title, description, step, onBack, onSubmit, footer, preview, wide, children }: {
  logo: ReactNode;
  homeHref?: string;
  title: string;
  /** Only what the title and the fields cannot say. */
  description?: ReactNode;
  step?: { at: number; of: number };
  onBack?: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Who is signed in, and the way to be someone else. */
  footer?: ReactNode;
  preview?: ReactNode;
  /** Room for something wider than a field, such as code to copy. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid min-h-dvh bg-app p-shell", preview && "lg:grid-cols-2")}>
      <main className="flex min-w-0 flex-col items-center rounded-card bg-surface px-6 py-8 shadow-card">
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center">
          {onBack ? <Button variant="transparent" size="sm" leadingIcon={ChevronLeft} className="-ms-2 justify-self-start" onClick={onBack}>Back</Button> : <span />}
          <a href={homeHref} aria-label="Home" className="rounded-control p-1 text-ink-disabled outline-none hover:text-ink-muted focus-visible:ring-2 focus-visible:ring-focus [&_svg]:size-6">{logo}</a>
          {step ? <Steps {...step} /> : <span />}
        </div>
        {/* Keyed by its title, so each step arrives once and typing never replays it. */}
        <div key={title} className={cn("my-auto w-full py-10", wide ? "max-w-md" : "max-w-xs", step && "page-in")}>
          <h1 className="text-center text-title font-medium text-balance">{title}</h1>
          {description ? <p className="mt-2 text-center text-label text-balance text-ink-muted">{description}</p> : null}
          <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-3">{children}</form>
        </div>
        <footer className="flex min-h-7 max-w-full min-w-0 items-center gap-1 text-label text-ink-muted">{footer}</footer>
      </main>
      {/* Past the frame's inset, so the window's edge cuts it and not a margin. */}
      {preview ? <div data-setup-preview aria-hidden inert className="relative -me-shell -mb-shell overflow-hidden max-lg:hidden">{preview}</div> : null}
    </div>
  );
}

function Steps({ at, of }: { at: number; of: number }) {
  return (
    <span role="img" aria-label={`Step ${at} of ${of}`} className="flex gap-1 justify-self-end">
      {Array.from({ length: of }, (_, index) => <span key={index} className={cn("h-1 w-4 rounded-full transition-colors duration-300", index < at ? "bg-ink" : "bg-subtle")} />)}
    </span>
  );
}

/** The step's one filled button, with the key that presses it. */
export function SetupSubmit({ pending = false, disabled, children }: { pending?: boolean; disabled?: boolean; children: ReactNode }) {
  return (
    <Button type="submit" variant="brand" size="lg" className="w-full" loading={pending} disabled={disabled}>
      <span className="max-w-60 truncate">{children}</span>
      <Kbd aria-hidden className={cn("absolute end-2.5 max-md:hidden", disabled ? "text-ink-disabled" : "bg-brand-ink/15 text-brand-ink")}>return</Kbd>
    </Button>
  );
}

/** Text that isn't there yet. */
export const Bar = ({ className }: { className?: string }) => <span className={cn("block h-2 shrink-0 rounded-full bg-subtle", className)} />;
/** A mark or an icon that isn't there yet. */
export const Block = ({ className }: { className?: string }) => <span className={cn("block size-5 shrink-0 rounded-chip bg-subtle", className)} />;

export type Mark = { name: string; color: string; src?: string };
const NAV = ["w-24", "w-16", "w-10", "w-20"];

/**
 * The app, running off the window's edge. It starts as soft shapes, and each answer takes its real
 * place: the workspace's name and mark, then `navigation`, then `children`, the page this step is
 * about. `scene` names that page: change it to cross to another, keep it while the person types.
 * Draw the arrived parts with the product's own components, so the picture is the app they will open.
 */
export function AppPreview({ workspace, navigation, scene, children }: { workspace?: Mark; navigation?: ReactNode; scene: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div className="absolute top-1/6 right-0 bottom-0 left-12 flex overflow-hidden rounded-tl-card bg-app inset-ring inset-ring-line xl:left-20">
      <div className="flex w-44 shrink-0 flex-col gap-5 px-2.5 pt-3 xl:w-52">
        <span className="flex h-7 items-center gap-2 px-1.5 text-label font-medium text-ink">
          {workspace?.name ? (
            <>
              <EntityMark {...workspace} size="sm" />
              <span className="truncate">{workspace.name}</span>
              <ChevronDown className="size-3 shrink-0 text-ink-muted" />
            </>
          ) : <><Block /><Bar className="w-20" /></>}
        </span>
        <div className="flex flex-col gap-px">
          {NAV.map((width, index) => (
            <span key={width} className={cn("flex h-7 items-center gap-2 rounded-control px-2", index === 0 && !navigation && "bg-subtle")}><Block className="size-4" /><Bar className={width} /></span>
          ))}
        </div>
        {navigation ? <div className="page-in">{navigation}</div> : null}
      </div>
      <div className="relative mt-2 min-w-0 flex-1 rounded-tl-card bg-surface inset-ring inset-ring-line-divider">
        <AnimatePresence initial={false}>
          <motion.div
            key={scene}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: `blur(${blurSwap.blur}px)` }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: blurSwap.duration, ease: blurSwap.ease }}
            className="absolute inset-0 flex flex-col overflow-hidden"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The bar over the previewed page: where it is, in words once there are some. */
export function PreviewHead({ children }: { children?: ReactNode }) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line-divider px-3.5 text-label font-medium text-ink [&_svg]:size-3.5 [&_svg]:shrink-0">
      <PanelLeft className="text-ink-muted" />
      {children ?? <><Bar className="w-14" /><span className="text-ink-disabled">/</span><Bar className="w-20" /></>}
    </div>
  );
}

/** A list with nothing in it yet. */
export function EmptyScene() {
  return (
    <>
      <PreviewHead />
      <div className="p-1.5">
        {["w-40", "w-28", "w-48", "w-32", "w-44", "w-24", "w-36"].map((width) => (
          <span key={width} className="flex h-12 items-center gap-3 px-3"><Block className="size-4" /><Bar className={width} /><Bar className="ms-auto w-12" /></span>
        ))}
      </div>
    </>
  );
}

/** Chosen before it can be uploaded. Null once removed; undefined while untouched. */
export type Picked = { file: File; src: string } | null | undefined;

export function usePicked() {
  const [picked, setPicked] = useState<Picked>();
  useEffect(() => () => void (picked && URL.revokeObjectURL(picked.src)), [picked]);
  return [picked, setPicked] as const;
}

/** A logo or a face on one line: the picture as it will show, what it is, and the way to choose or remove it. */
export function PictureField({ label, picture, filled, limit = 2_000_000, onPick, onProblem }: {
  label: string;
  picture: ReactNode;
  filled: boolean;
  /** In bytes. Enforce the same limit on the server. */
  limit?: number;
  onPick: (picked: Exclude<Picked, undefined>) => void;
  onProblem: (problem: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const size = `${limit / 1_000_000} MB`;
  return (
    <div className="mb-4 flex items-center gap-3">
      {picture}
      <div className="min-w-0 flex-1">
        <p className="text-label font-medium text-ink">{label}</p>
        <p className="truncate text-meta text-ink-muted">PNG, JPEG or WebP, {size}</p>
      </div>
      <input
        ref={input}
        type="file"
        aria-label={label}
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          if (file.size > limit) return onProblem(`Use an image of at most ${size}.`);
          onPick({ file, src: URL.createObjectURL(file) });
        }}
      />
      {filled ? <Button size="sm" variant="danger-subtle" onClick={() => onPick(null)}>Remove</Button> : <Button size="sm" onClick={() => input.current?.click()}>Upload</Button>}
    </div>
  );
}
