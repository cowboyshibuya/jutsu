import { brand, portraitTheme as theme } from "../../brand";
import { Stage } from "../../motion/components/stage";
import { SafeZones } from "../../motion/components/safe-zones";
import { SpringStack, STACK_LANDINGS } from "../../motion/recipes/spring-stack";
import { MotionThemeProvider } from "../../motion/theme/theme";
import { useTime } from "../../motion/hooks/time";
import { VoiceTrack, SfxTrack } from "../../motion/audio/mix";
import { LayoutProbe } from "../../qa/layout-probe";
import { Task, tasks } from "../../tasks";
import { beats } from "./video";

export default function Portrait({ qa, safeZones }: { qa?: boolean; safeZones?: boolean }) {
  const t = useTime();
  return (
    <MotionThemeProvider value={theme}>
      <Stage>
        <VoiceTrack src="audio/portrait.mp3" />
        <SfxTrack events={STACK_LANDINGS.map((offset) => ({ t: beats.plan + offset, kind: "tick" }))} />
        <div
          data-qa="brand"
          style={{ position: "absolute", top: 250, left: 140, fontSize: 42, fontWeight: 700 }}
        >
          {brand.name}
        </div>
        <div
          style={{ position: "absolute", inset: 0, maskImage: "linear-gradient(black 58%, transparent 66%)" }}
        >
          <SpringStack
            t={t}
            start={beats.plan}
            top={460}
            height={148}
            gap={84}
            width={760}
            left={142}
            highlight={{ index: 1, at: beats.pick }}
            cards={tasks.map((_, i) => (
              <Task key={i} index={i} active={i === 1 && t >= beats.pick} />
            ))}
          />
        </div>
        <div
          data-qa="caption"
          style={{
            position: "absolute",
            top: 1320,
            left: 140,
            fontSize: 78,
            fontWeight: 650,
            letterSpacing: -3,
          }}
        >
          {t >= beats.focus ? "Focus." : t >= beats.pick ? "Pick a task." : "Plan your day."}
        </div>
        {safeZones && <SafeZones />}
        {qa && <LayoutProbe />}
      </Stage>
    </MotionThemeProvider>
  );
}
