---
name: ios-review
description: Review a native iOS interface for visual consistency, motion, Dynamic Type, accessibility, input handling and regressions.
---

# iOS Review

Read the scheme, deployment target and supported devices first. Use an isolated simulator or restore any changed preferences. Run the host build and relevant UI tests. For Warm, start with the gallery commands in the foundation guide.

- Compare light and dark screenshots at compact and regular widths. Check contrast on the glow, safe areas, readable amounts and wrapping at accessibility text sizes.
- Exercise empty, populated, loading and error states. Interrupt a transition and attempt duplicate saves.
- In a tray, type, go back, reopen, scroll and dismiss with the keyboard up. Check VoiceOver order, escape, focus return and an alternative to drag.
- Replay with Reduce Motion. Verify haptics on hardware before claiming they feel right.

For each issue give the device, settings, reproduction, observed result and smallest fix. Distinguish observed failures from untested risks. Preserve the host’s chosen style.

[Warm source and gallery](../../../foundations/mobile/ios/README.md)
