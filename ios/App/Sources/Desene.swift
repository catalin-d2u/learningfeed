import SwiftUI
import Nucleu

extension Color { init(_ h: UInt32) { self.init(.sRGB, red: Double(h >> 16 & 255) / 255, green: Double(h >> 8 & 255) / 255, blue: Double(h & 255) / 255) } }

/// g = fundal, k = text și linii, a = accent, p = card, pk = text pe card.
struct Paleta {
    var g, k, a, p, pk: Color
    init(_ g: UInt32, _ k: UInt32, _ a: UInt32, _ p: UInt32 = 0xffffff, _ pk: UInt32 = 0x14142b) { self.g = Color(g); self.k = Color(k); self.a = Color(a); self.p = Color(p); self.pk = Color(pk) }
    static let ecran = Paleta(0xefe7f7, 0x2a1840, 0x1c3fd8)
    static func de(_ d: String) -> Paleta {
        switch d {
        case "Psihologie": Paleta(0xff9b7d, 0x3a1030, 0xffffff, 0x3a1030, 0xffffff)
        case "Electronică": Paleta(0x1c3fd8, 0xffffff, 0xffd23f)
        case "Embedded": Paleta(0x0f6b5c, 0xffffff, 0xffd23f, 0xffffff, 0x0a3b33)
        case "Automotive": Paleta(0xb92e18, 0xffffff, 0xffe08a, 0xffffff, 0x4a1108)
        case "Cultură generală": Paleta(0xffd23f, 0x2b2100, 0xb92e18)
        case "Politică": Paleta(0xefe7f7, 0x2a1840, 0xc4245f, 0xffffff, 0x2a1840)
        case "Life hacks": Paleta(0xbfe8d4, 0x0d2b22, 0xc4245f)
        default: Paleta(0x14142b, 0xffffff, 0x8fe3ff)
        }
    }
}

private func lim(_ x: Double) -> Double { min(1, max(0, x)) }
private func intre(_ t: Double, _ a: Double, _ b: Double) -> Double { let x = lim((t - a) / (b - a)); return x * x * (3 - 2 * x) }
private func mix(_ a: Double, _ b: Double, _ k: Double) -> Double { a + (b - a) * k }
private func P(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: x, y: y) }

/// Creion peste Canvas: coordonate 390 x 440, text așezat pe linia de bază.
struct Creion {
    var c: GraphicsContext; let p: Paleta
    enum Loc { case stanga, centru, dreapta }

    func text(_ x: Double, _ y: Double, _ t: String, _ m: Double = 18, _ loc: Loc = .stanga, _ col: Color? = nil) {
        guard !t.isEmpty else { return }
        let r = c.resolve(Text(t).font(.custom("Onest-ExtraBold", fixedSize: m)).foregroundStyle(col ?? p.k)), s = r.measure(in: CGSize(width: 2000, height: 2000))
        let dx = loc == .stanga ? 0 : loc == .centru ? s.width / 2 : s.width
        c.draw(r, in: CGRect(x: x - dx, y: y - r.firstBaseline(in: s), width: s.width, height: s.height))
    }
    /// Cel mult două rânduri, centrate pe y.
    func randuri(_ x: Double, _ y: Double, _ t: String, _ m: Double, _ max: Int, _ loc: Loc = .stanga, _ col: Color? = nil) {
        var r = [""]
        for cuv in t.split(separator: " ") { if !r.last!.isEmpty, r.last!.count + 1 + cuv.count > max, r.count < 2 { r.append(String(cuv)) } else { r[r.count - 1] += (r.last!.isEmpty ? "" : " ") + cuv } }
        for (i, v) in r.enumerated() { text(x, y + (Double(i) - Double(r.count - 1) / 2) * m * 1.15 + m * 0.35, v, m, loc, col) }
    }
    func linie(_ pct: [CGPoint], _ g: Double, _ col: Color? = nil, inchis: Bool = false, dash: [CGFloat] = [], faza: Double = 0) {
        var q = Path(); q.addLines(pct); if inchis { q.closeSubpath() }; contur(q, g, col, dash: dash, faza: faza)
    }
    func contur(_ q: Path, _ g: Double, _ col: Color? = nil, dash: [CGFloat] = [], faza: Double = 0) {
        c.stroke(q, with: .color(col ?? p.k), style: StrokeStyle(lineWidth: g, lineCap: .round, lineJoin: .round, dash: dash, dashPhase: faza))
    }
    func cerc(_ x: Double, _ y: Double, _ r: Double, _ f: Color? = nil, contur g: Double = 0) {
        let q = Path(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r)); if g > 0 { c.stroke(q, with: .color(f ?? p.k), lineWidth: g) } else { c.fill(q, with: .color(f ?? p.k)) }
    }
    func rect(_ x: Double, _ y: Double, _ w: Double, _ h: Double, _ r: Double, _ f: Color?, contur g: Double = 0, _ col: Color? = nil) {
        let q = Path(roundedRect: CGRect(x: x, y: y, width: max(0, w), height: h), cornerRadius: min(r, max(0, w) / 2), style: .circular)
        if let f { c.fill(q, with: .color(f)) }; if g > 0 { c.stroke(q, with: .color(col ?? p.k), lineWidth: g) }
    }
    /// Un grup cu opacitate comună și, la nevoie, mutat, rotit sau mărit în jurul punctului dat.
    func grup(_ o: Double = 1, la x: Double = 0, _ y: Double = 0, rot: Double = 0, sx: Double = 1, sy: Double? = nil, _ f: (Creion) -> Void) {
        guard o > 0.004 else { return }
        var n = c; n.translateBy(x: x, y: y); n.rotate(by: .degrees(rot)); n.scaleBy(x: sx, y: sy ?? sx)
        if o >= 0.996 { f(Creion(c: n, p: p)) } else { n.opacity *= o; n.drawLayer { f(Creion(c: $0, p: p)) } }
    }
}

enum Desen {
    static let marime = CGSize(width: 390, height: 440)
    /// Locul variantelor la șablonul „alege”.
    static func varianta(_ i: Int, din n: Int) -> CGRect { CGRect(x: 45, y: 432 - Double(n - i) * 55, width: 300, height: 46) }

    static func deseneaza(_ r: Reel, la timp: Double, ales: Int?, in ctx: GraphicsContext, size: CGSize) {
        var c = ctx; let k = min(size.width / marime.width, size.height / marime.height)
        c.translateBy(x: (size.width - marime.width * k) / 2, y: (size.height - marime.height * k) / 2); c.scaleBy(x: k, y: k)
        let z = Creion(c: c, p: .de(r.domeniu)), s = r.scena(la: timp), t = timp - r.T[s], d = r.date
        switch r.sablon {
        case "schema": schema(z, d, s, t)
        case "semnal": semnal(z, d, s, t)
        case "comparatie": d["fel"].text == "bare" ? bare(z, d, s, t) : puncte(z, d, s, t)
        case "pasi": pasi(z, d, s, t)
        case "cronologie": cronologie(z, d, s, t)
        case "alege": alege(z, d, s, t, ales)
        case "borcan": borcan(z, s, t)
        default: liber(z, d, s, t)
        }
    }

    // MARK: circuit cu sursă, rezistor și LED; punctele sunt curentul
    static func schema(_ z: Creion, _ d: J, _ s: Int, _ t: Double) {
        let sc = d["scene"], c = sc[s], p = sc[max(0, s - 1)], k = intre(t, 0, 0.7), dupa = c["dupa"].nr ?? 2.6
        let cc = c["curent"].nr ?? 0, creste = c["creste"].nr, u = lim((t - 2.5) / 2.5)
        let cur = mix(p["creste"].nr ?? p["curent"].nr ?? 0, cc, k) + (creste.map { ($0 - cc) * intre(t, 2.5, 5) } ?? 0)
        let ars = c["led"].text == "ars" && t > dupa, real = ars ? 0 : cur
        var drum = (0..<s).reduce(0) { $0 + (sc[$1]["curent"].nr ?? 0) * 7 } + min(t, ars ? dupa : t) * cc
        if let creste { drum += (creste - cc) * (2.5 * (pow(u, 3) - pow(u, 4) / 2) + max(0, t - 5)) }
        z.linie([P(70, 330), P(70, 110), P(320, 110), P(320, 330)], 7, inchis: true)
        let col = [P(70, 330), P(70, 110), P(320, 110), P(320, 330), P(70, 330)], lung = [220.0, 250, 220, 250], tot = 940.0
        for i in 0..<26 {
            var x = (Double(i) * tot / 26 + drum * 70).truncatingRemainder(dividingBy: tot), j = 0; while j < 3 && x > lung[j] { x -= lung[j]; j += 1 }
            let q = x / lung[j]; z.grup(real > 0.02 ? 1 : 0.25) { $0.cerc(mix(col[j].x, col[j + 1].x, q), mix(col[j].y, col[j + 1].y, q), 6.5, z.p.a) }
        }
        func are(_ j: J) -> Double { j["rezistor"].bool == false ? 0 : 1 }
        z.grup(mix(are(p), are(c), k)) { z in
            z.rect(136, 82, 118, 56, 16, z.p.g, contur: 7); for x in [160.0, 184, 208, 232] { var q = Path(); q.addRect(CGRect(x: x - 4, y: 85.5, width: 8, height: 49)); z.c.fill(q, with: .color(z.p.a)) }
            z.text(195, 66, d["rezistor"].text, 18, .centru)
        }
        z.rect(38, 176, 64, 104, 12, z.p.k); z.rect(56, 164, 28, 14, 4, z.p.k); z.text(70, 235, d["sursa"].text, 19, .centru, z.p.g)
        z.grup(lim(real * 0.42), la: 320, 222) { $0.cerc(0, 0, 46 + min(real, 0.9) * 26, z.p.a) }
        z.grup(la: 320, 222) { z in
            var b = Path(); b.move(to: P(-30, 34)); b.addLine(to: P(-30, -8)); b.addArc(center: P(0, -8), radius: 30, startAngle: .degrees(180), endAngle: .degrees(0), clockwise: false); b.addLine(to: P(30, 34)); b.closeSubpath()
            z.c.fill(b, with: .color(!ars && real > 0.05 ? z.p.a : z.p.g)); z.contur(b, 7); z.rect(-38, 32, 76, 14, 6, z.p.k)
            guard ars else { return }
            z.linie([P(-13, -14), P(13, 12)], 7); z.linie([P(13, -14), P(-13, 12)], 7)
            z.grup(lim(1 - (t - dupa) / 5), la: 0, -t.truncatingRemainder(dividingBy: 3) * 4) { z in for x in [-14.0, 12] { var f = Path(); f.move(to: P(x, -52)); f.addQuadCurve(to: P(x, -76), control: P(x - 10, -64)); f.addQuadCurve(to: P(x, -100), control: P(x + 10, -88)); z.contur(f, 6) } }
        }
        z.text(195, 392, ars && c["notaDupa"].exista ? c["notaDupa"].text : c["nota"].text, 24, .centru)
    }

    // MARK: urme digitale pe aceeași axă de timp
    static func semnal(_ z: Creion, _ d: J, _ s: Int, _ t: Double) {
        let urme = d["urme"].lista, h = 360 / Double(max(1, urme.count)), sc = d["scene"].lista, c = d["scene"][s], tare = c["tare"].int
        func x(_ q: Double) -> Double { 26 + q * 338 }
        for (i, u) in urme.enumerated() where c["arata"].inturi.contains(i) {
            let intai = sc.firstIndex { $0["arata"].inturi.contains(i) } ?? 0, vechi = s > intai, q = vechi ? 1 : lim((t - 0.3) / 3.2), y = 24 + h * Double(i) + h * 0.78, sus = y - h * 0.42
            z.grup((vechi ? 1 : intre(t, 0, 0.4)) * (tare == nil || tare == i ? 1 : 0.45)) { z in
                z.text(26, y - h * 0.56, u["nume"].text)
                var urma = [P(26, y)], v = 0.0, fronturi = 0
                for n in u["niveluri"].lista { let a = n[0].nr ?? 0, w = n[1].nr ?? 0; if a > q { break }; if w == v { continue }; urma += [P(x(a), v > 0 ? sus : y), P(x(a), w > 0 ? sus : y)]; if w > v { fronturi += 1 }; v = w }
                urma.append(P(x(q), v > 0 ? sus : y))
                z.grup(0.25) { $0.linie([P(26, y), P(364, y)], 3) }
                z.linie(urma, 6); if q < 1 { z.cerc(x(q), v > 0 ? sus : y, 9, z.p.a) }
                let et = u["eticheta"].text; z.text(364, y - h * 0.56, et.isEmpty ? "\(fronturi) \(fronturi == 1 ? "apăsare" : "apăsări")" : q >= 1 ? et : "", 18, .dreapta, z.p.a)
            }
        }
        if let a = c["fereastra"][0].nr, let b = c["fereastra"][1].nr { z.grup(0.28 * intre(t, 0.6, 1.2)) { $0.rect(x(a), 30, (x(b) - x(a)) * intre(t, 0.6, 2.6), 364, 10, z.p.a) } }
        z.text(364, 424, d["axa"].text, 16, .dreapta); z.text(26, 424, "timp →", 16)
    }

    // MARK: 100 de puncte
    static func puncte(_ z: Creion, _ d: J, _ s: Int, _ t: Double) {
        let c = d["scene"][s], rare = Set(d["rare"].inturi), arata = c["arataRar"].bool == true, verdict = c["verdict"].bool == true
        func poz(_ i: Int) -> CGPoint { P(47 + Double(i % 10) * 33, 92 + Double(i / 10) * 33) }
        z.text(195, 44, c["nota"].text, 22, .centru)
        z.grup(s == 0 ? 0.12 : s == 1 ? mix(0.12, 1, intre(t, 0, 0.6)) : 1) { z in
            for i in 0..<100 {
                let r = rare.contains(i) && arata, m = s == 1 ? intre(t, 0.1 + Double(i) * 0.008, 0.4 + Double(i) * 0.008) : 1, q = poz(i)
                z.grup(la: q.x, q.y, sx: r ? 1.15 + 0.12 * sin(t * 4) : mix(0.6, 1, m)) { z in
                    z.cerc(0, 0, 12, r ? z.p.a : z.p.k); if verdict && (s > 2 || t > 0.3 + Double(i) * 0.025) { z.linie([P(-5, 0), P(-1, 4), P(6, -4)], 3, z.p.g) }
                }
            }
        }
        z.grup(s == 0 ? 1 : s == 1 ? 1 - intre(t, 0, 0.4) : 0) { $0.text(195, 262, d["mare"].text, 150, .centru) }
        if c["inel"].bool == true, let f = d["rare"].inturi.first { z.grup(intre(t, 0.2, 0.6)) { $0.cerc(poz(f).x, poz(f).y, mix(60, 24, intre(t, 0.2, 1)), z.p.a, contur: 6) } }
    }
    static func bare(_ z: Creion, _ d: J, _ s: Int, _ t: Double) {
        let b = d["bare"].lista, m = b.compactMap { $0["valoare"].nr }.max() ?? 1, h = 340 / Double(max(1, b.count)), sc = d["scene"].lista
        z.text(26, 34, d["titlu"].text)
        for (i, x) in b.enumerated() where d["scene"][s]["arata"].inturi.contains(i) {
            let vechi = s > (sc.firstIndex { $0["arata"].inturi.contains(i) } ?? 0), k = vechi ? 1 : intre(t, 0.3, 2.2), y = h * Double(i), v = x["valoare"].nr ?? 0, un = x["unitate"].text
            z.text(26, 84 + y, x["nume"].text, 20); z.text(364, 84 + y, s < (d["ascunde"].int ?? 0) ? "?" : nr(v * k) + (un.isEmpty ? "" : " " + un), 24, .dreapta)
            z.grup(0.16) { $0.rect(26, 96 + y, 338, h * 0.4, 12, z.p.k) }; z.rect(26, 96 + y, max(6, 338 * v / m * k), h * 0.4, 12, d["accent"].int == i ? z.p.a : z.p.k)
        }
    }

    // MARK: pași legați, cu un semn care trece de la unul la altul
    static func pasi(_ z: Creion, _ d: J, _ s: Int, _ t: Double) {
        let p = d["pasi"].lista.map(\.text), n = p.count, roata = d["desen"].text == "roata", sus = roata ? 168.0 : 14, h = (426 - sus) / Double(max(1, n)), hc = min(h - 16, 78)
        func y(_ i: Int) -> Double { sus + h * Double(i) }
        let c = d["scene"][s], a = c["activ"].inturi; guard n > 0, !a.isEmpty else { return }
        if roata {
            let b = c["roata"].text, v = b == "merge" ? 190.0 : b == "abs" ? 120 : 0
            z.linie([P(0, 138), P(390, 138)], 7)
            z.grup(0.5) { z in for i in 0..<6 { let x = Double(i) * 90 - (t * (b == "merge" ? 180 : 130)).truncatingRemainder(dividingBy: 90); z.linie([P(x, 148), P(x + 44, 148)], 5) } }
            z.grup(la: 195, 76) { z in
                z.cerc(0, 0, 58); z.cerc(0, 0, 36, z.p.g); z.grup(rot: (v * t).truncatingRemainder(dividingBy: 360)) { z in for q in [P(0, 34), P(34, 0), P(24, 24), P(-24, 24)] { z.linie([q, P(-q.x, -q.y)], 8) } }; z.cerc(0, 0, 11)
                var f = Path(); f.addArc(center: .zero, radius: 57, startAngle: .degrees(-53.5), endAngle: .degrees(-12), clockwise: false); z.grup(b == "merge" || b == "abs" && Int(t * 5) % 2 == 1 ? 0.25 : 1) { $0.contur(f, 15, z.p.a) }
            }
            z.text(376, 36, c["stare"].text, 18, .dreapta)
        }
        z.grup(0.35) { $0.linie([P(52, y(0) + hc / 2), P(52, y(n - 1) + hc / 2)], 5) }
        let ritm = c["ritm"].nr
        if let q = d["ciclu"].int {
            var f = Path(); let jos = y(n - 1) + hc / 2, s0 = y(q) + hc / 2; f.move(to: P(352, jos)); f.addLine(to: P(366, jos)); f.addQuadCurve(to: P(376, jos - 10), control: P(376, jos)); f.addLine(to: P(376, s0 + 10)); f.addQuadCurve(to: P(366, s0), control: P(376, s0)); f.addLine(to: P(352, s0))
            z.grup(ritm != nil ? 1 : 0.3) { $0.contur(f, 5, z.p.a, dash: [10, 8], faza: t * 40) }
        }
        let vizibili = c["arata"].exista ? c["arata"].inturi : Array(0..<n)
        for i in 0..<n {
            z.rect(26, y(i), 326, hc, 18, z.p.g)
            z.grup(vizibili.contains(i) ? 1 : 0.25) { z in z.rect(26, y(i), 326, hc, 18, z.p.p); z.cerc(60, y(i) + hc / 2, 18, z.p.g); z.text(60, y(i) + hc / 2 + 6, "\(i + 1)", 17, .centru); z.randuri(92, y(i) + hc / 2, p[i], 18, 25, .stanga, z.p.pk) }
        }
        guard s > 0 || c["semn"].bool == true else { return }
        let pas = ritm ?? 2.4, k = Int(max(0, t - 0.4) / pas)
        func la(_ k: Int) -> Int { min(n - 1, ritm != nil ? a[k % a.count] : a[min(a.count - 1, k)]) }
        let inainte = k == 0 ? (s > 0 ? d["scene"][s - 1]["activ"].inturi.last ?? la(0) : la(0)) : la(k - 1), u = (max(0, t - 0.4) - Double(k) * pas) / min(0.45, pas * 0.5)
        z.rect(22, mix(y(inainte), y(la(k)), intre(u, 0, 1)) - 4, 334, hc + 8, 21, nil, contur: 6, z.p.a)
    }

    // MARK: cronologie la scară; nu există anul 0
    static func ani(_ a: Int, _ b: Int) -> Int { b - a - (a < 0 && b > 0 ? 1 : 0) }
    static func cronologie(_ z: Creion, _ d: J, _ s: Int, _ t: Double) {
        let ev = d["ev"].lista, sc = d["scene"].lista, c = d["scene"][s]; guard let A = ev.first?["an"].nr, let B = ev.last?["an"].nr, B > A else { return }
        func y(_ i: Int) -> Double { 46 + ((ev[i]["an"].nr ?? A) - A) / (B - A) * 344 }
        z.linie([P(120, 46), P(120, mix(46.1, 390, s > 0 ? 1 : intre(t, 0.2, 1.6)))], 7)
        for (i, q) in d["arce"].lista.enumerated() where c["arce"].inturi.contains(i) {
            guard let a = q[0].int, let b = q[1].int, ev.indices.contains(a), ev.indices.contains(b) else { continue }
            let vechi = s > (sc.firstIndex { $0["arce"].inturi.contains(i) } ?? 0), k = vechi ? 1 : intre(t, 1.6, 3.4), m = (y(a) + y(b)) / 2
            var f = Path(); f.move(to: P(104, y(a) + 8)); f.addQuadCurve(to: P(104, y(b) - 8), control: P(30, m)); z.contur(f.trimmedPath(from: 0, to: max(0.001, k)), 8, z.p.a)
            z.rect(4, m - 27, 104, 54, 14, z.p.a); z.text(56, m + 1, "\(Int((Double(ani(ev[a]["an"].int ?? 0, ev[b]["an"].int ?? 0)) * k).rounded()))", 22, .centru, z.p.g); z.text(56, m + 18, "de ani", 14, .centru, z.p.g)
        }
        for (i, e) in ev.enumerated() where c["ev"].inturi.contains(i) {
            let vechi = s > (sc.firstIndex { $0["ev"].inturi.contains(i) } ?? 0), an = e["an"].int ?? 0
            z.grup(vechi ? 1 : intre(t, 0.3 + Double(i) * 0.35, 0.8 + Double(i) * 0.35)) { z in
                z.grup(la: 120, y(i), sx: c["tare"].int == i ? 1.25 + 0.1 * sin(t * 4) : 1) { $0.cerc(0, 0, 15); $0.cerc(0, 0, 6, z.p.g) }
                z.text(150, y(i) - 4, an < 0 ? "\(-an) î.Hr." : "\(an)", 24); z.text(150, y(i) + 19, e["nume"].text, 17)
            }
        }
    }

    // MARK: alege; momentan are o singură figură, cele două linii
    static func alege(_ z: Creion, _ d: J, _ s: Int, _ t: Double, _ ales: Int?) {
        let c = d["scene"][s], p = d["scene"][max(0, s - 1)], v = d["variante"].lista.map(\.text), t1 = s == 0 ? 9 : t
        for y in [90.0, 200] { z.linie([P(95, y), P(295, y)], 8) }
        z.grup(mix(p["coduri"].nr ?? 1, c["coduri"].nr ?? 1, intre(t1, 0.3, 1.3))) { z in for (y, k) in [(90.0, 30.0), (200, -30)] { for (x, q) in [(95.0, -k), (295, k)] { z.linie([P(x + q, y - 30), P(x, y), P(x + q, y + 30)], 8) } } }
        z.grup(mix(p["rigla"].bool == true ? 1 : 0, c["rigla"].bool == true ? 1 : 0, intre(t1, 1.2, 2.2))) { z in for x in [95.0, 295] { z.linie([P(x, 50), P(x, 240)], 5, z.p.a, dash: [8, 8]) }; z.text(195, 151, "aceeași lungime", 20, .centru) }
        let gata = c["raspuns"].bool == true, corect = d["corect"].int
        for (i, x) in v.enumerated() {
            let r = varianta(i, din: v.count)
            z.grup(gata && i != corect ? 0.35 : 1) { z in z.rect(r.minX, r.minY, r.width, r.height, 23, z.p.p, contur: gata && i == corect || !gata && ales == i ? 7 : 0, z.p.a); z.text(195, r.minY + 30, x, 19, .centru, z.p.pk) }
        }
    }

    // MARK: capacul de borcan
    static func borcan(_ z: Creion, _ s: Int, _ t: Double) {
        let cald = s < 2 ? 0.35 : s == 2 ? intre(t, 0.3, 4) : 1, lat = s == 1 ? 0.5 * intre(t, 1, 2.5) : s >= 2 ? cald : 0, rot = s == 3 && t > 4 ? sin(min(1, (t - 4) / 1.6) * .pi / 2) : 0
        if s == 0 || s == 2 || (s == 3 && t < 3.6) { for (x, y) in [(150.0, 96.0), (195, 84), (240, 96)] { z.linie([P(x, 6), P(x, y)], 9, Color(0x1d7fd1), dash: [16, 16], faza: -t * 90) } }
        var b = Path(); b.move(to: P(96, 150)); b.addLine(to: P(294, 150)); b.addLine(to: P(294, 186)); b.addQuadCurve(to: P(326, 234), control: P(326, 200)); b.addLine(to: P(326, 384)); b.addQuadCurve(to: P(290, 420), control: P(326, 420)); b.addLine(to: P(100, 420)); b.addQuadCurve(to: P(64, 384), control: P(64, 420)); b.addLine(to: P(64, 234)); b.addQuadCurve(to: P(96, 186), control: P(64, 200)); b.closeSubpath()
        z.grup(0.92) { $0.c.fill(b, with: .color(z.p.p)) }
        var g = Path(); g.move(to: P(84, 262)); g.addQuadCurve(to: P(306, 262), control: P(195, 296)); g.addLine(to: P(306, 378)); g.addQuadCurve(to: P(282, 402), control: P(306, 402)); g.addLine(to: P(108, 402)); g.addQuadCurve(to: P(84, 378), control: P(84, 402)); g.closeSubpath()
        z.c.fill(g, with: .color(Color(0xd8543a))); for (x, y, r) in [(140.0, 330.0, 22.0), (212, 356, 26), (254, 318, 18)] { z.cerc(x, y, r, Color(0xf0836b)) }
        z.linie([P(96, 150), P(96, 186)], 6); z.linie([P(294, 150), P(294, 186)], 6)
        z.grup(la: 195, 130 - rot * 34, rot: -rot * 9, sx: 1 + lat * 0.07, sy: 1) { z in
            z.rect(-112, -32, 224, 62, 12, Color(0x5d6b76)); z.grup(cald) { $0.rect(-112, -32, 224, 62, 12, Color(0xe0386f)) }
            z.grup(0.55) { z in for x in stride(from: -90.0, through: 90, by: 30) { z.linie([P(x, -20), P(x, 18)], 5, z.p.g) } }
        }
        if s == 1 || s == 2 { z.grup(lat) { z in z.linie([P(62, 130), P(30, 130)], 7); z.linie([P(42, 118), P(30, 130), P(42, 142)], 7); z.linie([P(328, 130), P(360, 130)], 7); z.linie([P(348, 118), P(360, 130), P(348, 142)], 7) } }
        z.text(195, 222, s == 1 ? "desen mult exagerat" : s == 2 ? "sticla: încă rece" : "", 18, .centru, z.p.pk)
    }

    // MARK: scene simple pentru reels scrise pe loc de AI
    static func liber(_ z: Creion, _ d: J, _ s: Int, _ t: Double) {
        let x = d["scene"][s], et = x["eticheta"].text
        z.grup(intre(t, 0, 0.35)) { z in
            switch x["tip"].text {
            case "numar": let n = x["numar"].text; z.text(195, 235, n, min(110, 620 / Double(max(3, n.count))), .centru); z.randuri(195, 300, et, 22, 28, .centru)
            case "comparatie":
                z.randuri(195, 60, et, 22, 28, .centru)
                for (e, n, X) in [("emoji_a", "a", 20.0), ("emoji_b", "b", 201)] { z.rect(X, 110, 169, 230, 24, z.p.p); z.text(X + 84, 225, x[e].text.isEmpty ? "•" : x[e].text, 76, .centru, z.p.pk); z.randuri(X + 84, 292, x[n].text, 17, 16, .centru, z.p.pk) }
            case "pasi":
                z.randuri(195, 40, et, 22, 28, .centru)
                for (k, p) in x["pasi"].lista.prefix(3).enumerated() { let y = 86 + Double(k) * 112; z.grup(Int(t / 1.6) % 3 == k ? 1 : 0.55) { z in z.rect(26, y, 338, 92, 20, z.p.p); z.text(56, y + 54, "\(k + 1)", 24, .stanga, z.p.pk); z.randuri(92, y + 46, p.text, 19, 25, .stanga, z.p.pk) } }
            default: z.text(195, 240 + sin(t * 2.4) * 8, x["emoji"].text.isEmpty ? "💡" : x["emoji"].text, 150, .centru); z.randuri(195, 320, et, 24, 26, .centru)
            }
        }
    }
}
