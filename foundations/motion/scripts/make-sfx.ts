/**
 * Synthesises the two effects every video uses, deterministically, as 48 kHz mono WAV:
 * a soft toggle click (a filtered noise burst over two short tones) and a light wheel tick.
 *
 *   bun scripts/make-sfx.ts public/sfx
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const SR = 48000;
const out = process.argv[2] ?? "public/sfx";
mkdirSync(out, { recursive: true });

function rng(seed: number) {
  let s = seed >>> 0;
  // Two uniforms → one standard normal (Box–Muller).
  const u = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s + 1) / 4294967297;
  };
  return () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
}
const normal = rng(1);

const tone = (f: number, dur: number, decay: number, amp: number) =>
  Float64Array.from(
    { length: Math.round(dur * SR) },
    (_, i) => Math.sin((2 * Math.PI * f * i) / SR) * Math.exp(-i / SR / decay) * amp,
  );

function noise(dur: number, decay: number, amp: number) {
  const n = Float64Array.from({ length: Math.round(dur * SR) }, normal);
  // High-pass: subtract an 8-sample moving average.
  const hp = n.map((v, i) => {
    let sum = 0;
    for (let k = -4; k < 4; k += 1) sum += n[Math.min(n.length - 1, Math.max(0, i + k))];
    return v - sum / 8;
  });
  return hp.map((v, i) => v * Math.exp(-i / SR / decay) * amp);
}

function mix(...parts: Float64Array[]) {
  const o = new Float64Array(Math.max(...parts.map((p) => p.length)));
  for (const p of parts) p.forEach((v, i) => (o[i] += v));
  const peak = Math.max(...o.map(Math.abs));
  return o.map((v) => (v / peak) * 0.5);
}

function wav(samples: Float64Array) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(SR, 24);
  head.writeUInt32LE(SR * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

writeFileSync(
  path.join(out, "toggle.wav"),
  wav(mix(noise(0.04, 0.006, 0.5), tone(1800, 0.05, 0.01, 0.25), tone(900, 0.08, 0.02, 0.2))),
);
writeFileSync(path.join(out, "tick.wav"), wav(mix(noise(0.02, 0.003, 0.35), tone(2600, 0.02, 0.004, 0.15))));
console.log(`Wrote toggle.wav and tick.wav to ${out}`);
