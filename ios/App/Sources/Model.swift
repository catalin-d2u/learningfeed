import SwiftUI
import Nucleu

enum Keychain {
    static let q: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "household.learningfeed", kSecAttrAccount as String: "gemini"]
    static func scrie(_ v: String?) -> Bool {
        SecItemDelete(q as CFDictionary); guard let v else { return true }
        var a = q; a[kSecValueData as String] = Data(v.utf8); a[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        return SecItemAdd(a as CFDictionary, nil) == errSecSuccess
    }
    static func citeste() -> String? { var a = q; a[kSecReturnData as String] = true; var o: AnyObject?; return SecItemCopyMatching(a as CFDictionary, &o) == errSecSuccess ? (o as? Data).map { String(decoding: $0, as: UTF8.self) } : nil }
}

@Observable final class Pagina: Identifiable {
    enum Fel { case reel(Reel), pauza([Reel], Int), capat }
    let id = UUID(), fel: Fel
    var ales: Int?
    var vazut = false
    var gata = false
    init(_ f: Fel) { fel = f }
    var reel: Reel? { if case .reel(let r) = fel { return r }; return nil }
    var eCapat: Bool { if case .capat = fel { return true }; return false }
    var ePauza: Bool { if case .pauza = fel { return true }; return false }
}
enum Foaie: Identifiable { case simplu(Reel), surse(Reel), clip(Reel), meniu
    var id: String { switch self { case .simplu(let r): "s" + r.id; case .surse(let r): "u" + r.id; case .clip(let r): "c" + r.id; case .meniu: "m" } } }

@MainActor @Observable final class Model {
    let lot: [Reel]
    private(set) var pagini: [Pagina] = []
    var curent: UUID? { didSet { if curent != oldValue { arata() } } }
    var st: Stare { didSet { if st != oldValue { salveaza() } } }
    var t = 0.0
    var merge = false
    var foaie: Foaie? { didSet { schimbaFoaia(oldValue != nil) } }
    var mesaj: (text: String, anuleaza: (() -> Void)?)?
    var areCheie: Bool
    var lucreaza = false
    var oprit: String?
    let expira: Date?
    var inghetat = false
    let voce = Voce()
    let pauzaDupa: Double
    let fisier: URL?
    @ObservationIgnored private var ceas: CADisplayLink?
    @ObservationIgnored private var ultim = 0.0
    @ObservationIgnored private var activ = 0.0
    @ObservationIgnored private var privit = 0.0
    @ObservationIgnored private var minuteNoi = 0.0
    @ObservationIgnored private var mergea = false
    @ObservationIgnored private var filtre = ""
    @ObservationIgnored private var kMesaj = 0
    @ObservationIgnored private var descoperit: [Reel] = []
    @ObservationIgnored private var gata: [Reel] = []
    @ObservationIgnored private var calcFolosite = Set<Calcul>()
    @ObservationIgnored private var artFolosite = Set<String>()
    @ObservationIgnored private var dupaCate = 0

    init(proba: Bool = false, pauzaDupa: Double = 900) {
        self.pauzaDupa = pauzaDupa
        lot = citesteLot(Bundle.main.bundleURL.appendingPathComponent("reels"))
        let dir = URL.applicationSupportDirectory; try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let f = dir.appendingPathComponent("stare.json"); fisier = proba ? nil : f
        st = proba ? Stare() : (try? Data(contentsOf: f)).flatMap { try? JSONDecoder().decode(Stare.self, from: $0) } ?? Stare()
        areCheie = !proba && Keychain.citeste() != nil
        expira = Bundle.main.url(forResource: "embedded", withExtension: "mobileprovision").flatMap { try? Data(contentsOf: $0) }.flatMap(Semnatura.expira)
        voce.intrerupt = { [weak self] in self?.opreste() }
        umple(); curent = pagini.first?.id; arata()
        if let a = Semnatura.anunt(expira, acum: Date()) { spune(a, sec: 8) }
    }
    private func salveaza() { guard let fisier else { return }; do { try JSONEncoder().encode(st).write(to: fisier, options: .atomic) } catch { spune("Telefonul nu mă lasă să salvez progresul.") } }

    func spune(_ x: String, sec: Double = 5, anuleaza: (() -> Void)? = nil) {
        kMesaj += 1; let k = kMesaj; mesaj = (x, anuleaza); Task { try? await Task.sleep(for: .seconds(sec)); if k == kMesaj { mesaj = nil } }
    }

    // MARK: ce urmează
    var i: Int { pagini.firstIndex { $0.id == curent } ?? 0 }
    var pagina: Pagina? { pagini.first { $0.id == curent } }
    var peLoc: Bool { st.mod == "mix" && !st.relaxare }
    private func alege() -> Reel? {
        let reels = pagini.compactMap(\.reel), dupa = reels.map(\.domeniu)
        func generat() -> Reel? {
            guard peLoc else { return nil }
            let act = st.active, g = gata.firstIndex { act.contains($0.domeniu) }, c = Calcul.allCases.filter { !calcFolosite.contains($0) && act.contains($0.domeniu) }, k = c.first { $0.domeniu != dupa.last } ?? c.first
            if let k, g == nil || reels.last(where: { $0.peloc != nil })?.peloc != "calculat" { calcFolosite.insert(k); return k.reel() }
            return g.map { gata.remove(at: $0) }
        }
        let r = (dupaCate >= 2 ? generat() : nil) ?? urmatorul(lot, st, dupa: dupa, inFeed: Set(reels.map(\.id))) ?? generat()
        if let r { dupaCate = r.peloc == nil ? dupaCate + 1 : 0 }; return r
    }
    /// Ține mereu două reels pregătite după cel de pe ecran; ultima pagină e capătul.
    func umple() {
        if pagini.last?.eCapat != true { pagini.append(Pagina(.capat)) }
        let asteapta = pagina?.eCapat == true, baza = asteapta ? i - 1 : curent == nil ? -1 : i; var primul: Pagina?
        while pagini.count - 2 - baza < 2, let r = alege() { let p = Pagina(.reel(r)); pagini.insert(p, at: pagini.count - 1); primul = primul ?? p }
        if asteapta, let primul { curent = primul.id }
        pregateste()
    }
    private func pregateste() {
        guard !lucreaza, oprit == nil, peLoc, gata.filter({ st.active.contains($0.domeniu) }).count < 2, let cheie = Keychain.citeste() else { return }
        lucreaza = true
        Task {
            var e: String?
            for _ in 0..<3 {
                guard let (d, x) = Generator.subiect(st.active, folosite: artFolosite, ultim: gata.last?.domeniu) else { e = "Pentru domeniile alese nu mai sunt subiecte de generat azi."; break }
                artFolosite.insert(x)
                do { gata.append(try await Generator().genereaza(cheie: cheie, domeniu: d, titlu: x)); e = nil; break }
                catch { e = error.localizedDescription; if !["articol", "cifra", "forma", "raspuns"].contains((error as? Eroare)?.cod ?? "") { break } }
            }
            lucreaza = false; oprit = e; if e == nil { umple() }
        }
    }
    func reincearca() { oprit = nil; umple() }
    func schimbat() { let k = i; pagini.removeSubrange((k + 1)...); if pagina?.eCapat == true { oprit = nil; umple() } else { reincearca() } }
    func deschide(_ r: Reel) { let p = Pagina(.reel(r)); pagini.insert(p, at: min(i + 1, pagini.count)); foaie = nil; curent = p.id }
    func reia() {
        st.vazute = [:]; foaie = nil; let c = pagina, nou = Pagina(.capat); calcFolosite = []
        pagini = c.map { $0.eCapat ? [$0] : [$0, nou] } ?? [nou]; oprit = nil; umple(); spune("Reels-urile văzute intră din nou în feed.")
    }
    func gaseste(_ id: String) -> Reel? { st.pastrate[id] ?? lot.first { $0.id == id } }
    var salvate: [Reel] { st.salvate.reversed().compactMap(gaseste) }
    func urmatoarea() { let k = i + 1; if pagini.indices.contains(k) { withAnimation(.easeInOut(duration: 0.35)) { curent = pagini[k].id } } }

    // MARK: redarea
    private func arata() { voce.taci(); t = 0; privit = 0; merge = false; umpleDupa(); porneste() }
    private func umpleDupa() { if !pagini.isEmpty, curent != nil { umple() } }
    func porneste() {
        guard let r = pagina?.reel, foaie == nil else { return }
        if t >= r.timpi.total - 0.05 { t = 0 }; merge = true; ultim = CACurrentMediaTime()
        if st.sunet, !voce.porneste(r, la: t) { spune(r.peloc == nil ? "Vocea acestui reel nu poate porni. Textul rămâne pe ecran." : "Telefonul nu are o voce românească. Textul rămâne pe ecran.") }
        if ceas == nil { let c = CADisplayLink(target: Tic { [weak self] in self?.pas() }, selector: #selector(Tic.tic)); c.add(to: .main, forMode: .common); ceas = c }
    }
    func opreste() { merge = false; voce.taci(); ceas?.invalidate(); ceas = nil }
    func comuta() { merge ? opreste() : porneste() }
    func comutaSunet() { st.sunet.toggle(); if st.sunet { t = 0; if pagina?.reel != nil { porneste() } } else { voce.taci(); voce.sesiune(false) } }
    var laCapat: Bool { pagina?.reel.map { t >= $0.timpi.total - 0.05 } ?? false }
    private func pas() {
        let n = CACurrentMediaTime(), d = min(0.1, n - ultim); ultim = n; guard merge, let p = pagina, let r = p.reel else { return }
        t = min(r.timpi.total, (st.sunet ? voce.timp(t, d, total: r.timpi.total) : nil) ?? t + d); activ += d; privit += d; minuteNoi += d / 60
        if privit >= 8, !p.vazut {
            p.vazut = true; var s = st; if r.peloc == nil { s.vazute[r.id] = Date(); if let c = s.revin[r.id], c <= Date() { s.revin[r.id] = nil } }
            s.minute += minuteNoi; minuteNoi = 0; st = s; descoperit.append(r)
        }
        if activ >= pauzaDupa, pagini.indices.contains(i + 1), pagini[i + 1].reel != nil {
            pagini.insert(Pagina(.pauza(descoperit.suffix(6), max(1, Int((activ / 60).rounded())))), at: i + 1); activ = 0; descoperit = []
        }
        if t >= r.timpi.total - 0.05 { t = r.timpi.total; opreste() }
    }
    private final class Tic: NSObject { let f: @MainActor () -> Void; init(_ f: @escaping @MainActor () -> Void) { self.f = f }; @objc func tic() { MainActor.assumeIsolated { f() } } }

    // MARK: butoanele unui reel
    func comutaSalvat(_ r: Reel) {
        var s = st; if let k = s.salvate.firstIndex(of: r.id) { s.salvate.remove(at: k); s.pastrate[r.id] = nil } else { s.salvate.append(r.id); if r.peloc != nil { s.pastrate[r.id] = r } }; st = s
    }
    private func inapoiLa(_ r: Reel) { if let p = pagini.first(where: { $0.reel?.id == r.id }) { withAnimation { curent = p.id } } }
    func stiam(_ r: Reel) { if r.peloc == nil { st.stiam.append(r.id) }; urmatoarea(); spune("Nu ți-l mai arăt.") { [self] in st.stiam.removeAll { $0 == r.id }; inapoiLa(r) } }
    func nuMaIntereseaza(_ r: Reel) {
        var s = st; if r.peloc == nil { s.ascunse.append(r.id) }; s.rare[r.tema, default: 0] += 1; st = s; urmatoarea()
        spune("Îl ascund și aduc mai rar tema asta.") { [self] in var s = st; s.ascunse.removeAll { $0 == r.id }; let n = (s.rare[r.tema] ?? 1) - 1; s.rare[r.tema] = n > 0 ? n : nil; st = s; inapoiLa(r) }
    }
    func nAmInteles(_ r: Reel) { if r.peloc == nil { st.revin[r.id] = Date() + revineDupa }; foaie = .simplu(r) }

    // MARK: ferestre
    private var semnFiltre: String { "\(st.domenii)|\(st.unul ?? "")|\(st.relaxare)|\(st.mod)|\(areCheie)" }
    private func schimbaFoaia(_ eraDeschisa: Bool) {
        if foaie != nil { if !eraDeschisa { mergea = merge; filtre = semnFiltre }; opreste() }
        else if eraDeschisa { if filtre != semnFiltre { schimbat() }; if mergea { mergea = false; porneste() } }
    }
    func cheie(_ k: String?) -> Bool { let ok = Keychain.scrie(k); areCheie = Keychain.citeste() != nil; oprit = nil; return ok }
    func incarca(_ s: Stare) { let sunet = st.sunet; st = s; st.sunet = sunet }
}
