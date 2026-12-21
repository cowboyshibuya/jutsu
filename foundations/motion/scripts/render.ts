/**
 * The finished video: composition dimensions and frame rate, H.264 with AAC audio.
 *
 *   bun scripts/render.ts <video-id>      → out/<id>.mp4
 *
 * The render stays local.
 */
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { webpackOverride } from "../remotion.config";
import { STILLS } from "../src/videos/registry";

const id = process.argv[2];
if (!/^[a-zA-Z0-9_-]+$/.test(id ?? "")) throw new Error("Invalid video id");
if (!id || !Object.hasOwn(STILLS, id))
  throw new Error(`Usage: bun scripts/render.ts <${Object.keys(STILLS).join("|")}>`);

const root = path.resolve(import.meta.dir, "..");
const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  webpackOverride,
  publicDir: path.join(root, "public"),
});
const composition = await selectComposition({ serveUrl, id });
const outputLocation = path.join(root, "out", `${id}.mp4`);

let last = -1;
await renderMedia({
  serveUrl,
  composition,
  codec: "h264",
  audioCodec: "aac",
  crf: 16,
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  jpegQuality: 95,
  outputLocation,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 100);
    if (pct % 10 === 0 && pct !== last) console.log(`${id}: ${(last = pct)}%`);
  },
});
console.log(path.relative(root, outputLocation));
