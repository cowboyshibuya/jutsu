import { brand, reelTheme as theme } from "../../brand";
import { Calendar, File, Mail } from "lucide-react";
import { Stage } from "../../motion/components/stage";
import { SafeZones } from "../../motion/components/safe-zones";
import { Converge } from "../../motion/recipes/converge";
import { RowEmbed } from "../../motion/recipes/row-embed";
import { DocumentReveal } from "../../motion/recipes/document-reveal";
import { BrandLockup } from "../../motion/recipes/brand-lockup";
import { MotionThemeProvider } from "../../motion/theme/theme";
import { useTime } from "../../motion/hooks/time";
import { LayoutProbe } from "../../qa/layout-probe";
import { Task, tasks } from "../../tasks";

export default function Recipes({ qa, safeZones }: { qa?: boolean; safeZones?: boolean }) {
  const t = useTime();
  return (
    <MotionThemeProvider value={theme}>
      <Stage>
        {t < 3 ? (
          <Converge
            t={t}
            merge={1.2}
            hub={<span style={{ fontSize: 42 }}>{brand.name}</span>}
            sources={[
              { Icon: Mail, label: "Inbox", x: 230, at: 0 },
              { Icon: Calendar, label: "Calendar", x: 540, at: 0.12 },
              { Icon: File, label: "Brief", x: 850, at: 0.24 },
            ]}
          />
        ) : t < 6 ? (
          <RowEmbed
            t={t}
            start={3}
            layout={{ left: 160, top: 480, width: 740, rowHeight: 148, gap: 72 }}
            rows={tasks.map((_, i) => (
              <Task index={i} active={i === 1} key={i} />
            ))}
          />
        ) : t < 9 ? (
          <DocumentReveal
            t={t}
            start={6}
            src="brief.svg"
            page={{ w: 600, h: 800 }}
            width={680}
            top={300}
            blocks={[170, 285, 379, 473].map((y) => ({ x: 46, y, w: 485, h: 55 }))}
          />
        ) : (
          <BrandLockup t={t} start={9} free={11} cta={brand} />
        )}
        {safeZones && <SafeZones />}
        {qa && <LayoutProbe />}
      </Stage>
    </MotionThemeProvider>
  );
}
