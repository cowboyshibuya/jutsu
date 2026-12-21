import { type ReactNode, type SVGProps, useId } from "react";

/**
 * Filled action glyphs for menus: solid shapes with their detail cut out (the archive's slot,
 * the trash's ribs), drawn on Lucide's 24px grid so they sit beside its outline icons.
 * Use outline controls alongside filled actions and objects.
 */
type GlyphProps = SVGProps<SVGSVGElement>;

function Glyph({ children, ...props }: GlyphProps & { children: ReactNode }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      {children}
    </svg>
  );
}

/** A solid shape with strokes knocked out of it, so the menu's own surface shows through. */
function Knockout({ shape, cut, ...props }: GlyphProps & { shape: ReactNode; cut: ReactNode }) {
  const id = useId();
  return (
    <Glyph {...props}>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <g fill="white">{shape}</g>
        <g fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{cut}</g>
      </mask>
      <g mask={`url(#${id})`}>{shape}</g>
    </Glyph>
  );
}

export function ArchiveGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <rect x="2" y="3" width="20" height="6" rx="2" />
      <path fillRule="evenodd" d="M6 10.5h12a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18v-5A2.5 2.5 0 0 1 6 10.5ZM10 13a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2Z" />
    </Glyph>
  );
}

export function TrashGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <rect x="9" y="2" width="6" height="3.5" rx="1.25" />
      <rect x="3" y="4.5" width="18" height="2.75" rx="1.375" />
      <path fillRule="evenodd" d="M5.25 8.75h13.5l-.94 10.6A2.75 2.75 0 0 1 15.07 22H8.93a2.75 2.75 0 0 1-2.74-2.65ZM10 11.25a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Zm4 0a.9.9 0 0 0-.9.9v5.6a.9.9 0 0 0 1.8 0v-5.6a.9.9 0 0 0-.9-.9Z" />
    </Glyph>
  );
}

/** Copy: a solid sheet in front, the edge of the one behind it. */
export function CopyGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M6 2.5h6.5a3 3 0 0 1 3 3v1h-6a3 3 0 0 0-3 3v6h-.5a3 3 0 0 1-3-3V5.5a3 3 0 0 1 3-3Z" opacity="0.55" />
      <rect x="8.5" y="8" width="13" height="13.5" rx="3" />
    </Glyph>
  );
}

/** Open: a square with an arrow leaving it. */
export function OpenGlyph(props: GlyphProps) {
  return <Knockout {...props} shape={<rect x="2.5" y="2.5" width="19" height="19" rx="5" />} cut={<path d="M9.5 8.5h6v6M15.5 8.5l-7 7" />} />;
}

/** Open in a new tab: a square with a plus. */
export function NewTabGlyph(props: GlyphProps) {
  return <Knockout {...props} shape={<rect x="2.5" y="2.5" width="19" height="19" rx="5" />} cut={<path d="M12 8v8M8 12h8" />} />;
}

/** Open as a page: a sheet with its lines. */
export function PageGlyph(props: GlyphProps) {
  return (
    <Knockout
      {...props}
      shape={<path d="M7 2h6.6a2 2 0 0 1 1.4.6l4.4 4.4a2 2 0 0 1 .6 1.4V19a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" />}
      cut={<path d="M8.5 13h7M8.5 17h5" />}
    />
  );
}

/** Peek: a window with its right-hand panel filled. */
export function PeekGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path fillRule="evenodd" d="M7.5 2.5h9a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h5.5v-15Z" />
    </Glyph>
  );
}

/* ── Entities ──────────────────────────────────────────────────────────────────
   Filled object glyphs. Map them to domain concepts in the product. */

const ink = { fill: "black", stroke: "none" } as const;

/** Task: two stacked cards, the front one whole, the one behind showing as an L past a clear gap. */
export function TaskGlyph(props: GlyphProps) {
  const id = useId();
  return (
    <Glyph {...props}>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" />
        <rect x="0.75" y="6.75" width="16.5" height="16.5" rx="5.75" fill="black" />
      </mask>
      <rect x="8.5" y="2.5" width="13" height="13" rx="4" mask={`url(#${id})`} />
      <rect x="2.5" y="8.5" width="13" height="13" rx="4" />
    </Glyph>
  );
}

const cube = "M10.6 2.4a2.8 2.8 0 0 1 2.8 0l6.6 3.8a2.8 2.8 0 0 1 1.4 2.4v6.8a2.8 2.8 0 0 1-1.4 2.4l-6.6 3.8a2.8 2.8 0 0 1-2.8 0L4 17.8a2.8 2.8 0 0 1-1.4-2.4V8.6A2.8 2.8 0 0 1 4 6.2Z";

export function ProjectGlyph(props: GlyphProps) {
  return <Knockout {...props} shape={<path d={cube} />} cut={<path d="M3.2 7.4 12 12.3l8.8-4.9M12 12.3V22" strokeWidth="1.6" />} />;
}

export function ProductGlyph(props: GlyphProps) {
  return <Knockout {...props} shape={<path d={cube} />} cut={<path d="M3.2 7.4 12 12.3l8.8-4.9M12 12.3V22M7.4 4.6l9 5.1" strokeWidth="1.6" />} />;
}

export function DocumentGlyph(props: GlyphProps) {
  return (
    <Knockout
      {...props}
      shape={<path d="M7 2h5.8a2 2 0 0 1 1.4.6l5.2 5.2a2 2 0 0 1 .6 1.4V19a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" />}
      cut={<path d="M13.5 2.5V7a1.5 1.5 0 0 0 1.5 1.5h4.5M8.5 12.75h7M8.5 16.75h4.5" strokeWidth="1.75" />}
    />
  );
}

export function LabelGlyph(props: GlyphProps) {
  return (
    <Knockout
      {...props}
      shape={<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z" />}
      cut={<circle cx="7.5" cy="7.5" r="1.75" {...ink} />}
    />
  );
}

export function DateGlyph(props: GlyphProps) {
  return (
    <Knockout
      {...props}
      shape={
        <>
          <rect x="3" y="4" width="18" height="18" rx="4.5" />
          <rect x="6.75" y="1.75" width="2.5" height="5" rx="1.25" />
          <rect x="14.75" y="1.75" width="2.5" height="5" rx="1.25" />
        </>
      }
      cut={
        <>
          <path d="M3 10h18" strokeWidth="1.75" />
          <circle cx="8" cy="14" r="1.2" {...ink} />
          <circle cx="12" cy="14" r="1.2" {...ink} />
          <circle cx="16" cy="14" r="1.2" {...ink} />
          <circle cx="8" cy="18" r="1.2" {...ink} />
          <circle cx="12" cy="18" r="1.2" {...ink} />
        </>
      }
    />
  );
}

export function MemberGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <circle cx="12" cy="7.25" r="4.75" />
      <path d="M3.75 20.2c0-3.7 3.7-6.45 8.25-6.45s8.25 2.75 8.25 6.45a1.55 1.55 0 0 1-1.55 1.55H5.3a1.55 1.55 0 0 1-1.55-1.55Z" />
    </Glyph>
  );
}

export function ConversationGlyph(props: GlyphProps) {
  return <Knockout {...props} shape={<path d="M12 2.5a9.5 9.5 0 1 1-4.3 18l-4.1 1.2a1 1 0 0 1-1.24-1.24l1.2-4.1A9.5 9.5 0 0 1 12 2.5Z" />} cut={<path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.4" />} />;
}

export function HomeGlyph(props: GlyphProps) {
  return (
    <Knockout
      {...props}
      shape={<path d="M10.3 2.7a2.6 2.6 0 0 1 3.4 0l6.4 5.4a2.6 2.6 0 0 1 .9 2V19a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-8.9a2.6 2.6 0 0 1 .9-2Z" />}
      cut={<path d="M9.75 22v-4.25a2.25 2.25 0 0 1 4.5 0V22Z" {...ink} />}
    />
  );
}

/** Properties: two slider tracks, each with a solid knob. */
export function PropertiesGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <rect x="2.5" y="6" width="19" height="2.5" rx="1.25" opacity="0.45" />
      <rect x="2.5" y="15.5" width="19" height="2.5" rx="1.25" opacity="0.45" />
      <circle cx="8" cy="7.25" r="3.75" />
      <circle cx="16" cy="16.75" r="3.75" />
    </Glyph>
  );
}

/** Relations: a parent node joined to two children. */
export function RelationsGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M12 8v3.5M6.5 16v-2a2.5 2.5 0 0 1 2.5-2.5h6a2.5 2.5 0 0 1 2.5 2.5v2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
      <rect x="8.5" y="2" width="7" height="7" rx="2.25" />
      <rect x="3" y="15" width="7" height="7" rx="2.25" />
      <rect x="14" y="15" width="7" height="7" rx="2.25" />
    </Glyph>
  );
}

/** A saved view: a solid top layer over two fainter ones, ways of looking at the same work. */
export function ViewGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M12 3 20.5 7.5 12 12 3.5 7.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M3.5 12 12 16.5 20.5 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      <path d="M3.5 16.5 12 21 20.5 16.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
    </Glyph>
  );
}

/** Favorite: a solid five-point star with softly rounded points. */
export function StarGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path
        strokeLinejoin="round"
        stroke="currentColor"
        strokeWidth="1.5"
        d="M12 2.9a.8.8 0 0 1 .72.45l2.32 4.7 5.19.76a.8.8 0 0 1 .44 1.36l-3.75 3.66.88 5.17a.8.8 0 0 1-1.16.84L12 17.4l-4.64 2.44a.8.8 0 0 1-1.16-.84l.88-5.17-3.75-3.66a.8.8 0 0 1 .44-1.36l5.19-.76 2.32-4.7A.8.8 0 0 1 12 2.9Z"
      />
    </Glyph>
  );
}
