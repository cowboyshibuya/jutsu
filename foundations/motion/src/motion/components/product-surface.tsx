import type { CSSProperties, ReactNode } from "react";

/**
 * The page a real component sits on. The app's panels, rows and cards are a few percent of white,
 * drawn for the app's near-black page (`--background`, #03050d). Put straight on a video's
 * backdrop they show what is behind them: gradients, glass ribs and grain run through the text
 * and the eye cannot settle. A ProductSurface gives them back their real context: an opaque sheet
 * of the app's own background, a hairline rim, a soft top light and layered shadows, floating on
 * the backdrop like a window. Real components go inside it, unchanged.
 *
 * Every real component in a video sits on one. Only drawn elements (text on the glass, logos,
 * lines) sit on the backdrop directly.
 */
export function ProductSurface({ children, padding = 0, radius = 28, style, qa }: {
  children: ReactNode;
  padding?: number;
  radius?: number;
  style?: CSSProperties;
  /** A name for the layout check. */
  qa?: string;
}) {
  return (
    <div
      data-qa={qa}
      style={{
        position: "relative",
        borderRadius: radius,
        padding,
        background: "linear-gradient(180deg, #0a0f20 0%, var(--background, #03050d) 120px)",
        border: "1px solid rgba(255,255,255,0.11)",
        boxShadow: [
          "inset 0 1px 0 rgba(255,255,255,0.09)",
          "0 1px 2px rgba(0,0,12,0.5)",
          "0 12px 28px rgba(0,0,12,0.45)",
          "0 40px 90px rgba(0,0,12,0.55)",
        ].join(", "),
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
