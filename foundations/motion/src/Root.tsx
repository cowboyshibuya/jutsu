import "./styles.css";
import { Composition } from "remotion";
import type { VideoComponent, VideoMeta } from "./videos/video";

// Every folder under src/videos with a video.ts and a composition.tsx, found at bundle time
// (webpack's require.context must stay a literal call). A video kept only on this machine
// registers itself the same way as a committed one.
const metas = require.context("./videos", true, /^\.\/[^/]+\/video\.ts$/);
const compositions = require.context("./videos", true, /^\.\/[^/]+\/composition\.tsx$/);

const videos = metas.keys().flatMap((key) => {
  const folder = key.replace(/\/video\.ts$/, "");
  const compositionKey = `${folder}/composition.tsx`;
  if (!compositions.keys().includes(compositionKey)) return [];
  return [
    {
      meta: (metas(key) as { default: VideoMeta }).default,
      component: (compositions(compositionKey) as { default: VideoComponent }).default,
    },
  ];
});

/** Every video: one composition, its props the video's data file, its length from its beats. */
export function Root() {
  return (
    <>
      {videos.map(({ meta, component }) => (
        <Composition
          key={meta.id}
          id={meta.id}
          component={component}
          defaultProps={meta.defaultProps}
          durationInFrames={meta.durationInFrames}
          fps={meta.fps}
          width={meta.width}
          height={meta.height}
        />
      ))}
    </>
  );
}
