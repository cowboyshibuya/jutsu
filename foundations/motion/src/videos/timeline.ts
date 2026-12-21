import type { HeadlineBlock } from "../motion/components/headline";
import { cues, type CueOptions, type Transcript } from "../motion/hooks/cue";

/** A cue as a data file writes it: a phrase of the script and its options. */
export type Cue = readonly [phrase: string, options?: CueOptions];

/** A headline block as a data file writes it: null `a` starts on frame 0, null `b` runs to the end. */
export type HeadSpec = { a: Cue | null; b: Cue | null; title: string; lines: [Cue | null, string][] };

/**
 * A video's clock from its voice: `at(cue)` in seconds, `end` (the last word plus the tail), and the
 * headline blocks resolved from their cues. Shared by narrated videos, so a beat is always a
 * word of the script.
 */
export function voiceClock(transcript: Transcript, tail: number, heads: HeadSpec[]) {
  const { cue, end: spoken } = cues(transcript);
  const end = spoken + tail;
  const at = (c: Cue) => cue(c[0], c[1]);
  return {
    at,
    end,
    heads: heads.map((head) => ({
      a: head.a ? at(head.a) : 0,
      b: head.b ? at(head.b) : end,
      title: head.title,
      lines: head.lines.map(([c, text]) => [c ? at(c) : -1, text] as [number, string]),
    })) as HeadlineBlock[],
  };
}
