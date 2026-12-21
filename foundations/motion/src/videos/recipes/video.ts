// A silent inspection reel. Scrub one three-second shot at a time.
export default {
  id: "recipes",
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 360,
  defaultProps: { qa: false, safeZones: false },
  stills: () => ({ sources: 26, rows: 165, document: 260, lockup: 355 }),
};
