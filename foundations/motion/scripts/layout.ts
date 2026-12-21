/**
 * The layout check: are the things on screen where they should be, apart from each other?
 *
 *   bun scripts/layout.ts <video-id>      → a table per still frame; exit 1 on any failure
 *
 * Renders each frame listed in `src/videos/registry.ts` with `qa: true`, so the composition mounts
 * `LayoutProbe` and prints every `[data-qa]` box. A box fails when it:
 *   - leaves the readable frame: vertical 1080 × 1920, x 40 to 940 and y 180 to 1500 (the
 *     platform covers below 1500); landscape, a 5 % margin on every side, or
 *   - overlaps another box, or sits closer to it than the larger of their gaps (40 px by default).
 * A box nested inside another is that box's content and is not compared with it. Boxes under 5 %
 * opacity are leaving or arriving and are skipped. A clean run is evidence of spacing, not of
 * taste: still look at the stills.
 */
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { webpackOverride } from "../remotion.config";
import { STILLS } from "../src/videos/registry";
import { inspectLayout } from "../src/qa/inspect";
import type { ProbedBox } from "../src/qa/layout-probe";

const id = process.argv[2];
if (!/^[a-zA-Z0-9_-]+$/.test(id ?? "")) throw new Error("Invalid video id");
const frames = id && Object.hasOwn(STILLS, id) ? STILLS[id] : undefined;
if (!id || !frames) throw new Error(`Usage: bun scripts/layout.ts <${Object.keys(STILLS).join("|")}>`);

const root = path.resolve(import.meta.dir, "..");
const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  webpackOverride,
  publicDir: path.join(root, "public"),
});
const inputProps = { qa: true };
const composition = await selectComposition({ serveUrl, id, inputProps });
if (!Object.keys(frames()).length) throw new Error("No review frames declared");
let failures = 0;
for (const [scene, frame] of Object.entries(frames())) {
  let boxes: ProbedBox[] = [];
  await renderStill({
    serveUrl,
    composition,
    frame,
    inputProps,
    output: path.join(root, "out/layout", id, `${scene}.png`),
    onBrowserLog: (log) => {
      if (log.text.startsWith("QA_LAYOUT ")) boxes = JSON.parse(log.text.slice("QA_LAYOUT ".length));
    },
  });
  const { problems } = inspectLayout(boxes, composition);
  failures += problems.length;
  console.log(`\n${scene} · frame ${frame} · ${boxes.length} boxes`);
  for (const box of boxes)
    console.log(
      `  ${box.name.padEnd(22)} x ${String(box.x).padStart(4)}  y ${String(box.y).padStart(4)}  ${box.w}×${box.h}`,
    );
  for (const problem of problems) console.log(`  ✗ ${problem}`);
  if (!problems.length) console.log("  ✓ aligned and apart");
}
console.log(failures ? `\n${failures} layout problem(s).` : "\nLayout check passed.");
process.exit(failures ? 1 : 0);
