import { execFileSync } from "node:child_process";
import { beats } from "../src/videos/wide/video";

// A short original three-note score. Each note has a soft attack and a long decay.
const tones = [beats.open, beats.select, beats.settle].map((at, i) => {
  const time = "(t-" + at + ")";
  const phase = "(2*PI*" + [220, 329.63, 440][i] + "*" + time + ")";
  return `0.90*between(t,${at},${beats.end})*(1-exp(-80*${time}))*exp(-6.2*${time})*(sin${phase}+0.21*sin(2*${phase}))`;
});
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-f",
  "lavfi",
  "-i",
  "aevalsrc=" + tones.join("+").replaceAll(",", "\\,") + ":s=48000:d=" + beats.end,
  "-af",
  "afade=t=out:st=" + (beats.end - 0.25) + ":d=0.25",
  "public/music.wav",
]);
