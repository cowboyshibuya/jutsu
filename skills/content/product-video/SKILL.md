---
name: product-video
description: Create, storyboard, render or review a Remotion product video, launch announcement, feature demo, tutorial or short using a voice-led vertical or music-led landscape workflow. Includes transcript timing, shot recipes, sound design and layout checks. Use for video work, not app UI animation.
---

# Product video

Read the project's VIDEO.md, local video skill and package scripts first. Preserve its voice, product claims, visual identity, asset policy and approval process. Use this workflow for gaps. Keep the final render local unless the user authorizes delivery. A review request only needs the relevant checks.

## Set up

Use the project’s Remotion studio. For a new one, copy [foundations/motion](../../../foundations/motion/README.md) from a clean Jutsu checkout into a new directory. Inside it run `bun install --frozen-lockfile` and `bun run prepare:audio`. For an existing studio compare the needed files and keep local equivalents.

## From brief to cut

1. Identify the audience, channel, one takeaway, call to action, length and sources. Verify release status and every claim against the product. Label illustrative figures. Choose a [format](references/formats.md).
2. Write the script or captions in the project's language. Keep the audience's vocabulary. Use one idea per beat and less text on screen than in the voice. Check pronunciation of names, numbers and abbreviations. Use an approved recording or confirm budget before paid generation. Never silently regenerate a take.
3. Choose one clock. For narration, put the spoken text in `src/videos/<id>/script.txt` and a working copy of the recording in `public/audio/<id>.mp3`. Run `bun run transcribe <id> --language <code>`. This normalizes in place and may install whisper.cpp and download a model. Inspect the resulting words, especially mismatches and interpolated timestamps. Correct bad audio at the source. Import the transcript into `voiceClock` and cue phrases with `at(["phrase", {nth: 2}])`. For music, drive camera keys, sounds and landings from one seconds table. Skip transcription.
4. Before coding, make a beat sheet with columns for cue, point, [recipe](references/recipes.md), real component, copy and [sound](references/sound.md). Remove beats without a purpose. Avoid repeating a hero move in consecutive scenes.
5. Under `src/videos/<id>/`, declare metadata, default props, length and named review frames in `video.ts`. Export the component as default from `composition.tsx`. Keep metadata loadable under Bun. Separate data and beats as the edit grows. Follow the motion examples for registration.
6. Render real product components with pinned demo props, locale and dates on an opaque ProductSurface. Use actual document renders. Keep brand assets and product adapters local. Animate a wrapper or camera with frame-derived values. Use seeded randomness, clamped easing and the named springs. Avoid timers, CSS transitions, live requests and wall-clock data.
7. Mark each independent readable box with `data-qa` when settled. Mount LayoutProbe for `qa` and a safe overlay for `safeZones`. Leave 40 px between independent items. Review both in-motion and settled frames using the [review checklist](references/review.md).

## Verify and deliver

Run from the studio, adapting names to the host project's scripts. Repeat the affected checks after edits.

```sh
bun run typecheck
bun run layout "$id"
bun run stills "$id"
bun run stills "$id" --safe
# Sample a frame during travel, merge or collapse.
bunx remotion still src/index.ts "$id" out/mid.png --frame="$frame"
```

Resolve layout failures and visually review the frames before rendering. Then run `bun run render "$id"` and measure the result with `ffmpeg -i "out/$id.mp4" -af volumedetect -f null -`. Inspect frames decoded from the MP4. Review playback at delivery size with sound when possible.

Report duration, local path, claim sources, layout result, frames reviewed, audio peak and any missing playback checks. Distinguish readiness for review from approval to publish. Keep project-specific corrections in VIDEO.md. Preserve reusable fixes with a regression case.
