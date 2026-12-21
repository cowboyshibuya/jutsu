/**
 * Stills of the busiest frame of each scene, for review before a full render.
 *
 *   bun scripts/stills.ts <video-id> [--safe]     → out/stills/<id>/<scene>.png
 *
 * `--safe` overlays the areas the platform's interface covers (the composition receives
 * `safeZones: true`), to check no important text sits under them. The project provides
 * `src/videos/registry.ts` (each video's busiest frames) and `remotion.config.ts`
 * (`webpackOverride`).
 */
import { rmSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { webpackOverride } from "../remotion.config";
import { STILLS } from "../src/videos/registry";

const id = process.argv[2];
if (!/^[a-zA-Z0-9_-]+$/.test(id ?? "")) throw new Error("Invalid video id");
const safe = process.argv.includes("--safe");
const inputProps = safe ? { safeZones: true } : {};
const frames = id && Object.hasOwn(STILLS, id) ? STILLS[id] : undefined;
if (!id || !frames) throw new Error(`Usage: bun scripts/stills.ts <${Object.keys(STILLS).join("|")}>`);

const root = path.resolve(import.meta.dir, "..");
const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  webpackOverride,
  publicDir: path.join(root, "public"),
});
const composition = await selectComposition({ serveUrl, id, inputProps });

// Start from an empty folder, so stills of a removed beat never linger beside the new ones.
const folder = path.join(root, "out/stills", safe ? `${id}-safe` : id);
rmSync(folder, { recursive: true, force: true });

for (const [scene, frame] of Object.entries(frames())) {
  const output = path.join(folder, `${scene}.png`);
  await renderStill({ serveUrl, composition, frame, output, inputProps });
  console.log(`${scene.padEnd(12)} frame ${String(frame).padStart(4)}  ${path.relative(root, output)}`);
}
