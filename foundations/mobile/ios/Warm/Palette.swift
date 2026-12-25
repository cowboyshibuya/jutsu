import SwiftUI

// Shared semantic colors for light and dark appearances.

/// Warm: warm near-black and warm white, with one orange glow.
/// Nonisolated: SwiftUI resolves dynamic colours on its render thread while animating.
nonisolated extension Color {
    init(light: UInt32, dark: UInt32) {
        self.init(uiColor: UIColor { @Sendable traits in traits.userInterfaceStyle == .dark ? UIColor(hex: dark) : UIColor(hex: light) })
    }
    static let page = Color(light: 0xFBFAF8, dark: 0x050403)
    static let surface = Color(light: 0xFFFFFF, dark: 0x171613)
    /// Fields and quiet buttons.
    static let well = Color(light: 0xF1EFEB, dark: 0x262420)
    /// The raised part of a segmented control.
    static let raised = Color(light: 0xFFFFFF, dark: 0x45413A)
    static let hairline = Color(light: 0xE9E6E0, dark: 0x2A2824)
    static let ink = Color(light: 0x12110F, dark: 0xF3F1ED)
    static let inkSoft = Color(light: 0x68655F, dark: 0xA3A099)
    /// Text on an ink button.
    static let onInk = Color(light: 0xFFFFFF, dark: 0x12110F)
    /// The glow's orange, dark enough for text on light.
    static let accent = Color(light: 0xB4560F, dark: 0xF39A4A)
    static let accentWash = Color(light: 0xFCEBDA, dark: 0x35220F)
    static let positive = Color(light: 0x1C7A3E, dark: 0x5FCB83)
    static let urgent = Color(light: 0xC2332F, dark: 0xFF8B7D)
}

nonisolated extension UIColor {
    convenience init(hex: UInt32) {
        self.init(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                  blue: CGFloat(hex & 0xFF) / 255, alpha: 1)
    }
}

/// Colours that tell kinds of things apart. The first eight stay distinguishable for colour-blind people in this order.
nonisolated enum Hue {
    static let blue = Color(light: 0x257DE0, dark: 0x338CED), orange = Color(light: 0xF47230, dark: 0xE76624)
    static let aqua = Color(light: 0x00B894, dark: 0x00A888), yellow = Color(light: 0xF2A600, dark: 0xD28E05)
    static let magenta = Color(light: 0xEE7FAC, dark: 0xE24D8B), green = Color(light: 0x008A17, dark: 0x0AAC23)
    static let violet = Color(light: 0x6A4CE2, dark: 0x9887EF), red = Color(light: 0xEC4647, dark: 0xEB6263)
    static let grey = Color(light: 0x8A8780, dark: 0x7C7972)
}

// MARK: Background

/// The dashboard's light: a warm glow from the top left, and a faint one from the top centre.
struct Glow: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var still
    var strength = 1.0
    @State private var breathing = false

    var body: some View {
        GeometryReader { g in
            let reach = hypot(g.size.width * 0.82, g.size.height)
            let dark = scheme == .dark
            ZStack {
                Color.page
                RadialGradient(colors: [dark ? .white.opacity(0.07) : .black.opacity(0.03), .clear],
                               center: UnitPoint(x: 0.5, y: -0.1), startRadius: 0, endRadius: reach * 0.4)
                RadialGradient(stops: [.init(color: warm(dark, 1), location: 0), .init(color: warm(dark, 0.55), location: 0.4), .init(color: warm(dark, 0), location: 1)],
                               center: UnitPoint(x: 0.18, y: 0), startRadius: 0, endRadius: reach * 0.56)
                    .scaleEffect(breathing ? 1.12 : 1, anchor: UnitPoint(x: 0.18, y: 0))
                    .opacity(breathing ? 1 : 0.82)
            }
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
        .onAppear {
            guard !still else { return }
            withAnimation(.easeInOut(duration: 7).repeatForever(autoreverses: true)) { breathing = true }
        }
    }

    private func warm(_ dark: Bool, _ part: Double) -> Color {
        Color(uiColor: UIColor(hex: dark ? 0xFF8030 : 0xFFB45F)).opacity((dark ? 0.30 : 0.34) * part * strength)
    }
}

struct Bar: View {
    let fraction: Double
    var height: CGFloat = 10
    var tint: Color = .ink
    var body: some View {
        GeometryReader { g in
            Capsule().fill(Color.well)
            Capsule().fill(tint).frame(width: max(height, g.size.width * min(max(fraction, 0), 1)))
        }
        .frame(height: height).accessibilityHidden(true)
    }
}
