# Motion foundation

A project-owned Remotion toolkit for narrated vertical videos and music-led landscape videos. The [product-video skill](../../skills/content/product-video/SKILL.md) covers production and review.

Run here or copy this directory into a new video workspace. For a clean copy, leave out node_modules, out, whisper.cpp and generated audio. Use Bun and FFmpeg. Remotion downloads its headless browser on first render unless already cached.

```sh
bun install --frozen-lockfile
bun run prepare:audio
bun run typecheck
bun test
bun run studio
```

| Composition | Inspect |
| --- | --- |
| portrait | A 30 fps narrated stack driven by cue phrases, with an entrance mask that protects the caption |
| wide | A 60 fps music-led announcement with one score clock, seeded typing and a camera moving over a fixed task list |
| recipes | A silent 12-second reference reel showing three seconds each of Converge, RowEmbed, DocumentReveal and BrandLockup |

These short fixtures demonstrate the mechanics. The fictional Tempo product uses original demo text and SVGs, Inter from Fontsource, a synthetic English test voice generated with eSpeak NG 1.0.2 (npm package, en-us, speed 155), a hand-timed transcript, generated effects and a three-note FFmpeg score. The three recorded phrases start at 0, 1.6 and 3.1 seconds. Keep the fixture transcript for offline tests. Replace the voice and score for production.

## Check and render

```sh
id=portrait
bun run layout "$id"
bun run stills "$id"
bun run stills "$id" --safe
bunx remotion still src/index.ts "$id" out/mid.png --frame=19
```

Review settled stills, safe zones and moving frames. Use frame 71 for the landscape push. The layout probe only sees marked boxes at declared frames. Check readability, clipping, brand fidelity and delivery-size pacing by eye. Then render and measure the encoded result.

```sh
bun run render "$id"
ffmpeg -i "out/$id.mp4" -af volumedetect -f null -
```

Review audio and picture together. The render command writes locally and can replace a previous render with the same ID. Archive approved takes before rerendering. No upload step runs.

## Adapt

1. Edit VIDEO.md and src/brand.ts. Change the project font import, loading check and asset test together. Override the visual choices of the relevant recipes and backdrop. Use real product components with frozen demo props in place of src/tasks.tsx.
2. Copy one folder under src/videos to a new ID of letters, digits, underscores or hyphens. Update the ID, data, assets, duration and review frames. Keep the ID unique. Root.tsx discovers video.ts and composition.tsx pairs automatically.
3. For narration put a copy of the voice in public/audio/ID.mp3 and the exact spoken text under src/videos/ID/script.txt. Use `bun run transcribe ID --language en` with the correct language. It normalizes the audio in place and may install whisper.cpp 1.7.2 and download large-v3-turbo (about 1.5 GB). Review the generated timings against the recording. Correct missed words, especially at the end. For music use one beat table and regenerate the soundtrack when changing the score.
4. Keep qa and safeZones props. Mark separate elements with data-qa, then add named settled frames and the busiest transitions to the review. Repeat the checks above. Keep private recordings outside shared Git history.

## Existing studio

Install only the missing groups. Each JSON under [r/](r/) is a shadcn registry item. Inspect the targets and compare local modifications before adding one. Install from the same directory as the video's package.json. Use the pinned Remotion version across the host and all @remotion packages. This example uses 4.0.547.

| Item | Files and responsibilities |
| --- | --- |
| motion-core | Frame timing, seeded randomness, spring and cue helpers, theme provider, crimson, night and amber night themes |
| motion-components | CameraRig, FlutedBackdrop, ProductSurface, Stage, SafeZones, Headline, GlassCard, Dial, Wheel, Toggle and PerspectiveList |
| motion-recipes | Converge, RowEmbed, SpringStack, DocumentReveal, BrandLockup and typed input |
| motion-audio | Project sound map, timed effects, voice track and deterministic tick and toggle generator |
| motion-studio | All four groups, voice clock, layout probe, geometry checks, transcription, stills and H.264 rendering scripts |

The studio scripts expect a Bun project with a webpack override in remotion.config.ts, src/index.ts registering the root, a public directory and a named STILLS export in src/videos/registry.ts. This example supplies these. Keep composition metadata importable without a browser. Supply a MotionThemeProvider for themed elements. The preset coordinates and lockup assume 1080 × 1920. Use the landscape example for 1920 × 1080. Adapt fixed geometry and check the new boundaries before introducing a third format.

## Maintenance

Edit the source in src/ or scripts/, update registry.json if the file list changes, then run these from the Jutsu root.

```sh
node foundations/motion/build.mjs
node foundations/ui/scripts/build-registry.mjs
```

Commit generated r/ files with source changes. FOUNDATION_URL overrides the registry dependency base, including the final /r segment. For local shadcn tests serve a temporary build with the URL pointing to that copy.

## Origin and adaptations

Extracted from the approved Tomcabs main video workspace and product video skill, revision f6c07e04, video change 680b384f. The original [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) shot names are retained in the [recipe notes](../../skills/content/product-video/references/recipes.md). Verify upstream terms and any custom asset rights before redistribution.

The reusable version takes closing copy and artwork as inputs, supplies effects through a project map and keeps product data and publishing outside the foundation. The geometry check rejects an empty probe, distinguishes actual nested elements from overlapping siblings and reserves the full portrait overlay. Transcription warns about uncertain timing. Replace sample branding and demo audio in the consuming project. No production recordings, proprietary UI, customer data or storage credentials are required.
