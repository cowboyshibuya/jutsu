// The score, camera and effects read the same clock.
export const beats = { open: 0, select: 1, settle: 2, end: 3 };
const fps = 60;
export default {
  id: "wide",
  width: 1920,
  height: 1080,
  fps,
  durationInFrames: beats.end * fps,
  defaultProps: { qa: false, safeZones: false },
  stills: () => ({
    list: Math.round((beats.select - 0.2) * fps),
    focus: Math.round((beats.settle + 0.5) * fps),
  }),
};
