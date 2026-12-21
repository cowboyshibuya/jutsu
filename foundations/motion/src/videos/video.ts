import type { ComponentType } from "react";

/**
 * What a video folder declares about itself, in `src/videos/<id>/video.ts`: its id, size, frame
 * rate, length, props, and the still frames the checks render. `Root.tsx` and the scripts find
 * every folder that has one, so a video works locally without being committed: the repository
 * keeps the system (motion, recipes, checks, skill), each video can stay on the machine it was
 * made on. Keep `video.ts` free of components (the scripts load it under Bun, outside the
 * bundle); the component is `composition.tsx`'s default export.
 */
export type VideoMeta<P extends Record<string, unknown> = Record<string, unknown>> = {
  id: string;
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  defaultProps: P;
  stills: () => Record<string, number>;
};

export type VideoComponent = ComponentType<Record<string, unknown>>;
