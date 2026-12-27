import Foundation

public let revineDupa: TimeInterval = 3 * 86400

/// Tot ce ține minte aplicația. Cheia Gemini NU e aici: stă în Keychain și nu intră în copia de siguranță.
public struct Stare: Codable, Equatable, Sendable {
    public var domenii = Domeniu.toate, unul: String?, relaxare = false, mod = "lot", sunet = false
    public var vazute: [String: Date] = [:], revin: [String: Date] = [:], rare: [String: Int] = [:]
    public var salvate: [String] = [], stiam: [String] = [], ascunse: [String] = [], clipuri: [String] = []
    public var minute = 0.0
    /// Reels generate și salvate: nu există ca fișiere, deci se păstrează întregi.
    public var pastrate: [String: Reel] = [:]
    public init() {}
    public init(from d: Decoder) throws {
        let c = try d.container(keyedBy: CodingKeys.self)
        func ia<T: Decodable>(_ k: CodingKeys, _ i: T) -> T { (try? c.decodeIfPresent(T.self, forKey: k)) ?? i }
        domenii = ia(.domenii, domenii).filter(Domeniu.toate.contains); if domenii.isEmpty { domenii = Domeniu.toate }
        unul = ia(.unul, Optional<String>.none).flatMap { Domeniu.toate.contains($0) ? $0 : nil }
        relaxare = ia(.relaxare, false); mod = ia(.mod, "lot") == "mix" ? "mix" : "lot"; sunet = ia(.sunet, false)
        vazute = ia(.vazute, [:]); revin = ia(.revin, [:]); rare = ia(.rare, [:])
        salvate = ia(.salvate, []); stiam = ia(.stiam, []); ascunse = ia(.ascunse, []); clipuri = ia(.clipuri, []); minute = ia(.minute, 0)
        let s = Set(salvate); pastrate = ia(.pastrate, [:]).filter { s.contains($0.key) && $0.value.bun && $0.value.id == $0.key }
    }
    public var active: [String] { unul.map { [$0] } ?? domenii }
}

public struct Copie: Codable { public var aplicatie = "learningfeed", stare: Stare; public init(stare: Stare) { self.stare = stare } }
public enum EroareCopie: LocalizedError {
    case stricata, altaAplicatie
    public var errorDescription: String? { self == .stricata ? "Fișierul nu poate fi citit. Datele tale au rămas neschimbate." : "Fișierul nu e o copie făcută de aplicația asta. Datele tale au rămas neschimbate." }
}
public func exporta(_ s: Stare) throws -> Data { let e = JSONEncoder(); e.outputFormatting = [.prettyPrinted, .sortedKeys]; return try e.encode(Copie(stare: s)) }
public func importa(_ d: Data) throws -> Stare {
    guard let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { throw EroareCopie.stricata }
    guard o["aplicatie"] as? String == "learningfeed", let c = try? JSONDecoder().decode(Copie.self, from: d) else { throw EroareCopie.altaAplicatie }
    return c.stare
}

public func candidati(_ reels: [Reel], _ st: Stare, acum: Date) -> [Reel] {
    let active = Set(st.active), ascunse = Set(st.stiam + st.ascunse)
    return reels.filter { r in
        guard active.contains(r.domeniu), !ascunse.contains(r.id), !st.relaxare || r.usor else { return false }
        if let c = st.revin[r.id] { return c <= acum }
        return st.vazute[r.id] == nil
    }
}
/// `dupa` = domeniile din feed, în ordine; `inFeed` = ce e deja pus. Alt domeniu decât ultimul, temele rărite la urmă.
public func urmatorul(_ reels: [Reel], _ st: Stare, dupa: [String] = [], inFeed: Set<String> = [], acum: Date = Date()) -> Reel? {
    var c = candidati(reels, st, acum: acum).filter { !inFeed.contains($0.id) }
    let altul = c.filter { $0.domeniu != dupa.last }; if !altul.isEmpty { c = altul }
    func scor(_ i: Int, _ r: Reel) -> [Int] { [st.rare[r.tema] ?? 0, dupa.lastIndex(of: r.domeniu) ?? -1, st.revin[r.id] != nil ? 0 : 1, i] }
    return c.enumerated().min { scor($0.offset, $0.element).lexicographicallyPrecedes(scor($1.offset, $1.element)) }?.element
}

/// Data la care expiră semnătura contului Apple gratuit (7 zile).
public enum Semnatura {
    public static func expira(_ d: Data) -> Date? {
        guard let a = d.range(of: Data("<?xml".utf8)), let b = d.range(of: Data("</plist>".utf8), in: a.lowerBound..<d.endIndex),
              let o = try? PropertyListSerialization.propertyList(from: d.subdata(in: a.lowerBound..<b.upperBound), options: [], format: nil) as? [String: Any] else { return nil }
        return o["ExpirationDate"] as? Date
    }
    public static func anunt(_ e: Date?, acum: Date, fus: TimeZone = .current) -> String? {
        guard let e, e > acum, e.timeIntervalSince(acum) <= 86400 else { return nil }
        var c = Calendar(identifier: .gregorian); c.timeZone = fus
        let x = c.dateComponents([.hour, .minute], from: e)
        return "Aplicația expiră \(c.isDate(e, inSameDayAs: acum) ? "azi" : "mâine") la \(String(format: "%02d:%02d", x.hour ?? 0, x.minute ?? 0)). Reînnoiește-o cu Sideloadly."
    }
}
