import { continueRender, delayRender, cancelRender, registerRoot } from "remotion";
import { Root } from "./Root";

const handle = delayRender("Loading studio typography");
document.fonts
  .load('550 42px "Inter Variable"')
  .then((faces) => {
    if (!faces.length) throw new Error("Missing Inter Variable font");
    continueRender(handle);
  })
  .catch(cancelRender);

registerRoot(Root);
