import { rng } from "../hooks/time";

/**
 * Typing with a human cadence: characters come in word-sized bursts, a little faster inside a
 * word, a short hold at spaces and punctuation, never a constant rate. The schedule is seeded, so
 * every render types identically. `typedAt` returns how many characters show at second `t`, and
 * when the last one lands (the caret then holds before the text is sent).
 */
export function typingSchedule(text: string, start: number, { cps = 22, seed = 7 } = {}) {
  const random = rng(seed);
  const times: number[] = [];
  let at = start;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const base = 1 / cps;
    // Inside a word: quick and slightly uneven. After a separator: a beat to find the next key.
    const pause = /[\s/.:{}-]/.test(text[i - 1] ?? "") ? base * (1.6 + random() * 1.4) : 0;
    at += base * (0.55 + random() * 0.7) + pause;
    times.push(at);
    if (char === "\n") at += 0.12;
  }
  return { times, end: times[times.length - 1] ?? start };
}

export function typedAt(t: number, schedule: { times: number[] }) {
  let count = 0;
  while (count < schedule.times.length && schedule.times[count] <= t) count += 1;
  return count;
}

/** A caret that blinks only while idle: solid while typing, 1.1 s blink when waiting. */
export function caretOn(t: number, lastKey: number) {
  const idle = t - lastKey;
  return idle < 0.45 || Math.floor((idle - 0.45) / 0.55) % 2 === 0;
}
