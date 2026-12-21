import { expect, test } from "bun:test";
import { statSync } from "node:fs";
import { brand } from "../src/brand";

function requireAsset(path: string) {
  if (!statSync(path, { throwIfNoEntry: false })?.size) throw new Error("Missing asset: " + path);
}
test("sample soundtrack, artwork and font are installed", () => {
  for (const file of [
    "music.wav",
    "sfx/tick.wav",
    "sfx/toggle.wav",
    "audio/portrait.mp3",
    "brief.svg",
    brand.logo,
  ]) {
    requireAsset("public/" + file);
  }
  requireAsset("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2");
  expect(() => requireAsset("public/sfx/missing.wav")).toThrow("Missing asset");
  expect(() => requireAsset("public/missing.woff2")).toThrow("Missing asset");
});
