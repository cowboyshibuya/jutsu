import transcript from "../../../public/audio/portrait.words.json";
import { voiceClock } from "../timeline";

const { at, end } = voiceClock(transcript, 0.6, []);
export const beats = { plan: at(["Plan"]), pick: at(["Pick"]), focus: at(["Focus"]) };
const fps = 30;
export default {
  id: "portrait",
  width: 1080,
  height: 1920,
  fps,
  durationInFrames: Math.ceil(end * fps),
  defaultProps: { qa: false, safeZones: false },
  stills: () => ({
    stack: Math.round((beats.pick + 0.65) * fps),
    selected: Math.round((beats.focus + 0.48) * fps),
  }),
};
