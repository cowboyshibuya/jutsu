import SwiftUI

/// An amount typed key by key, as text, so "12," and "12,5" can exist on the way to 12,50.
struct AmountEntry: Equatable {
    static let separator = Locale.current.decimalSeparator ?? "."
    private(set) var typed = ""
    /// The first digit typed over a saved amount starts a new one.
    private var replacing = false

    init() {}
    init(cents: Int) {
        let whole = cents / 100, rest = cents % 100
        typed = rest == 0 ? "\(whole)" : "\(whole)" + Self.separator + String(format: "%02d", rest)
        replacing = true
    }

    var amount: Decimal { Decimal(string: typed.replacingOccurrences(of: Self.separator, with: "."), locale: Locale(identifier: "en_US_POSIX")) ?? 0 }

    mutating func press(_ key: String) {
        defer { replacing = false }
        if key == "⌫" { _ = typed.popLast(); return }
        if replacing { typed = "" }
        if key == Self.separator {
            if !typed.contains(Self.separator) { typed += typed.isEmpty ? "0" + Self.separator : Self.separator }
            return
        }
        let parts = typed.components(separatedBy: Self.separator)
        guard parts.count < 2 || parts[1].count < 2, typed.count < 9 else { return }
        typed = typed == "0" ? key : typed + key
    }
}

/// The shape shared by expenses and bills: a big amount, a row of choices, a line of details, and a number pad
/// that folds away while the keyboard is up. Tapping the amount brings the pad back.
struct MoneyPad<Choices: View, Details: View>: View {
    @Binding var entry: AmountEntry
    let currency: String
    /// Whether the text field in `details` has the keyboard.
    var typingText: FocusState<Bool>.Binding
    let saveTitle: LocalizedStringKey
    let canSave: Bool
    let save: () -> Void
    @ViewBuilder var choices: Choices
    @ViewBuilder var details: Details

    @Environment(\.dynamicTypeSize) private var size
    /// Follows the keyboard rather than the focus, so the pad folds exactly as the keyboard rises.
    @State private var folded = false

    var body: some View {
        VStack(spacing: 0) {
            // A scroll view takes its new height at once instead of growing into it, so only very large text gets one.
            if size.isAccessibilitySize { TrayScroll { fields } } else { fields }
            BigButton(title: saveTitle, enabled: canSave, action: save).padding(16)
        }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillShowNotification)) { _ in
            if typingText.wrappedValue { fold(true) }
        }
        .task(id: typingText.wrappedValue) {
            guard typingText.wrappedValue else { return fold(false) }
            // With a hardware keyboard nothing may slide up at all.
            try? await Task.sleep(for: .milliseconds(600))
            if !Task.isCancelled { fold(true) }
        }
    }

    private func fold(_ on: Bool) { if folded != on { withAnimation(.morph) { folded = on } } }

    private var fields: some View {
        VStack(spacing: 14) {
            AmountDisplay(currency: currency, entry: entry, small: folded) { typingText.wrappedValue = false }
            ScrollView(.horizontal) { HStack(spacing: 8) { choices }.padding(.horizontal, 16) }.scrollIndicators(.hidden)
            details.padding(.horizontal, 16)
            Keypad(entry: $entry, folded: folded)
        }
    }
}

/// The amount being typed. While text is being typed instead, it draws in to a pill that leads back to the number pad.
private struct AmountDisplay: View {
    let currency: String
    @Environment(\.accessibilityReduceMotion) private var still
    let entry: AmountEntry
    let small: Bool
    let edit: () -> Void

    private var symbol: String { Decimal(0).formatted(.currency(code: currency).precision(.fractionLength(0))).filter { !$0.isNumber && !$0.isWhitespace } }
    private var signLeads: Bool { Decimal(1).formatted(.currency(code: currency)).first.map { !$0.isNumber } ?? true }
    private var sign: some View { Text(symbol).font(.system(size: 32, weight: .bold, design: .rounded)).alignmentGuide(.firstTextBaseline) { $0[.firstTextBaseline] + 20 } }

    var body: some View {
        Button(action: edit) {
            HStack(alignment: .firstTextBaseline, spacing: 3) {
                if signLeads { sign }
                Text(entry.typed.isEmpty ? "0" : entry.typed)
                    .font(.system(size: 64, weight: .bold, design: .rounded)).monospacedDigit()
                    .lineLimit(1).minimumScaleFactor(0.5).contentTransition(.numericText())
                    .overlay(alignment: .trailing) { caret.offset(x: 7) }
                if !signLeads { sign.padding(.leading, 6) }
            }
            .foregroundStyle(entry.typed.isEmpty ? Color.inkSoft : Color.ink)
            .fixedSize(horizontal: false, vertical: true)
            .scaleEffect(small ? 0.5 : 1)
            .padding(.horizontal, small ? 0 : 16)
            .frame(maxWidth: small ? 230 : .infinity).frame(height: small ? 52 : 112)
            .overlay(alignment: .trailing) {
                Image(systemName: "circle.grid.3x3.fill").font(.system(size: 15, weight: .bold)).foregroundStyle(Color.accent)
                    .padding(.trailing, 18).opacity(small ? 1 : 0).scaleEffect(small ? 1 : 0.4)
            }
            .background { Capsule().fill(Color.well).opacity(small ? 1 : 0).scaleEffect(small ? 1 : 1.25) }
            .contentShape(.rect)
        }
        .buttonStyle(.press).frame(maxWidth: .infinity)
        .accessibilityLabel(entry.amount.formatted(.currency(code: currency)))
        .accessibilityHint(small ? Text("Shows the number pad") : Text(verbatim: ""))
    }

    /// Shows that the number pad is what's writing here.
    private var caret: some View {
        TimelineView(.periodic(from: .now, by: 0.55)) { time in
            let on = still || Int(time.date.timeIntervalSinceReferenceDate / 0.55) % 2 == 0
            Capsule().fill(Hue.orange).frame(width: 4, height: 52).opacity(on ? 1 : 0).animation(.easeInOut(duration: 0.18), value: on)
        }
        .opacity(small ? 0 : 1).accessibilityHidden(true)
    }
}

/// Folds down row by row, last row first, to make room for the keyboard.
private struct Keypad: View {
    @Environment(\.accessibilityReduceMotion) private var still
    @Binding var entry: AmountEntry
    let folded: Bool
    private static let keys = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], [AmountEntry.separator, "0", "⌫"]]
    private let row: CGFloat = 54
    @State private var retired = false

    var body: some View {
        VStack(spacing: 0) {
            ForEach(Array(Self.keys.enumerated()), id: \.offset) { i, keys in
                HStack(spacing: 4) {
                    if !retired || !folded {
                        ForEach(keys, id: \.self) { button($0) }
                    }
                }
                    .frame(height: row)
                    .scaleEffect(folded && !still ? 0.7 : 1).blur(radius: folded && !still ? 6 : 0)
                    .offset(y: folded && !still ? 44 : 0).opacity(folded ? 0 : 1)
                    .animation(.morph.delay(still ? 0 : Double(folded ? 3 - i : i) * 0.035), value: folded)
            }
        }
        .padding(.horizontal, 16)
        .frame(height: folded ? 0 : row * 4, alignment: .top).clipped()
        .allowsHitTesting(!folded).accessibilityElement(children: folded ? .ignore : .contain).accessibilityHidden(folded)
        // Clipping alone leaves invisible keys in the accessibility tree.
        .task(id: folded) {
            guard folded else { retired = false; return }
            if !still { try? await Task.sleep(for: .milliseconds(550)) }
            if !Task.isCancelled { retired = true }
        }
        .sensoryFeedback(.selection, trigger: entry)
    }

    private func button(_ key: String) -> some View {
        Button { withAnimation(.snappy(duration: 0.15)) { entry.press(key) } } label: {
            SwiftUI.Group { if key == "⌫" { Image(systemName: "delete.left") } else { Text(key) } }
                .font(.system(size: 27, weight: .semibold, design: .rounded)).foregroundStyle(Color.ink)
                .frame(maxWidth: .infinity, maxHeight: .infinity).contentShape(.rect)
        }
        .buttonStyle(.press)
        .accessibilityLabel(key == "⌫" ? Text("Delete") : Text(key))
        .accessibilityHidden(folded)
        .accessibilityIdentifier("warm.key.\(key)")
    }
}
