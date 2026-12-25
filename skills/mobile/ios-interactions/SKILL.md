---
name: ios-interactions
description: Build native iOS touch interactions, loading buttons, slide confirmation, segmented controls or a folding numeric keypad in SwiftUI.
---

# iOS Interactions

Choose the smallest control in Components.swift. Keep selection and submission state in the caller. Use a Tick for reversible completion, a BigButton for submission and SlideButton only when an intentional gesture earns the extra effort. Give gestures a named accessibility action and a visible alternative when needed.

Use 44 pt hit areas even for small glyphs. Disable repeat submission while busy and restore the original label on failure. Pair haptics with a visible result.

For two-decimal amounts, keep AmountEntry as text through partial input. Pass currency and a FocusState binding into MoneyPad. Focus the note to fold the keypad, then tap the amount to return. Check the accessibility tree after the fold. Clipping and zero height can leave invisible keys reachable. Verify comma locales, deletion, disabled save, hardware keyboard and interrupted drag. See CostPad in Gallery.swift.

[Warm source and gallery](../../../foundations/mobile/ios/README.md)
