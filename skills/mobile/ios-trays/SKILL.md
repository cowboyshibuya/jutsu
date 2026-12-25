---
name: ios-trays
description: Build or debug a floating, content-sized iOS tray with multiple steps, keyboard handling, drag dismissal and modal focus.
---

# iOS Trays

Prefer a system sheet when standard detents fit. For a content-sized card, follow Tray.swift and the gallery’s trip flow. Attach `.tray($step)` once to the full-screen host. Bind an optional Identifiable enum with a stable id per step. Keep drafts above the presenter so changing steps preserves input.

Put TrayHeader above TrayScroll and use a back action to switch steps. Use the closeTray environment action inside the card. Reserve drag dismissal for the handle so scrolling and sliders remain independent. Decide whether a dirty draft needs confirmation before enabling dismissal.

Test back, close, VoiceOver escape, short and long drags, keyboard changes and oversized content. The first backdrop tap with a keyboard up should only hide it. Confirm the page behind stays still. Review window selection before multi-scene use.

[Warm source and gallery](../../../foundations/mobile/ios/README.md)
