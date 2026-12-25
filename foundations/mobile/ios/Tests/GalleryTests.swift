import XCTest

final class GalleryTests: XCTestCase {
    @MainActor func testGallery() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        func tap(_ text: String) {
            let item = app.buttons[text].firstMatch
            XCTAssertTrue(item.waitForExistence(timeout: 4), text)
            item.tap()
        }
        tap("Add a trip")
        let field = app.textFields["Destination"]
        XCTAssertTrue(field.waitForExistence(timeout: 3))
        field.tap()
        field.typeText("Kyoto")
        tap("Continue")
        tap("Back")
        XCTAssertEqual(field.value as? String, "Kyoto")
        tap("Continue")
        tap("Save trip")
        XCTAssertTrue(app.staticTexts["Kyoto"].waitForExistence(timeout: 3))
        tap("Reset example")
        tap("Onboarding")
        tap("Back to gallery")
        let pad = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Money pad'")).firstMatch
        app.swipeUp()
        pad.tap()
        tap("warm.key.4")
        tap("warm.key.2")
        let note = app.textFields["Note"]
        note.tap()
        note.typeText("Lunch")
        XCTAssertTrue(app.buttons["warm.key.4"].waitForNonExistence(timeout: 3))
        app.buttons.matching(NSPredicate(format: "label CONTAINS '42'")).firstMatch.tap()
        XCTAssertTrue(app.buttons["warm.key.4"].waitForExistence(timeout: 3))
        tap("Save amount")
        XCTAssertTrue(app.buttons.matching(NSPredicate(format: "label CONTAINS '42'")).firstMatch.waitForExistence(timeout: 3))
        app.swipeDown()
        tap("Controls")
        tap("Pack a bag")
        XCTAssertTrue(app.staticTexts["Ready"].exists)
        tap("Try loading")
        let slide = app.buttons["Slide to confirm"]
        slide.coordinate(withNormalizedOffset: CGVector(dx: 0.08, dy: 0.5))
            .press(forDuration: 0.2, thenDragTo: slide.coordinate(withNormalizedOffset: CGVector(dx: 0.98, dy: 0.5)))
        XCTAssertTrue(app.staticTexts["Confirmations: 1"].waitForExistence(timeout: 3))
        tap("Palette")
        tap("Change appearance")
        XCTAssertTrue(app.staticTexts["Accent"].exists)
    }
}
