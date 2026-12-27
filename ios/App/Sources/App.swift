import SwiftUI
import Nucleu

@main struct LearningFeedApp: App {
    @State private var model = Pornire.model()
    @Environment(\.scenePhase) private var faza
    var body: some Scene {
        WindowGroup {
            FeedView(m: model).preferredColorScheme(model.foaie == nil && ["AI", "Electronică", "Embedded", "Automotive"].contains(model.pagina?.reel?.domeniu ?? "") ? .dark : .light)   // ceasul de sus se vede pe orice fundal
                .onChange(of: faza) { _, f in if f != .active { model.opreste() } }
        }
    }
}

enum Pornire {
    /// În Debug, testele din simulator pornesc cu stare goală: -proba, -pauza <secunde>, -reel <id> -la <secunda>, -ecran <nume>.
    @MainActor static func model() -> Model {
        #if DEBUG
        let d = UserDefaults.standard
        if CommandLine.arguments.contains("-proba") {
            let m = Model(proba: true, pauzaDupa: d.double(forKey: "pauza") > 0 ? d.double(forKey: "pauza") : 900)
            if let id = d.string(forKey: "reel"), let r = m.lot.first(where: { $0.id == id }) ?? Calcul(rawValue: id)?.reel({ $0.last! }) { m.deschide(r); m.opreste(); m.t = d.double(forKey: "la"); m.inghetat = true }
            switch d.string(forKey: "ecran") {
            case "meniu": m.foaie = .meniu
            case "surse": m.foaie = .surse(m.lot[0])
            case "simplu": m.foaie = .simplu(m.lot[0])
            case "clip": if let r = m.lot.first(where: { $0.clip != nil }) { m.foaie = .clip(r) }
            default: break
            }
            return m
        }
        #endif
        return Model()
    }
}

extension Font {
    static func onest(_ m: CGFloat, _ g: Font.Weight = .medium) -> Font { .custom(g == .heavy ? "Onest-ExtraBold" : g == .bold ? "Onest-Bold" : "Onest-Medium", size: m, relativeTo: .body) }
}

struct FeedView: View {
    @Bindable var m: Model
    var body: some View {
        GeometryReader { g in
            ScrollView(.vertical) {
                LazyVStack(spacing: 0) {
                    ForEach(m.pagini) { p in
                        Group {
                            switch p.fel {
                            case .reel(let r): ReelView(m: m, p: p, r: r)
                            case .pauza(let l, let min): PauzaView(m: m, p: p, reels: l, minute: min)
                            case .capat: CapatView(m: m)
                            }
                        }
                        .padding(.top, g.safeAreaInsets.top).padding(.bottom, max(8, g.safeAreaInsets.bottom - 8))
                        .frame(width: g.size.width, height: g.size.height + g.safeAreaInsets.top + g.safeAreaInsets.bottom)
                        .background(p.reel.map { Paleta.de($0.domeniu).g } ?? Paleta.ecran.g)
                    }
                }.scrollTargetLayout()
            }
            .scrollTargetBehavior(.paging).scrollPosition(id: $m.curent).scrollIndicators(.hidden).ignoresSafeArea().accessibilityIdentifier("feed")
        }
        .background(Paleta.de("AI").g.ignoresSafeArea())
        .overlay(alignment: .topTrailing) {
            HStack(spacing: 8) {
                buton(m.st.sunet ? "speaker.wave.2.fill" : "speaker.slash.fill", m.st.sunet ? "Oprește sunetul" : "Pornește sunetul") { m.comutaSunet() }
                buton("line.3.horizontal", "Meniu") { m.foaie = .meniu }
            }.padding(.trailing, 16).padding(.top, 16)
        }
        .overlay(alignment: .top) { mesaj }
        .animation(.easeOut(duration: 0.2), value: m.mesaj?.text)
        .sheet(item: $m.foaie) { f in
            switch f {
            case .simplu(let r): TextView(titlu: "Mai simplu") { Text(r.simplu).font(.onest(19)); if r.peloc == nil { Text("Reelul revine în feed peste 3 zile.").font(.onest(15)).foregroundStyle(.secondary) } }
            case .surse(let r): SurseView(r: r)
            case .clip(let r): ClipView(m: m, r: r)
            case .meniu: MeniuView(m: m)
            }
        }
        .sensoryFeedback(.selection, trigger: m.st.salvate.count)
    }
    private func buton(_ icon: String, _ t: String, _ f: @escaping () -> Void) -> some View {
        Button(action: f) { Image(systemName: icon).font(.system(size: 17, weight: .bold)).foregroundStyle(Color(0x14142b)).frame(width: 46, height: 46).background(.white, in: Circle()) }.accessibilityLabel(t)
    }
    @ViewBuilder private var mesaj: some View {
        if let x = m.mesaj {
            HStack(spacing: 10) {
                Text(x.text).font(.onest(15.5)).frame(maxWidth: .infinity, alignment: .leading)
                if let f = x.anuleaza { Button("Anulează") { m.mesaj = nil; f() }.font(.onest(15.5, .heavy)).foregroundStyle(Color(0x1c3fd8)).frame(minHeight: 44) }
            }
            .padding(.leading, 16).padding(.trailing, 14).padding(.vertical, 4).frame(minHeight: 52).foregroundStyle(Color(0x14142b))
            .background(.white, in: RoundedRectangle(cornerRadius: 18)).shadow(color: .black.opacity(0.2), radius: 12, y: 4).padding(.horizontal, 16).padding(.top, 72).transition(.move(edge: .top).combined(with: .opacity))
        }
    }
}

struct ReelView: View {
    let m: Model, p: Pagina, r: Reel
    private var pal: Paleta { .de(r.domeniu) }
    private var activ: Bool { m.curent == p.id }
    var body: some View {
        VStack(spacing: 0) {
            Progres(m: m, r: r, activ: activ, culoare: pal.k).padding(.top, 4)
            VStack(alignment: .leading, spacing: 1) {
                Text(r.domeniu).font(.onest(17, .heavy))
                if let x = r.peloc { Text(x == "generat" ? "generat pe loc, neverificat" : "calculat pe loc").font(.onest(13)) }
            }.frame(maxWidth: .infinity, alignment: .leading).frame(height: 54).padding(.trailing, 112)
            DesenView(m: m, p: p, r: r, activ: activ)
            Subtitrare(m: m, r: r, activ: activ).frame(height: 138)
            HStack(alignment: .top, spacing: 0) {
                let s = m.st.salvate.contains(r.id)
                actiune(s ? "bookmark.fill" : "bookmark", s ? "Salvat" : "Salvează") { m.comutaSalvat(r) }
                actiune("checkmark", "Știam deja") { m.stiam(r) }
                actiune("questionmark.circle", "N-am înțeles") { m.nAmInteles(r) }
                actiune("nosign", "Nu mă interesează") { m.nuMaIntereseaza(r) }
            }.padding(.horizontal, -8)
            HStack(spacing: 8) {
                Button { m.foaie = .surse(r) } label: { Text("Surse").frame(maxWidth: .infinity, minHeight: 46).overlay(Capsule().stroke(pal.k.opacity(0.45), lineWidth: 1.5)).contentShape(Capsule()) }
                if r.clip != nil { Button { m.foaie = .clip(r) } label: { Text("Aprofundează").foregroundStyle(pal.pk).frame(maxWidth: .infinity, minHeight: 46).background(pal.p, in: Capsule()) } }
            }.font(.onest(16, .bold)).padding(.top, 4)
        }
        .buttonStyle(.plain).foregroundStyle(pal.k).padding(.horizontal, 18).dynamicTypeSize(...DynamicTypeSize.large)
    }
    private func actiune(_ icon: String, _ t: String, _ f: @escaping () -> Void) -> some View {
        Button(action: f) { VStack(spacing: 5) { Image(systemName: icon).font(.system(size: 21, weight: .semibold)).frame(height: 24); Text(t).font(.onest(12.5)).multilineTextAlignment(.center).lineLimit(2).fixedSize(horizontal: false, vertical: true) }.frame(maxWidth: .infinity, minHeight: 60, alignment: .top).contentShape(Rectangle()) }
    }
}
/* Numai aceste trei vederi citesc timpul, ca restul ecranului să nu fie refăcut la fiecare cadru. */
struct Progres: View {
    let m: Model, r: Reel, activ: Bool, culoare: Color
    var body: some View {
        let t = activ ? m.t : 0, T = r.T
        HStack(spacing: 5) { ForEach(0..<4, id: \.self) { i in Capsule().fill(culoare.opacity(0.28)).overlay(alignment: .leading) { GeometryReader { g in Capsule().fill(culoare).frame(width: g.size.width * min(1, max(0, (t - T[i]) / (T[i + 1] - T[i])))) } }.clipShape(Capsule()) } }.frame(height: 4).accessibilityHidden(true)
    }
}
struct DesenView: View {
    let m: Model, p: Pagina, r: Reel, activ: Bool
    var body: some View {
        let t = activ ? m.t : 0, ales = p.ales
        GeometryReader { g in
            Canvas { c, s in Desen.deseneaza(r, la: t, ales: ales, in: c, size: s) }
                .contentShape(Rectangle())
                .onTapGesture { loc in
                    let k = min(g.size.width / 390, g.size.height / 440), x = (loc.x - (g.size.width - 390 * k) / 2) / k, y = (loc.y - (g.size.height - 440 * k) / 2) / k, n = r.date["variante"].lista.count
                    if r.sablon == "alege", r.scena(la: m.t) < 2, let v = (0..<n).first(where: { Desen.varianta($0, din: n).contains(CGPoint(x: x, y: y)) }) { p.ales = v } else { m.comuta() }
                }
                .accessibilityElement().accessibilityLabel("Animație").accessibilityAddTraits(.isButton).accessibilityIdentifier("desen")
                .overlay { if activ, !m.merge, !m.inghetat { Button { m.comuta() } label: { Text(m.laCapat ? "Mai vezi o dată" : "Continuă").font(.onest(18, .heavy)).foregroundStyle(Color(0x14142b)).padding(.horizontal, 24).frame(height: 50).background(.white, in: Capsule()).padding(6).background(Paleta.de(r.domeniu).g.opacity(0.6), in: Capsule()) } } }
        }
    }
}
struct Subtitrare: View {
    let m: Model, r: Reel, activ: Bool
    var body: some View {
        let s = r.subtitrare(la: activ ? m.t : 0)
        Text(s.text).font(.onest(s.intrebare ? 28 : 22, s.intrebare ? .heavy : .medium)).lineSpacing(s.intrebare ? -2 : 2).minimumScaleFactor(0.6).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).padding(.bottom, 10).accessibilityIdentifier("subtitrare")
    }
}
