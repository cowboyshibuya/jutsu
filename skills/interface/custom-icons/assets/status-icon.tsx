/**
 * Status glyphs (from the beta): one ring that fills clockwise as work advances, then a solid
 * disc for the states that end it. Colour comes from the parent and always sits beside
 * the shape, never alone.
 */
type Shape = "dashed" | "ring" | "quarter" | "half" | "threeQuarter" | "paused" | "done" | "canceled";

const WEDGE: Partial<Record<Shape, string>> = {
  quarter: "M12 12V5a7 7 0 0 1 7 7z",
  half: "M12 12V5a7 7 0 0 1 0 14z",
  threeQuarter: "M12 12V5a7 7 0 1 1-7 7z",
};

const TASK: Record<string, Shape> = {
  backlog: "dashed",
  todo: "ring",
  in_progress: "half",
  in_review: "threeQuarter",
  done: "done",
  canceled: "canceled",
};

const PROJECT: Record<string, Shape> = {
  planned: "ring",
  in_progress: "half",
  paused: "paused",
  completed: "done",
  canceled: "canceled",
};

function Glyph({ shape }: { shape: Shape }) {
  if (shape === "done" || shape === "canceled") {
    return (
      <>
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <path
          d={shape === "done" ? "m7.5 12.3 3 3 6-6.6" : "m8.5 8.5 7 7M15.5 8.5l-7 7"}
          fill="none"
          stroke="var(--icon-surface, Canvas)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    );
  }
  return (
    <>
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray={shape === "dashed" ? "2.6 3.4" : undefined}
      />
      {WEDGE[shape] ? <path d={WEDGE[shape]} fill="currentColor" /> : null}
      {shape === "paused" ? (
        <path d="M10 9v6M14 9v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      ) : null}
    </>
  );
}

export function StatusIcon({
  status,
  kind = "task",
  className,
  label,
}: {
  status: string;
  kind?: "task" | "project";
  className?: string;
  label?: string;
}) {
  const states = kind === "task" ? TASK : PROJECT;
  return (
    <svg
      viewBox="0 0 24 24"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={!label}
      width={14}
      height={14}
      className={className}
    >
      <Glyph shape={Object.hasOwn(states, status) ? states[status] : "ring"} />
    </svg>
  );
}
