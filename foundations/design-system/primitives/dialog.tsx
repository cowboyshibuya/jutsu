import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "../lib/utils";
import { CloseButton } from "./button";

export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;
export const DialogDescription = BaseDialog.Description;

/**
 * ModalShell — the one modal. Create, confirm, credential and destructive flows all use it.
 * Compose the inside with DialogHeader, DialogBody and DialogFooter, or pass a compact confirm
 * directly. ⌘↵ runs `onSubmitShortcut` when given.
 */
export function ModalShell({
  title,
  children,
  className,
  size = "md",
  placement = "center",
  closable = true,
  onSubmitShortcut,
  ...props
}: Omit<ComponentProps<typeof BaseDialog.Popup>, "title"> & {
  /** Always required: it names the dialog for screen readers even when no header shows it. */
  title: string;
  size?: "sm" | "md" | "lg";
  /** "top" pins it near the top of the screen so it doesn't jump as its content grows (the palette). */
  placement?: "center" | "top";
  /** Shows the close button. A dialog without one still closes with Escape and the backdrop. */
  closable?: boolean;
  onSubmitShortcut?: () => void;
  children: ReactNode;
}) {
  const onKeyDownCapture = (event: KeyboardEvent) => {
    if (!onSubmitShortcut || event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    onSubmitShortcut();
  };
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
      <BaseDialog.Popup
        onKeyDownCapture={onKeyDownCapture}
        className={cn(
          "fixed left-1/2 z-50 flex w-[calc(100%-2*var(--spacing-shell))] -translate-x-1/2 flex-col overflow-hidden",
          placement === "center" ? "top-1/2 max-h-[90dvh] -translate-y-1/2" : "top-[14dvh] max-h-[72dvh]",
          "rounded-card bg-raised shadow-dialog outline-none",
          "transition-[opacity,scale] duration-150 ease-out-quart data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[starting-style]:scale-98 data-[starting-style]:opacity-0",
          size === "sm" && "max-w-sm",
          size === "md" && "max-w-md",
          size === "lg" && "max-w-2xl",
          className,
        )}
        {...props}
      >
        <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
        {children}
        {closable ? <BaseDialog.Close render={<CloseButton className="absolute right-3 top-3" />} /> : null}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

/**
 * SheetShell — the one side sheet: a full-height panel on the right, inset like the page panel,
 * for looking at an item without leaving the page (peek). Opaque; Escape or the backdrop closes it.
 */
export function SheetShell({ title, children, className, ...props }: Omit<ComponentProps<typeof BaseDialog.Popup>, "title"> & { title: string; children: ReactNode }) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-scrim transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
      <BaseDialog.Popup
        // The sheet shows an item: its shortcuts (S, P, A…) work inside it.
        data-shortcuts=""
        className={cn(
          "fixed bottom-shell right-shell top-shell z-50 flex w-[min(56rem,calc(100vw-2*var(--spacing-shell)))] flex-col overflow-hidden",
          "rounded-card bg-raised shadow-dialog outline-none",
          "transition-[opacity,translate] duration-200 ease-out-quart data-[ending-style]:translate-x-6 data-[ending-style]:opacity-0 data-[starting-style]:translate-x-6 data-[starting-style]:opacity-0",
          className,
        )}
        {...props}
      >
        <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

export function DialogHeader({ title, meta, className }: { title: ReactNode; meta?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 border-b border-line-divider py-4 pl-4.5 pr-12", className)}>
      <h2 className="min-w-0 flex-1 truncate text-body font-medium text-ink">{title}</h2>
      {meta ? <span className="shrink-0 font-code text-meta text-ink-muted">{meta}</span> : null}
    </div>
  );
}

/** Scrolls on its own so the footer and its action never leave the screen. */
export function DialogBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4.5", className)}>{children}</div>;
}

export function DialogFooter({ leading, className, children }: { leading?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2 border-t border-line-divider bg-raised px-4.5 py-3.5", className)}>
      <div className="min-w-0 flex-1">{leading}</div>
      {children}
    </div>
  );
}
