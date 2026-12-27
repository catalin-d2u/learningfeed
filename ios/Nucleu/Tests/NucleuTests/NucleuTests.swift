import XCTest
@testable import Nucleu

final class NucleuTests: XCTestCase {
    static let lot = citesteLot(URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../../reels"))
    var lot: [Reel] { Self.lot }
    let acum = Date(timeIntervalSince1970: 1_800_000_000)

    func testLotulSeCiteste() throws {
        let ids = try JSONDecoder().decode([String].self, from: Data(contentsOf: URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../../../../reels/index.json")))
        XCTAssertEqual(lot.map(\.id), ids); XCTAssertEqual(Set(lot.map(\.domeniu)), Set(Domeniu.toate))
        for r in lot { XCTAssertEqual(r.scena(la: 0), 0); XCTAssertEqual(r.scena(la: r.timpi.total), 3); for i in 0..<4 { XCTAssertEqual(r.scena(la: r.T[i] + 0.01), i, r.id) }; XCTAssertTrue(r.subtitrare(la: 0).intrebare) }
    }
    func testAlternDomenii() {
        var st = Stare(), dupa: [String] = [], pus = Set<String>()
        while let r = urmatorul(lot, st, dupa: dupa, inFeed: pus, acum: acum) { dupa.append(r.domeniu); pus.insert(r.id) }
        XCTAssertEqual(pus.count, lot.count); for (a, b) in zip(dupa, dupa.dropFirst()) { XCTAssertNotEqual(a, b) }
        st.unul = "AI"; XCTAssertEqual(urmatorul(lot, st, acum: acum)?.domeniu, "AI")
        st.unul = nil; st.relaxare = true; XCTAssertTrue(candidati(lot, st, acum: acum).allSatisfy(\.usor))
    }
    func testVazutStiamRevine() {
        var st = Stare(); let r = lot[0]
        st.vazute[r.id] = acum; XCTAssertFalse(candidati(lot, st, acum: acum).contains(r))
        st.revin[r.id] = acum + revineDupa; XCTAssertFalse(candidati(lot, st, acum: acum).contains(r)); XCTAssertTrue(candidati(lot, st, acum: acum + revineDupa).contains(r))
        st.stiam = [r.id]; XCTAssertFalse(candidati(lot, st, acum: acum + revineDupa).contains(r))
        st = Stare(); st.rare[lot[0].tema] = 1; XCTAssertNotEqual(urmatorul(lot, st, acum: acum)?.id, lot[0].id)
    }
    func testCopie() throws {
        var st = Stare(); let g = Calcul.roti.reel(); st.salvate = ["x", g.id]; st.pastrate = [g.id: g, "strain": g]; st.domenii = ["AI"]; st.vazute["x"] = acum
        let i = try importa(exporta(st)); XCTAssertEqual(i.pastrate, [g.id: g]); XCTAssertEqual(i.domenii, ["AI"]); XCTAssertEqual(i.vazute, st.vazute)
        XCTAssertThrowsError(try importa(Data("{stricat".utf8))); XCTAssertThrowsError(try importa(Data("{}".utf8)))
        XCTAssertEqual(try importa(Data(#"{"aplicatie":"learningfeed","stare":{"domenii":["Inexistent"],"minute":"x"}}"#.utf8)).domenii, Domeniu.toate)
    }
    func testCalculate() {
        for c in Calcul.allCases { for i in 0..<5 { for j in 0..<3 {
            var n = 0; let r = c.reel { l in n += 1; return l[(n == 1 ? i : j) % l.count] }
            XCTAssertTrue(r.bun, c.rawValue); let w = r.fraze.map(\.text).joined(separator: " ").split(separator: " ").count; XCTAssertTrue((40...80).contains(w), "\(c) \(w)"); XCTAssertTrue(r.scene[0].fraze.joined().contains("?"))
        } } }
        let r = Calcul.rezistor.reel { $0[0] }; XCTAssertTrue(r.scene[2].fraze.joined().contains("600 ohmi")); XCTAssertTrue(r.scene[3].fraze.joined().contains("680 ohmi"))
        XCTAssertEqual(standard(300), 330); XCTAssertEqual(standard(1000), 1000); XCTAssertEqual(nr(1.25), "1,25"); XCTAssertEqual(nr(3), "3"); XCTAssertEqual(nr(0.4), "0,4")
        XCTAssertEqual(propozitii("Spune „nu.” Apoi 1,5 V. Gata"), ["Spune „nu.”", "Apoi 1,5 V.", "Gata"])
    }
    func testGenerare() async throws {
        let s = { (t: String) -> J in ["text": .text(t), "tip": "obiect", "emoji": "x", "eticheta": "y"] }, lung = "unu doi trei patru cinci șase șapte opt nouă zece."
        let d = { (u: String) -> J in ["titlu": "a", "idee": "b", "simplu": "c", "scene": [s(lung), s(lung), s(lung), s(u)]] }
        XCTAssertThrowsError(try reelDin(d("În 1950."), Articol(titlu: "", url: "", text: "din 1949"), domeniu: "AI", tema: "t")) { XCTAssertEqual(($0 as? Eroare)?.cod, "cifra") }
        XCTAssertTrue(try reelDin(d("În 1950."), Articol(titlu: "", url: "", text: "din 1950"), domeniu: "AI", tema: "t").bun)
        let wiki = try JSONEncoder().encode(["query": ["pages": [["title": "T", "fullurl": "https://x", "extract": .text(String(repeating: "Din 1950. ", count: 80))]]]] as J)
        let bun = try JSONEncoder().encode(["candidates": [["content": ["parts": [["text": .text(String(decoding: try JSONEncoder().encode(d("În 1950.")), as: UTF8.self))]]]]]] as J)
        let r = try await Generator { q in q.url!.host == "en.wikipedia.org" ? (wiki, 200) : (bun, 200) }.genereaza(cheie: "k", domeniu: "AI", titlu: "T"); XCTAssertEqual(r.peloc, "generat")
        do { _ = try await Generator { q in q.url!.host == "en.wikipedia.org" ? (wiki, 200) : (Data(), 429) }.genereaza(cheie: "k", domeniu: "AI", titlu: "T"); XCTFail() } catch { XCTAssertEqual((error as? Eroare)?.cod, "limita") }
        XCTAssertNil(Generator.subiect(["Politică"], folosite: [], ultim: nil))
    }
    func testSemnatura() {
        let p = Data("gunoi<?xml version=\"1.0\"?><plist version=\"1.0\"><dict><key>ExpirationDate</key><date>2027-01-15T08:00:00Z</date></dict></plist>coada".utf8), e = Semnatura.expira(p)
        XCTAssertNotNil(e); XCTAssertNil(Semnatura.anunt(e, acum: e! - 90000)); XCTAssertTrue(Semnatura.anunt(e, acum: e! - 3600)!.contains("azi")); XCTAssertNil(Semnatura.expira(Data()))
    }
}
