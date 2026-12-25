import SwiftUI

@main
struct WarmGalleryApp: App {
    var body: some Scene { WindowGroup { Gallery() } }
}

private enum Step: String, Identifiable {
    case name, review, cost
    var id: String { rawValue }
}

private struct Gallery: View {
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var appearance: ColorScheme?
    @State private var tab = 0
    @State private var replay = 0
    @State private var step: Step?
    @State private var welcome = false
    @State private var name = ""
    @State private var saved = ""
    @State private var amount: Decimal = 0

    var body: some View {
        Page {
            PageTitle(title: Text("Warm")) {
                RoundButton(title: "Change appearance", symbol: scheme == .dark ? "sun.max.fill" : "moon.fill") {
                    appearance = scheme == .dark ? .light : .dark
                }
            }
        } content: {
            Segments(selection: $tab, options: [(0, "Patterns"), (1, "Controls"), (2, "Palette")])
            switch tab {
            case 0: patterns
            case 1: Controls()
            default: Palette()
            }
        }
        .tray($step) { route in
            switch route {
            case .name:
                VStack(spacing: 0) {
                    TrayHeader(title: Text("New trip"))
                    TrayScroll {
                        VStack(spacing: 16) {
                            TextField("Destination", text: $name).inputField().onSubmit(review)
                            BigButton(title: "Continue", enabled: !destination.isEmpty, action: review)
                        }.padding(16)
                    }
                }
            case .review:
                VStack(spacing: 0) {
                    TrayHeader(title: Text("Review trip"), back: { step = .name })
                    TrayScroll {
                        VStack(spacing: 18) {
                            Row(symbol: "mappin", tint: Hue.orange, title: Text(destination)) { }
                            BigButton(title: "Save trip") { saved = destination; step = nil }
                        }.padding(16)
                    }
                }
            case .cost: CostPad(amount: $amount)
            }
        }
        .fullScreenCover(isPresented: $welcome) {
            Landing(title: "Field notes", text: "Keep your routes, tickets and travel costs together.", symbol: "map.fill", cards: Self.cards) {
                BigButton(title: "Back to gallery") { welcome = false }
            }
        }
        .preferredColorScheme(appearance)
    }

    private var destination: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }
    private func review() {
        guard !destination.isEmpty else { return }
        hideKeyboard()
        withAnimation(still ? nil : .morph) { step = .review }
    }

    @ViewBuilder private var patterns: some View {
        EmptyState(symbol: "paperplane.fill", tint: Hue.orange,
                   others: [("map.fill", Hue.green), ("ticket.fill", Hue.violet)],
                   title: saved.isEmpty ? Text("Where to next?") : Text(saved),
                   text: saved.isEmpty ? "Your trips will appear here." : "Trip saved for this session.",
                   button: saved.isEmpty ? "Add a trip" : "Reset example") {
            if saved.isEmpty { name = ""; step = .name } else { saved = "" }
        }
        .frame(maxWidth: .infinity).id(replay)
        Panel("Interactions") {
            Divided {
                example("Replay animation", "arrow.clockwise", Hue.blue) { replay += 1 }
                example("Onboarding", "rectangle.stack.fill", Hue.violet) { welcome = true }
                example("Floating tray", "rectangle.bottomthird.inset.filled", Hue.orange) { name = saved; step = .name }
                Button { step = .cost } label: {
                    Row(symbol: "number", tint: Hue.green, title: Text("Money pad")) {
                        MoneyText(amount, size: 19, currency: "EUR")
                        Chevron()
                    }
                }.buttonStyle(.press)
            }
        }
    }

    private func example(_ title: LocalizedStringKey, _ symbol: String, _ tint: Color, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Row(symbol: symbol, tint: tint, title: Text(title)) { Chevron() }
        }.buttonStyle(.press)
    }

    static let cards: [LandingCard] = [
        .init(symbol: "train.side.front.car", tint: Hue.blue, title: "Lisbon to Porto", detail: "Friday at 9 am", tilt: -5),
        .init(symbol: "camera.fill", tint: Hue.violet, title: "Photo walk", detail: "Alfama", tilt: 4),
        .init(symbol: "cup.and.saucer.fill", tint: Hue.orange, title: "Morning coffee", detail: "By the river", tilt: -3),
        .init(symbol: "ticket.fill", tint: Hue.green, title: "Museum pass", detail: "Two tickets", tilt: 5)
    ]
}

private struct CostPad: View {
    @Binding var amount: Decimal
    @Environment(\.closeTray) private var close
    @FocusState private var typing: Bool
    @State private var entry = AmountEntry()
    @State private var note = ""
    @State private var food = true

    var body: some View {
        VStack(spacing: 0) {
            TrayHeader(title: Text("Travel cost"))
            MoneyPad(entry: $entry, currency: "EUR", typingText: $typing, saveTitle: "Save amount",
                     canSave: entry.amount > 0, save: { amount = entry.amount; close() }) {
                Chip(label: Text("Food"), symbol: "fork.knife", on: food) { food = true }
                Chip(label: Text("Transport"), symbol: "tram.fill", on: !food) { food = false }
            } details: {
                TextField("Note", text: $note).focused($typing).inputField()
            }
        }
        .onAppear { if amount > 0 { entry = AmountEntry(cents: NSDecimalNumber(decimal: amount * 100).intValue) } }
    }
}

private struct Controls: View {
    @State private var done = false
    @State private var busy = false
    @State private var count = 0
    @State private var selected = Set<String>()
    var body: some View {
        Panel("Packing list") {
            Row(symbol: "suitcase.fill", tint: Hue.orange, title: Text("Pack a bag"), detail: done ? Text("Ready") : Text("Before departure")) {
                Tick(done: done, label: "Pack a bag") { done.toggle() }
            }
        }
        VStack(alignment: .leading, spacing: 12) {
            Text("Filters").font(.headline)
            ScrollView(.horizontal) {
                HStack {
                    ForEach(["Hotels", "Cafés", "Museums"], id: \.self) { item in
                        Chip(label: Text(item), symbol: selected.contains(item) ? "checkmark" : "plus", on: selected.contains(item)) {
                            selected.formSymmetricDifference([item])
                        }
                    }
                }
            }.scrollIndicators(.hidden)
        }
        VStack(spacing: 14) {
            BigButton(title: "Try loading", busy: busy) { busy = true }
                .task(id: busy) {
                    if busy { try? await Task.sleep(for: .seconds(1.4)); busy = false }
                }
            SlideButton(title: "Slide to confirm") { count += 1 }
            Text("Confirmations: \(count)").foregroundStyle(Color.inkSoft).monospacedDigit()
            BigButton(title: "Reset controls", kind: .quiet) { count = 0; done = false; selected.removeAll(); busy = false }
        }
    }
}

private struct Palette: View {
    private let colors: [(String, Color)] = [
        ("Page", .page), ("Surface", .surface), ("Well", .well), ("Raised", .raised),
        ("Ink", .ink), ("Soft ink", .inkSoft), ("Accent", .accent), ("Accent wash", .accentWash),
        ("Positive", .positive), ("Urgent", .urgent)
    ]
    var body: some View {
        Panel("Semantic colors") {
            Divided {
                ForEach(colors, id: \.0) { name, color in
                    HStack(spacing: 14) {
                        Circle().fill(color).overlay(Circle().strokeBorder(Color.hairline)).frame(width: 40, height: 40)
                        Text(name).font(.body.weight(.medium))
                        Spacer()
                    }.padding(.horizontal, 16).frame(minHeight: 58)
                }
            }
        }
    }
}
