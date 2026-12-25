---
name: ios-motion
description: Implement or tune native SwiftUI springs, matched selection, press feedback, animated empty states and reduced motion.
---

# iOS Motion

Identify the state change and keep the previous and next view identities stable. Scope animation to that value. Replay only on a deliberate new presentation.

Use the Warm examples as starting values.

- Move or reshape with `.morph` (0.42 s, bounce 0.14). Segments shares one matched capsule across options.
- Use `.buttonStyle(.press)` for a 0.96 scale and 0.75 opacity with a 0.25 s spring. Keep the hit area fixed.
- For a genuinely empty screen, EmptyState fans cards once after 80 ms, then floats slowly. Keep continuous decorative motion outside the reading path.
- Tie sensory feedback to a changed selection or completed action. Avoid feedback for a rejected press.

Read accessibilityReduceMotion. Replace travel with a cut or short fade and stop repeating effects. Check interrupted taps, rapid reversal, repeated presentation and a state update unrelated to the animation. Compare the gallery replay and Controls tab.

[Warm source and gallery](../../../foundations/mobile/ios/README.md)
