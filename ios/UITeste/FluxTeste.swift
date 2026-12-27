import XCTest

final class FluxTeste: XCTestCase {
    override func setUp() { continueAfterFailure = false }
    func porneste(_ a: [String] = []) -> XCUIApplication { let x = XCUIApplication(); x.launchArguments = ["-proba"] + a; x.launch(); return x }
    func vizibil(_ e: XCUIElement) -> Bool { e.exists && e.isHittable }
    func titlu(_ x: XCUIApplication) -> String { x.staticTexts.matching(identifier: "subtitrare").allElementsBoundByIndex.first { $0.isHittable }?.label ?? "" }
    func buton(_ x: XCUIApplication, _ n: String) -> XCUIElement { x.buttons.matching(NSPredicate(format: "label == %@", n)).allElementsBoundByIndex.first { $0.isHittable } ?? x.buttons[n] }

    func testDerulareSalvareAnulare() {
        let x = porneste(); XCTAssertTrue(x.staticTexts["Electronică"].waitForExistence(timeout: 15))
        let a = titlu(x); XCTAssertFalse(a.isEmpty)
        buton(x, "Salvează").tap(); XCTAssertTrue(x.buttons["Salvat"].waitForExistence(timeout: 3))
        x.swipeUp(velocity: .fast); sleep(2); let b = titlu(x); XCTAssertNotEqual(a, b, "derularea trece la alt reel")
        buton(x, "Știam deja").tap(); XCTAssertTrue(x.buttons["Anulează"].waitForExistence(timeout: 3)); sleep(1); XCTAssertNotEqual(titlu(x), b)
        x.buttons["Anulează"].tap(); sleep(1); XCTAssertEqual(titlu(x).prefix(15), b.prefix(15), "anularea se întoarce la reel")
        buton(x, "N-am înțeles").tap(); XCTAssertTrue(x.staticTexts["Mai simplu"].waitForExistence(timeout: 3)); x.buttons["Închide"].tap(); sleep(1)
        x.buttons["Meniu"].tap(); XCTAssertTrue(x.navigationBars["Meniu"].waitForExistence(timeout: 3))
    }
    func testUnDomeniuSiCapat() {
        let x = porneste(); XCTAssertTrue(x.buttons["Meniu"].waitForExistence(timeout: 15)); x.buttons["Meniu"].tap()
        for d in ["AI", "Psihologie", "Electronică", "Embedded", "Automotive", "Cultură generală", "Politică"] { let b = x.buttons["domeniu-\(d)"]; XCTAssertTrue(b.waitForExistence(timeout: 3), d); b.tap() }
        let u = x.buttons["domeniu-Life hacks"]; u.tap(); XCTAssertEqual(u.value as? String, "da", "ultimul domeniu rămâne bifat")
        x.buttons["Închide"].tap(); sleep(1); x.swipeUp(velocity: .fast); sleep(2); XCTAssertTrue(vizibil(x.staticTexts["Life hacks"]))
        x.swipeUp(velocity: .fast); sleep(2); XCTAssertTrue(vizibil(x.staticTexts["Atât deocamdată"]))
    }
    func testVoceSiPauza() {
        let x = porneste(["-pauza", "9"]); XCTAssertTrue(x.buttons["Pornește sunetul"].waitForExistence(timeout: 15)); let a = titlu(x)
        x.buttons["Pornește sunetul"].tap(); XCTAssertTrue(x.buttons["Oprește sunetul"].waitForExistence(timeout: 2)); sleep(12)
        XCTAssertNotEqual(titlu(x), a, "textul merge după voce"); XCTAssertFalse(x.staticTexts["Vocea acestui reel nu poate porni. Textul rămâne pe ecran."].exists)
        x.swipeUp(velocity: .fast); sleep(2); XCTAssertTrue(vizibil(x.staticTexts["Ce ai descoperit"])); buton(x, "Gata").tap(); XCTAssertTrue(x.staticTexts["Gata pe acum"].waitForExistence(timeout: 2))
        x.buttons["Mai stau puțin"].tap(); sleep(2); XCTAssertFalse(titlu(x).isEmpty)
    }
}
