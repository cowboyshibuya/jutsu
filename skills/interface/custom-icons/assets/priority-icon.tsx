type Priority = "none" | "low" | "medium" | "high" | "urgent";

/**
 * Priority glyphs (from the beta): three ascending bars, lit up to the level. Urgent breaks the
 * pattern on purpose, a filled square, so it never gets skimmed past in a column.
 */
const LIT: Record<Exclude<Priority, "urgent">, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3,
};
const BARS = [
  { x: 2, y: 12, height: 6 },
  { x: 8, y: 8, height: 10 },
  { x: 14, y: 4, height: 14 },
];

export function PriorityIcon({ priority, className }: { priority: Priority; className?: string }) {
  if (priority === "urgent") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden width={14} height={14} className={className}>
        <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
        <path d="M12 6.8v6.4" stroke="var(--icon-surface, Canvas)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="12" cy="17" r="1.4" fill="var(--icon-surface, Canvas)" />
      </svg>
    );
  }
  const level = LIT[priority] ?? LIT.none;
  return (
    <svg viewBox="0 0 20 20" aria-hidden width={14} height={14} className={className}>
      {BARS.map((bar, index) => (
        <rect
          key={bar.x}
          x={bar.x}
          y={bar.y}
          width={4}
          height={bar.height}
          rx={1.2}
          fill="currentColor"
          opacity={index < level ? 1 : 0.3}
        />
      ))}
    </svg>
  );
}
