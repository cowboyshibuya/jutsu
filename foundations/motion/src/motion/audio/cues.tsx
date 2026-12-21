import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

/** Map the effects used by a scene to the project's licensed public files. */
export type SoundMap = Partial<
  Record<"whoosh" | "impact" | "drop" | "chime" | "paper" | "key" | "enter" | "pop", string>
>;

export type SfxCue = {
  /** Second the sound starts, from a voice cue plus an offset, never a bare number. */
  t: number;
  sound: keyof SoundMap;
  /** Under the voice (which peaks at −3 dB): 0.25 to 0.45. */
  volume: number;
  /** How long it may play, in seconds (default 1.6). */
  seconds?: number;
};

/** Every effect of a video from one table, each on the motion it voices. */
export function SfxCues({ cues, sounds }: { cues: SfxCue[]; sounds: SoundMap }) {
  const { fps } = useVideoConfig();
  for (const { sound } of cues) if (!sounds[sound]) throw new Error(`Missing effect: ${sound}`);
  return (
    <>
      {cues.map((cue, index) => (
        <Sequence
          key={index}
          from={Math.round(cue.t * fps)}
          durationInFrames={Math.round((cue.seconds ?? 1.6) * fps)}
          layout="none"
        >
          <Audio src={staticFile(sounds[cue.sound]!)} volume={cue.volume} />
        </Sequence>
      ))}
    </>
  );
}
