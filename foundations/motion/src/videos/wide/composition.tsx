import { brand } from "../../brand";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { CameraRig } from "../../motion/components/camera-rig";
import { FlutedBackdrop } from "../../motion/components/fluted-backdrop";
import { ProductSurface } from "../../motion/components/product-surface";
import { typingSchedule, typedAt } from "../../motion/recipes/typed-text";
import { useTime } from "../../motion/hooks/time";
import { SfxTrack } from "../../motion/audio/mix";
import { LayoutProbe } from "../../qa/layout-probe";
import { Task, tasks } from "../../tasks";
import { beats } from "./video";

const title = `Today in ${brand.name}`;
const schedule = typingSchedule(title, beats.open, { cps: 32 });
export default function Wide({ qa, safeZones }: { qa?: boolean; safeZones?: boolean }) {
  const t = useTime();
  return (
    <FlutedBackdrop>
      <Audio src={staticFile("music.wav")} />
      <SfxTrack events={[{ kind: "toggle", t: beats.select }]} />
      <CameraRig
        t={t}
        keys={[
          { t: beats.open, x: 480, y: 380, scale: 0.9 },
          { t: beats.select, x: 480, y: 380, scale: 1.13 },
        ]}
      >
        <ProductSurface qa="tasks" style={{ width: 960 }} padding={44}>
          <div style={{ fontSize: 48, fontWeight: 700, paddingLeft: 48, height: 86 }}>
            {title.slice(0, typedAt(t, schedule))}
          </div>
          {tasks.map((_, i) => (
            <Task key={i} index={i} active={i === 1 && t >= beats.select} />
          ))}
        </ProductSurface>
      </CameraRig>
      <div
        data-qa="caption"
        style={{
          position: "absolute",
          top: 918,
          left: 0,
          right: 0,
          margin: "auto",
          width: "fit-content",
          fontSize: 54,
          fontWeight: 600,
          letterSpacing: -2,
        }}
      >
        {t < beats.select ? "Start with a plan" : "Choose one task to focus on"}
      </div>
      {safeZones && <AbsoluteFill style={{ border: "54px solid #00bbff44", borderInlineWidth: 96 }} />}
      {qa && <LayoutProbe />}
    </FlutedBackdrop>
  );
}
