# Warm for iOS

Warm is an optional SwiftUI direction for iPhone. The gallery compiles the same [six source files](Warm/) you can bring into another app. Everything runs locally with fictional trips. Closing the app discards the examples.

[Watch the walkthrough](Previews/Walkthrough.mp4) · [Patterns](Previews/Patterns.png) · [Money pad](Previews/MoneyPad.png) · [Dark palette](Previews/Palette.png)

## Install the mobile skills

With the Jutsu marketplace configured, run `codex plugin add mobile@jutsu` in your terminal or `/plugin install mobile@jutsu` in Claude Code. The six skills cover design, motion, interactions, trays, onboarding and review. For the gallery, open the repository checkout.

## Run the gallery

Open [WarmGallery.xcodeproj](WarmGallery.xcodeproj/) in Xcode, select WarmGallery and an iPhone simulator, then press Run. Use Product → Test for the UI checks. The project targets iOS 18 or later and uses Swift 6 with MainActor default isolation and a Swift 6.2 or newer compiler. The checked-in project needs no package downloads or signing team for Simulator.

From this directory, choose an installed simulator from `xcrun simctl list devices available` and substitute its name if needed.

```sh
xcodebuild -project WarmGallery.xcodeproj -scheme WarmGallery \
  -destination 'platform=iOS Simulator,name=iPhone 17' test
```

Edit [project.yml](project.yml) and run `xcodegen generate` here when changing target settings or file membership.

## Try the interactions

- **Patterns** lets you replay the empty state, open onboarding, or add a trip. Type a destination, continue, go back and save. Try dragging the tray handle or tapping outside with the keyboard up.
- **Money pad** accepts a two-decimal amount. Focus Note to fold the keypad, then tap the amount to return. Only the amount survives closing the tray.
- **Controls** includes a checkmark, filters, a loading button and repeatable slide confirmation.
- **Palette** shows paired colors. Use the sun or moon on any tab to switch appearance. Relaunch to follow the system again.

## Use Warm in an app

Copy the [Warm folder](Warm/) into the app target and check target membership. Leave Gallery and Tests in Jutsu. These are app-owned sources. Check for collisions with names such as Page, Row, Color.accent and Animation.morph first. Keep an existing theme unless the product calls for Warm.

```swift
import SwiftUI

struct Bookmarks: View {
    @State private var saved = false

    var body: some View {
        Page {
            PageTitle(title: Text("Reading")) {
                RoundButton(title: "Clear bookmark", symbol: "bookmark.slash") { saved = false }
            }
        } content: {
            Panel("This week") {
                Row(symbol: "book.fill", tint: Hue.orange, title: Text("Coastal walks")) {
                    Tick(done: saved, label: "Bookmark") { saved.toggle() }
                }
            }
        }
    }
}
```

For a smaller import, keep Palette, Components, EmptyState and Tray together. MoneyPad and Landing are optional. See the [gallery implementation](Gallery/Gallery.swift) for complete call sites.

## Direction

Use warm near-black and ivory for the canvas, then lift groups with surface, inset controls with well and selected pills with raised. Pair ink and onInk on the strongest action. Keep the amber glow behind the header. If changing the accent, tune the wash and both glow colors in [Palette.swift](Warm/Palette.swift) together. Preserve stable category colors across screens.

Use a bold native title, 16 pt page margins, 28 pt between sections and 26 pt card corners. Group related rows on one surface. Let a single 44 pt circular action sit beside the title. Page hides the navigation bar, so use the host navigation on detail screens.

## Motion and interaction

| State change | Implementation |
| --- | --- |
| Position or shape | [Components](Warm/Components.swift) shares a 0.42 s spring with 0.14 bounce across controls and trays |
| Press | Scale to 96% and dim to 75% with a 0.25 s spring |
| Empty list | [EmptyState](Warm/EmptyState.swift) fans cards with a 0.7 s spring, then floats over 2.8 s |
| Welcome | [Landing](Warm/Landing.swift) drifts two decorative rows in opposite directions |
| Edit | [Tray](Warm/Tray.swift) sizes one card to the current step, with a scrollable body and keyboard clearance |
| Amount | [MoneyPad](Warm/MoneyPad.swift) keeps partial input as text and folds keys row by row at 35 ms intervals |

Use [iOS review](../../../skills/mobile/ios-review/SKILL.md) before adoption. The tray assumes a single full-screen iPhone window. Review scene selection for multiwindow apps and add a draft policy before using it with destructive edits. Check haptics on hardware.

## Origin

Adapted from the local Bayti iOS checkout at 3e82a2c. Sources were Shared/Palette.swift, Bayti/Design/{Theme,Tray,EmptyState}.swift and Bayti/Features/{Account/Landing,MoneyPad}.swift. Product models, navigation, branding, accounts and persistence stay with the original app. The gallery supplies its own symbols, samples, state and currency. The adapted tray presents the card and page as siblings in a ZStack so the background can be hidden from accessibility independently. SwiftUI handles keyboard clearance. Segments switches to a vertical stack at accessibility sizes.
