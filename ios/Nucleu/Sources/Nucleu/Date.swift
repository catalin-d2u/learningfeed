import Foundation

/// Valoare JSON oarecare: datele desenelor diferă de la un șablon la altul.
public enum J: Codable, Equatable, Sendable, ExpressibleByStringLiteral, ExpressibleByIntegerLiteral, ExpressibleByFloatLiteral, ExpressibleByBooleanLiteral, ExpressibleByArrayLiteral, ExpressibleByDictionaryLiteral {
    case nimic, bool(Bool), nr(Double), text(String), lista([J]), obiect([String: J])
    public init(stringLiteral v: String) { self = .text(v) }
    public init(integerLiteral v: Int) { self = .nr(Double(v)) }
    public init(floatLiteral v: Double) { self = .nr(v) }
    public init(booleanLiteral v: Bool) { self = .bool(v) }
    public init(arrayLiteral e: J...) { self = .lista(e) }
    public init(dictionaryLiteral e: (String, J)...) { self = .obiect(Dictionary(e, uniquingKeysWith: { $1 })) }
    public init(from d: Decoder) throws {
        let c = try d.singleValueContainer()
        if c.decodeNil() { self = .nimic }
        else if let v = try? c.decode(Bool.self) { self = .bool(v) }
        else if let v = try? c.decode(Double.self) { self = .nr(v) }
        else if let v = try? c.decode(String.self) { self = .text(v) }
        else if let v = try? c.decode([J].self) { self = .lista(v) }
        else { self = .obiect(try c.decode([String: J].self)) }
    }
    public func encode(to e: Encoder) throws {
        var c = e.singleValueContainer()
        switch self {
        case .nimic: try c.encodeNil()
        case .bool(let v): try c.encode(v)
        case .nr(let v): try c.encode(v)
        case .text(let v): try c.encode(v)
        case .lista(let v): try c.encode(v)
        case .obiect(let v): try c.encode(v)
        }
    }
    public subscript(_ k: String) -> J { if case .obiect(let o) = self { return o[k] ?? .nimic }; return .nimic }
    public subscript(_ i: Int) -> J { if case .lista(let l) = self, l.indices.contains(i) { return l[i] }; return .nimic }
    public var lista: [J] { if case .lista(let l) = self { return l }; return [] }
    public var nr: Double? { if case .nr(let v) = self { return v }; return nil }
    public var int: Int? { nr.flatMap { abs($0) < 1e9 ? Int($0) : nil } }
    public var bool: Bool? { if case .bool(let v) = self { return v }; return nil }
    public var text: String { if case .text(let v) = self { return v }; return "" }
    public var exista: Bool { self != .nimic }
    public var inturi: [Int] { lista.compactMap(\.int) }
}

public struct Scena: Codable, Equatable, Sendable { public var fraze: [String]; public init(fraze: [String]) { self.fraze = fraze } }
public struct Sursa: Codable, Equatable, Sendable {
    public var titlu: String, autor: String, data: String, url: String?, licenta: String?
    public init(titlu: String, autor: String, data: String, url: String? = nil, licenta: String? = nil) { self.titlu = titlu; self.autor = autor; self.data = data; self.url = url; self.licenta = licenta }
}
public struct Clip: Codable, Equatable, Sendable { public var id: String, titlu: String, autor: String, limba: String }
public struct Timpi: Codable, Equatable, Sendable { public var fraze: [[Double]]; public var total: Double }

public struct Reel: Codable, Equatable, Identifiable, Sendable {
    public var id: String, domeniu: String, tema: String, usor: Bool, titlu: String, idee: String, sablon: String
    public var date: J, scene: [Scena], simplu: String, surse: [Sursa]
    public var clip: Clip?, nota: String?, peloc: String?
    public var timpi: Timpi

    /// Începutul fiecărei scene, apoi sfârșitul reelului.
    public var T: [Double] { timpi.fraze.map { $0.first ?? 0 } + [timpi.total] }
    public struct Fraza: Equatable, Sendable { public let text: String, t: Double, scena: Int }
    public var fraze: [Fraza] { zip(scene, timpi.fraze).enumerated().flatMap { i, p in zip(p.0.fraze, p.1).map { Fraza(text: $0, t: $1, scena: i) } } }
    public func scena(la t: Double) -> Int { let x = T; return (0..<4).last { t >= x[$0] } ?? 0 }
    public func fraza(la t: Double) -> Int { max(0, fraze.lastIndex { t >= $0.t } ?? 0) }
    /// În prima scenă rămâne pe ecran întrebarea întreagă, apoi câte o frază.
    public func subtitrare(la t: Double) -> (text: String, intrebare: Bool) {
        let f = fraze, k = fraza(la: t); guard f.indices.contains(k) else { return ("", false) }
        return f[k].scena == 0 ? (f[0...k].map(\.text).joined(separator: " "), true) : (f[k].text, false)
    }
    public var bun: Bool {
        scene.count == 4 && timpi.fraze.count == 4 && zip(scene, timpi.fraze).allSatisfy { !$0.fraze.isEmpty && $0.fraze.count == $1.count }
            && zip(T, T.dropFirst()).allSatisfy { $0 < $1 } && Domeniu.toate.contains(domeniu) && Sabloane.nume.contains(sablon)
    }
}
public enum Sabloane { public static let nume: Set<String> = ["schema", "semnal", "comparatie", "pasi", "cronologie", "alege", "borcan", "liber"] }
public enum Domeniu { public static let toate = ["AI", "Psihologie", "Electronică", "Embedded", "Automotive", "Cultură generală", "Politică", "Life hacks"] }

/// Lotul din aplicație. Un reel stricat este sărit, nu oprește aplicația.
public func citesteLot(_ dir: URL) -> [Reel] {
    guard let d = try? Data(contentsOf: dir.appendingPathComponent("index.json")), let ids = try? JSONDecoder().decode([String].self, from: d) else { return [] }
    return ids.compactMap { id in (try? Data(contentsOf: dir.appendingPathComponent("\(id).json"))).flatMap { try? JSONDecoder().decode(Reel.self, from: $0) } }.filter(\.bun)
}
