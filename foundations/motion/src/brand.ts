import { amberNightKeynote } from "./motion/theme/amber-night-keynote";
import { nightKeynote } from "./motion/theme/night-keynote";

const font = { sans: "Inter Variable", mono: "monospace" };
export const brand = {
  name: "Tempo",
  logo: "tempo.svg",
  headline: "Plan your next sprint",
  url: "tempo.example",
  offer: "Try the demo",
  footnote: "Fictional product",
};
export const portraitTheme = { ...amberNightKeynote, font };
export const reelTheme = { ...nightKeynote, font };
