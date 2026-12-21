import { expect, test } from "bun:test";
import { cues } from "../src/motion/hooks/cue";
import { cameraAt } from "../src/motion/components/camera-rig";
import { typingSchedule, typedAt } from "../src/motion/recipes/typed-text";
import { inspectLayout } from "../src/qa/inspect";
import { STILLS } from "../src/videos/registry";
import portrait from "../src/videos/portrait/video";
import wide from "../src/videos/wide/video";
import recipes from "../src/videos/recipes/video";

const words = ["DÉJÀ", "vu.", "déjà", "vu"].map((text, i) => ({
  text,
  heard: text,
  startMs: i * 500,
  endMs: i * 500 + 250,
}));
test("timing follows the requested phrase, including repetitions and punctuation", () => {
  const { cue } = cues({ audio: "demo", words });
  expect(cue("deja vu", { nth: 2 })).toBe(1);
  expect(cue("déjà vu", { end: true, offset: 0.1 })).toBe(0.85);
  expect(() => cue("missing")).toThrow("not in");
  expect(() => cue("...")).toThrow("Empty cue");
  expect(() => cues({ audio: "demo", words: [] })).toThrow("Empty transcript");
});
test("typing is deterministic and camera settles on the next key", () => {
  const s = typingSchedule("Capture it", 1);
  expect(typingSchedule("Capture it", 1)).toEqual(s);
  expect(typedAt(s.end, s)).toBe(10);
  expect(typedAt(0, s)).toBe(0);
  const keys = [
    { t: 0, x: 0, y: 0, scale: 1 },
    { t: 1, x: 80, y: 50, scale: 2 },
  ];
  expect(cameraAt(1, keys).x).toBe(0);
  expect(cameraAt(3, keys).x).toBeCloseTo(80);
});
test("metadata discovers all examples and review frames stay inside each cut", () => {
  for (const meta of [portrait, wide, recipes]) {
    const frames = Object.values(STILLS[meta.id]());
    expect(frames.length).toBeGreaterThan(0);
    for (const frame of frames) {
      expect(Number.isInteger(frame)).toBe(true);
      expect(frame).toBeGreaterThanOrEqual(0);
      expect(frame).toBeLessThan(meta.durationInFrames);
    }
  }
});
const box = { name: "card", id: 0, parents: [], x: 80, y: 400, w: 200, h: 100, gap: 40, opacity: 1 };
test("readable frame rejects unsafe captions and missing probe output", () => {
  expect(inspectLayout([], portrait).problems).toHaveLength(1);
  expect(inspectLayout([{ ...box, x: 746 }], portrait).problems).toHaveLength(1);
  expect(inspectLayout([{ ...box, y: 960 }], wide).problems).toHaveLength(1);
});
test("overlap and 39px gap fail, 40px and nested content pass", () => {
  const other = { ...box, id: 1, name: "other" };
  for (const x of [80, 160, 319])
    expect(inspectLayout([box, { ...other, x }], portrait).problems).toHaveLength(1);
  expect(inspectLayout([box, { ...other, x: 320 }], portrait).problems).toEqual([]);
  expect(inspectLayout([box, { ...other, parents: [0] }], portrait).problems).toEqual([]);
});
