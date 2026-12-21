import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

/**
 * The sound of a video: the voice, and short effects mixed under it. The voice file is already
 * normalised to peak at −3 dB by `scripts/transcribe.ts`, so it plays at full volume.
 */

export type SfxKind = "toggle" | "tick";
export type SfxEvent = { t: number; kind: SfxKind };

/** Where the effects live under `public/`, installed with the foundation. */
const SOUNDS: Record<SfxKind, string> = { toggle: "sfx/toggle.wav", tick: "sfx/tick.wav" };

export function VoiceTrack({ src }: { src: string }) {
  return <Audio src={staticFile(src)} />;
}

/** Each effect starts on its frame; `volume` keeps them under the voice. */
export function SfxTrack({ events, volume = 0.45 }: { events: SfxEvent[]; volume?: number }) {
  const { fps } = useVideoConfig();
  return (
    <>
      {events.map((event, index) => (
        <Sequence key={`${event.kind}-${index}`} from={Math.round(event.t * fps)} durationInFrames={Math.round(fps * 0.25)} layout="none">
          <Audio src={staticFile(SOUNDS[event.kind])} volume={volume} />
        </Sequence>
      ))}
    </>
  );
}
