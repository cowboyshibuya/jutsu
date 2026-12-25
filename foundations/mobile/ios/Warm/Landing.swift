import SwiftUI

/// The first screens: a glimpse of the product drifting past, a few words, and one thing to do.
struct Landing<Actions: View>: View {
    let title: LocalizedStringKey
    let text: LocalizedStringKey
    let symbol: String
    let cards: [LandingCard]
    @Environment(\.accessibilityReduceMotion) private var still
    @ViewBuilder var actions: Actions
    @Environment(\.dynamicTypeSize) private var size
    @State private var shown = false

    var body: some View {
        VStack(spacing: 0) {
            if !cards.isEmpty, !size.isAccessibilitySize { DriftingCards(cards: cards).frame(maxHeight: .infinity).clipped() } else { Spacer() }
            ScrollView {
                VStack(spacing: 14) {
                    Image(systemName: symbol).font(.system(size: 48, weight: .bold)).foregroundStyle(Color.accent).accessibilityHidden(true).padding(.bottom, 8)
                    Text(title).font(.largeTitle.bold()).foregroundStyle(Color.ink).accessibilityAddTraits(.isHeader)
                    Text(text).foregroundStyle(Color.inkSoft)
                }
                .multilineTextAlignment(.center).frame(maxWidth: .infinity)
                .padding(.horizontal, 32).padding(.vertical, 20)
            }
            .scrollBounceBehavior(.basedOnSize).fixedSize(horizontal: false, vertical: !size.isAccessibilitySize)
            VStack(spacing: 10) { actions }.padding(.horizontal, 24).padding(.top, 8).padding(.bottom, 12)
        }
        .opacity(shown ? 1 : 0).blur(radius: shown ? 0 : 8)
        .onAppear { withAnimation(still ? nil : .smooth(duration: 0.8)) { shown = true } }
        .background(Glow(strength: 1.35))
    }
}

/// Small tilted cards moving slowly sideways in two rows, like things pinned to a kitchen wall.
struct LandingCard {
    let symbol: String, tint: Color, title: LocalizedStringKey, detail: LocalizedStringKey, tilt: Double
}

private struct DriftingCards: View {
    @Environment(\.accessibilityReduceMotion) private var still
    let cards: [LandingCard]
    private let step: CGFloat = 196

    var body: some View {
        TimelineView(.animation(paused: still)) { clock in
            let t = still ? 0 : clock.date.timeIntervalSinceReferenceDate
            VStack(spacing: 26) {
                row(0, offset: t * 14)
                row(1, offset: -t * 11 + 90)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .mask(LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: .black, location: 0.12), .init(color: .black, location: 0.88), .init(color: .clear, location: 1)], startPoint: .leading, endPoint: .trailing))
        .accessibilityElement(children: .ignore).accessibilityHidden(true)
    }

    private func row(_ index: Int, offset: Double) -> some View {
        GeometryReader { g in
            let count = Int(ceil(g.size.width / step)) + 2
            let shift = Int(floor(offset / step))
            ForEach(0..<count, id: \.self) { i in
                let n = i + shift + index * 2
                let j = (n % cards.count + cards.count) % cards.count
                card(cards[j]).position(x: Double(i + shift) * step - offset, y: g.size.height / 2)
            }
        }
        .frame(height: 150)
    }

    private func card(_ c: LandingCard) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Disc(symbol: c.symbol, tint: c.tint, size: 42).padding(.bottom, 10)
            Text(c.title).font(.system(size: 16, weight: .bold, design: .rounded)).foregroundStyle(Color.ink)
            Text(c.detail).font(.system(size: 13, weight: .medium, design: .rounded)).foregroundStyle(Color.inkSoft)
        }
        .lineLimit(1).minimumScaleFactor(0.7)
        .padding(16).frame(width: 170, height: 136, alignment: .leading)
        .card(28)
        .rotationEffect(.degrees(c.tilt))
    }
}
