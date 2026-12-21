import { type ComponentType, type SVGProps } from "react";
import {
  ConversationGlyph,
  DateGlyph,
  DocumentGlyph,
  HomeGlyph,
  LabelGlyph,
  MemberGlyph,
  ProductGlyph,
  ProjectGlyph,
  TaskGlyph,
  ViewGlyph,
} from "./glyphs";

/**
 * One icon per entity, used wherever that entity appears: sidebar, breadcrumbs, palette, chips,
 * menus, pickers, empty states and create actions. Never pick another glyph for the same thing.
 * They are filled glyphs (`./glyphs.tsx`), solid with their detail cut out.
 * (A product shows its own mark when there is one; ProductIcon is for the generic case.)
 */
export type GlyphIcon = ComponentType<SVGProps<SVGSVGElement>>;

export const TaskIcon: GlyphIcon = TaskGlyph;
export const ProjectIcon: GlyphIcon = ProjectGlyph;
export const DocumentIcon: GlyphIcon = DocumentGlyph;
export const ConversationIcon: GlyphIcon = ConversationGlyph;
export const ProductIcon: GlyphIcon = ProductGlyph;
export const MemberIcon: GlyphIcon = MemberGlyph;
export const LabelIcon: GlyphIcon = LabelGlyph;
/** Every date: due, start, target, and the custom-date choice. */
export const DateIcon: GlyphIcon = DateGlyph;
export const HomeIcon: GlyphIcon = HomeGlyph;
/** A saved view of a list. */
export const ViewIcon: GlyphIcon = ViewGlyph;

export const ENTITY_ICON = {
  task: TaskIcon,
  project: ProjectIcon,
  document: DocumentIcon,
  conversation: ConversationIcon,
  product: ProductIcon,
  member: MemberIcon,
  label: LabelIcon,
  view: ViewIcon,
} satisfies Record<string, GlyphIcon>;

export type EntityKind = keyof typeof ENTITY_ICON;

export function EntityIcon({ type, ...props }: { type: EntityKind } & SVGProps<SVGSVGElement>) {
  const Icon = ENTITY_ICON[type];
  return <Icon {...props} />;
}
