import { CircleAlert } from "lucide-react";
import { cloneElement, isValidElement, type AriaAttributes, type ReactNode, useId } from "react";
import { cn } from "../lib/utils";

/**
 * Field — label, control, then one line of hint or error. The error replaces the hint,
 * so a field never stacks two lines of secondary text.
 */
export function Field({
  label,
  hint,
  error,
  htmlFor,
  className,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  const labelId = useId();
  const feedbackId = useId();
  const control = isValidElement<AriaAttributes>(children) ? cloneElement(children, {
    "aria-describedby": [children.props["aria-describedby"], error || hint ? feedbackId : null].filter(Boolean).join(" ") || undefined,
    "aria-invalid": error ? true : children.props["aria-invalid"],
    "aria-labelledby": children.props["aria-labelledby"] ?? (htmlFor ? undefined : labelId),
  }) : children;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-label font-medium text-ink">{label}</label>
      ) : (
        <span id={labelId} className="text-label font-medium text-ink">{label}</span>
      )}
      {control}
      {error ? (
        <span id={feedbackId} role="alert" className="flex items-center gap-1 text-meta text-danger-ink">
          <CircleAlert aria-hidden className="size-3.5 shrink-0" />
          {error}
        </span>
      ) : hint ? (
        <span id={feedbackId} className="text-meta text-ink-muted">{hint}</span>
      ) : null}
    </div>
  );
}
