/**
 * Cues from the voice. A transcript is the script's words with when each is spoken
 * (`scripts/transcribe.ts` writes it). `cue("chiffres,")` is the second that word starts; an
 * offset nudges the beat around the word. A phrase that is not in the script throws, so a changed
 * voice breaks the build instead of drifting out of sync.
 */

export type Word = { text: string; startMs: number; endMs: number; heard: string | null };
export type Transcript = { audio: string; words: Word[] };

const normalize = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export type CueOptions = {
  /** Which occurrence of the phrase, from 1. */
  nth?: number;
  /** The phrase's last word ending, instead of its first word starting. */
  end?: boolean;
  /** Seconds added to the word time. */
  offset?: number;
};

export function cues(transcript: Transcript) {
  if (!transcript.words.length) throw new Error("Empty transcript");
  const words = transcript.words.map((word) => ({ ...word, key: normalize(word.text) }));

  function cue(phrase: string, options: CueOptions = {}) {
    const keys = phrase.split(/\s+/).map(normalize).filter(Boolean);
    if (!keys.length) throw new Error("Empty cue");
    const nth = options.nth ?? 1;
    let seen = 0;
    for (let i = 0; i + keys.length <= words.length; i += 1) {
      if (keys.every((key, k) => words[i + k].key === key)) {
        seen += 1;
        if (seen === nth) {
          const ms = options.end ? words[i + keys.length - 1].endMs : words[i].startMs;
          return ms / 1000 + (options.offset ?? 0);
        }
      }
    }
    throw new Error(`Cue "${phrase}" (occurrence ${nth}) is not in the voiceover script.`);
  }

  return {
    cue,
    /** Seconds when the last word ends. */
    end: words[words.length - 1].endMs / 1000,
  };
}

/** One cue: `useCue(words, "chiffres,")` is the second that word is spoken. */
export function useCue(transcript: Transcript, phrase: string, options?: CueOptions) {
  return cues(transcript).cue(phrase, options);
}
