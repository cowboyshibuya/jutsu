import path from "node:path";
import { Glob } from "bun";
import type { VideoMeta } from "./video";

/**
 * Each video's still frames, for the scripts (`stills`, `layout`, `render`), from
 * every `src/videos/<id>/video.ts` on this machine. Loaded under Bun, so video.ts files stay free
 * of components.
 */
const files = [...new Glob("*/video.ts").scanSync(import.meta.dir)];
const metas = await Promise.all(
  files.map(async (file) => (await import(path.join(import.meta.dir, file))).default as VideoMeta),
);

export const STILLS: Record<string, () => Record<string, number>> = Object.fromEntries(
  metas.map((meta) => [meta.id, meta.stills]),
);
