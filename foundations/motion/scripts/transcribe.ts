/**
 * Word timings for a video's voiceover.
 *
 *   bun scripts/transcribe.ts <video-id> [--language fr]
 *
 * Reads public/audio/<id>.mp3 and src/videos/<id>/script.txt (the text the voice reads), first
 * normalises the voice to peak at −3 dB in place, then runs whisper.cpp locally with word-level
 * timestamps and writes public/audio/<id>.words.json.
 *
 * Whisper hears numbers as digits and can misspell; the script is the truth for the words. Each
 * script word takes the time of the whisper word it aligns with; words whisper heard differently
 * ("2500" for "deux mille cinq cents") share the span of what it heard instead.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  transcribe,
  type Language,
  type WhisperModel,
} from "@remotion/install-whisper-cpp";

// 1.7.2 is the last release that builds with plain `make` (1.7.3 needs CMake) and the first that
// knows the turbo model's alignment heads, which word-level timestamps need.
const WHISPER_VERSION = "1.7.2";
const MODEL: WhisperModel = "large-v3-turbo";

const root = path.resolve(import.meta.dir, "..");
const whisperPath = path.join(root, "whisper.cpp");

export type Word = { text: string; startMs: number; endMs: number; heard: string | null };

const id = process.argv[2];
if (!/^[a-zA-Z0-9_-]+$/.test(id ?? "")) throw new Error("Invalid video id");
const languageFlag = process.argv.indexOf("--language");
const language = (languageFlag > 0 ? process.argv[languageFlag + 1] : "en") as Language;
/** The voice's loudest sample, in dB; effects are mixed under it. */
const PEAK_DB = -3;
if (!id) throw new Error("Usage: bun scripts/transcribe.ts <video-id>");

const audio = path.join(root, "public/audio", `${id}.mp3`);
const scriptFile = path.join(root, "src/videos", id, "script.txt");
for (const file of [audio, scriptFile])
  if (!existsSync(file)) throw new Error(`Missing ${path.relative(root, file)}`);

// Peak-normalise the voice so every video has the same loudness ceiling, and make it stereo: the
// renderer spreads a mono track over two channels 3 dB lower, so a mono voice would land 3 dB
// under the target. The channel is duplicated with `pan` (ffmpeg's own `-ac 2` upmix also loses
// 3 dB). ffmpeg reports the loudest sample on stderr; a stereo voice within 0.2 dB is left alone.
const probe = (args: string[]) => spawnSync("ffmpeg", ["-hide_banner", ...args], { encoding: "utf8" }).stderr;
const peak = Number(
  /max_volume:\s*(-?[\d.]+) dB/.exec(probe(["-i", audio, "-af", "volumedetect", "-f", "null", "-"]))?.[1],
);
if (!Number.isFinite(peak)) throw new Error(`Could not measure the peak of ${path.relative(root, audio)}`);
const mono = /Audio:[^\n]*\bmono\b/.test(probe(["-i", audio]));
if (mono || Math.abs(peak - PEAK_DB) > 0.2) {
  const normalised = `${audio}.tmp.mp3`;
  const filter = `${mono ? "pan=stereo|c0=c0|c1=c0," : ""}volume=${(PEAK_DB - peak).toFixed(2)}dB`;
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    audio,
    "-af",
    filter,
    "-c:a",
    "libmp3lame",
    "-b:a",
    "192k",
    normalised,
  ]);
  renameSync(normalised, audio);
  console.log(`Voice ${mono ? "mono → stereo, " : ""}peak ${peak} dB → ${PEAK_DB} dB`);
}

await installWhisperCpp({ to: whisperPath, version: WHISPER_VERSION, printOutput: true });
await downloadWhisperModel({ model: MODEL, folder: whisperPath, printOutput: true });

// whisper.cpp reads 16 kHz mono WAV only.
const tmp = path.join(root, "out/tmp");
mkdirSync(tmp, { recursive: true });
const wav = path.join(tmp, `${id}.wav`);
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-i",
  audio,
  "-ar",
  "16000",
  "-ac",
  "1",
  "-c:a",
  "pcm_s16le",
  wav,
]);

const result = await transcribe({
  inputPath: wav,
  whisperPath,
  whisperCppVersion: WHISPER_VERSION,
  model: MODEL,
  modelFolder: whisperPath,
  tokenLevelTimestamps: true,
  language,
  printOutput: false,
});
rmSync(wav);

// Tokens to words: a token that starts with a space opens a new word; special tokens ([_BEG_]) go.
type Heard = { text: string; startMs: number; endMs: number };
const heard: Heard[] = [];
for (const item of result.transcription) {
  for (const token of item.tokens) {
    if (/^\[_|^\[/.test(token.text)) continue;
    const startMs = token.offsets.from;
    const endMs = token.offsets.to;
    const last = heard[heard.length - 1];
    if (!last || token.text.startsWith(" ") || /^[-–]/.test(token.text)) {
      heard.push({ text: token.text.trim(), startMs, endMs });
    } else {
      last.text += token.text;
      last.endMs = endMs;
    }
  }
}
const heardWords = heard.filter((word) => normalize(word.text) !== "");

const script = readFileSync(scriptFile, "utf8")
  .split(/\s+/)
  .filter((word) => normalize(word) !== "");
if (!heardWords.length || !script.length) throw new Error("No recognized speech or empty script");
const words = align(script, heardWords);
const unmatched = words.filter((word) => word.heard === null).length;
if (unmatched)
  console.warn(
    "Review interpolated words before using cues:",
    words
      .filter((w) => !w.heard)
      .map((w) => w.text)
      .join(" "),
  );
if (words.some((w) => w.endMs <= w.startMs))
  console.warn("Zero-duration words detected. Check the recording and correct timings before rendering.");

writeFileSync(
  path.join(root, "public/audio", `${id}.words.json`),
  `${JSON.stringify({ audio: `audio/${id}.mp3`, model: MODEL, whisper: WHISPER_VERSION, words }, null, 1)}\n`,
);
console.log(
  `${id}: ${words.length} script words, ${heardWords.length} heard, ${unmatched} timed by interpolation.`,
);
console.log(heardWords.map((word) => word.text).join(" "));

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/** Levenshtein alignment of script words to heard words; unmatched runs share the heard span. */
function align(script: string[], heard: Heard[]): Word[] {
  const a = script.map(normalize);
  // Whisper writes small numbers as digits ("1." for "Un."); read them as the words a French script
  // uses. Other languages align on exact words only.
  const digits: Record<string, string> = {
    "1": "un",
    "2": "deux",
    "3": "trois",
    "4": "quatre",
    "5": "cinq",
    "6": "six",
    "7": "sept",
    "8": "huit",
    "12": "douze",
  };
  const b = heard.map((word) => {
    const key = normalize(word.text);
    return (language === "fr" ? digits[key] : undefined) ?? key;
  });
  const cost: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      cost[i][j] = Math.min(
        cost[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        cost[i - 1][j] + 1,
        cost[i][j - 1] + 1,
      );
    }
  }

  // Backtrack to pairs (script index -> heard index) for exact matches only.
  const match = new Map<number, number>();
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (cost[i][j] === cost[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      if (a[i - 1] === b[j - 1]) match.set(i - 1, j - 1);
      i -= 1;
      j -= 1;
    } else if (cost[i][j] === cost[i - 1][j] + 1) i -= 1;
    else j -= 1;
  }

  const out: Word[] = script.map((text, index) => {
    const at = match.get(index);
    return at === undefined
      ? { text, startMs: -1, endMs: -1, heard: null }
      : { text, startMs: heard[at].startMs, endMs: heard[at].endMs, heard: heard[at].text };
  });

  // A run of unmatched script words spans the gap between its matched neighbours, split evenly.
  for (let start = 0; start < out.length; start += 1) {
    if (out[start].heard !== null) continue;
    let end = start;
    while (end + 1 < out.length && out[end + 1].heard === null) end += 1;
    const from = start > 0 ? out[start - 1].endMs : (heard[0]?.startMs ?? 0);
    const to = end + 1 < out.length ? out[end + 1].startMs : (heard[heard.length - 1]?.endMs ?? from);
    const step = (to - from) / (end - start + 1);
    for (let k = start; k <= end; k += 1) {
      out[k].startMs = Math.round(from + step * (k - start));
      out[k].endMs = Math.round(from + step * (k - start + 1));
    }
    start = end;
  }
  return out;
}
