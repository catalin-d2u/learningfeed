import SwiftUI
import UniformTypeIdentifiers
import WebKit
import Nucleu

struct Mare: ButtonStyle {
    var alt = false
    func makeBody(configuration c: Configuration) -> some View { c.label.font(.onest(16, .heavy)).padding(.horizontal, 18).frame(minHeight: 48).foregroundStyle(alt ? Color(0x14142b) : .white).background(alt ? Color(0xdfe3f3) : Color(0x1c3fd8), in: Capsule()).opacity(c.isPressed ? 0.7 : 1) }
}
struct ListaReels: View {
    let reels: [Reel], f: (Reel) -> Void
    var body: some View { ForEach(reels) { r in Button { f(r) } label: { VStack(alignment: .leading, spacing: 2) { Text(r.titlu).font(.onest(16.5, .bold)); Text(r.domeniu).font(.onest(14)).opacity(0.75) }.frame(maxWidth: .infinity, minHeight: 46, alignment: .leading).contentShape(Rectangle()) }.buttonStyle(.plain) } }
}

struct PauzaView: View {
    let m: Model, p: Pagina, reels: [Reel], minute: Int
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Spacer()
            if p.gata {
                Text("Gata pe acum").font(.onest(34, .heavy)); Text("Progresul e salvat. Poți închide aplicația.").font(.onest(17))
                Button("Mai stau puțin") { m.urmatoarea() }.buttonStyle(Mare(alt: true))
            } else {
                Text("Ce ai descoperit").font(.onest(34, .heavy)); Text("Ai stat aici cam \(minute) \(minute == 1 ? "minut" : "minute").").font(.onest(17))
                ForEach(reels) { r in Divider(); Text(r.idee).font(.onest(16.5)).fixedSize(horizontal: false, vertical: true) }
                HStack(spacing: 10) {
                    Button { m.urmatoarea() } label: { Text("Continuă").frame(maxWidth: .infinity) }
                    Button { p.gata = true } label: { Text("Gata").frame(maxWidth: .infinity) }
                }.buttonStyle(Mare()).padding(.top, 8)
            }
            Spacer()
        }.padding(.horizontal, 18).foregroundStyle(Paleta.ecran.k).dynamicTypeSize(...DynamicTypeSize.large)
    }
}
struct CapatView: View {
    let m: Model
    var body: some View {
        let sal = Array(m.salvate.prefix(4)), clipuri = Array(m.lot.filter { $0.clip != nil && m.st.vazute[$0.id] != nil && !m.st.clipuri.contains($0.id) }.prefix(3))
        VStack(alignment: .leading, spacing: 10) {
            Spacer()
            if m.lot.isEmpty { Text("Lipsesc reels-urile").font(.onest(34, .heavy)); Text("Instalează din nou aplicația peste cea de acum.").font(.onest(17)) }
            else if m.lucreaza && m.peLoc { Text("Pregătesc următorul reel").font(.onest(34, .heavy)); Text("Caut un articol și îl transform în reel. Durează câteva secunde.").font(.onest(17)); ProgressView().tint(Paleta.ecran.k) }
            else {
                Text("Atât deocamdată").font(.onest(34, .heavy))
                Text(m.oprit != nil && m.peLoc ? "Generarea pe loc s-a oprit: \(m.oprit!)" : m.st.relaxare ? "Ai trecut prin toate reels-urile ușoare din domeniile alese." : "Ai trecut prin toate reels-urile din domeniile alese.").font(.onest(17))
                if !sal.isEmpty { Text("Salvate de tine").font(.onest(16, .heavy)).padding(.top, 8); ListaReels(reels: sal) { m.deschide($0) } }
                if !clipuri.isEmpty { Text("Clipuri nedeschise").font(.onest(16, .heavy)).padding(.top, 8); ListaReels(reels: clipuri) { m.foaie = .clip($0) } }
                VStack(alignment: .leading, spacing: 8) {
                    if m.oprit != nil && m.peLoc { Button("Încearcă din nou") { m.reincearca() }.buttonStyle(Mare()) }
                    Button("Schimbă domeniile") { m.foaie = .meniu }.buttonStyle(Mare())
                    if !m.st.vazute.isEmpty { Button("Ia-o de la capăt") { m.reia() }.buttonStyle(Mare(alt: true)) }
                }.padding(.top, 8)
            }
            Spacer()
        }.frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 18).foregroundStyle(Paleta.ecran.k).dynamicTypeSize(...DynamicTypeSize.large)
    }
}

struct TextView<C: View>: View {
    let titlu: String; @ViewBuilder let continut: C; @Environment(\.dismiss) private var inchide
    var body: some View {
        NavigationStack {
            ScrollView { VStack(alignment: .leading, spacing: 14) { continut }.frame(maxWidth: .infinity, alignment: .leading).padding(18) }
                .navigationTitle(titlu).navigationBarTitleDisplayMode(.inline).toolbar { ToolbarItem(placement: .confirmationAction) { Button("Închide") { inchide() } } }
        }.presentationDetents([.medium, .large]).presentationBackground(.white).foregroundStyle(Color(0x14142b))
    }
}
struct SurseView: View {
    let r: Reel
    var body: some View {
        TextView(titlu: "Surse") {
            if let n = r.nota { Text(n).font(.onest(16)) }
            ForEach(Array(r.surse.enumerated()), id: \.offset) { _, s in
                Divider()
                VStack(alignment: .leading, spacing: 4) {
                    if let u = s.url.flatMap(URL.init), u.scheme == "https" { Link(s.titlu, destination: u).font(.onest(17, .bold)).multilineTextAlignment(.leading) } else { Text(s.titlu).font(.onest(17, .bold)) }
                    Text([s.autor, s.data, s.licenta.map { "licență \($0)" }].compactMap { $0 }.joined(separator: " · ")).font(.onest(14.5)).foregroundStyle(.secondary)
                }
            }
            Divider(); Text(r.peloc == nil ? "Textul este rescris cu ajutorul AI după aceste surse. Desenul și vocea sunt făcute pentru aplicație." : "Desenul e făcut de aplicație.").font(.onest(14.5)).foregroundStyle(.secondary)
        }
    }
}

/// Playerul oficial YouTube, fără nimic peste el; dispare odată cu fereastra.
struct ClipView: View {
    let m: Model, r: Reel; @Environment(\.dismiss) private var inchide
    var body: some View {
        if let c = r.clip {
            VStack(alignment: .leading, spacing: 12) {
                YouTube(id: c.id).aspectRatio(16 / 9, contentMode: .fit).background(.black)
                VStack(alignment: .leading, spacing: 10) {
                    Text(c.titlu).font(.onest(23, .heavy)); Text("\(c.autor), pe YouTube, în \(c.limba).").font(.onest(16))
                    Link("Nu pornește? Deschide-l în YouTube", destination: URL(string: "https://www.youtube.com/watch?v=\(c.id)")!).font(.onest(16, .bold)).frame(minHeight: 44)
                    Button { inchide() } label: { Text("Înapoi la reel").frame(maxWidth: .infinity) }.buttonStyle(Mare())
                }.padding(.horizontal, 18)
                Spacer()
            }.padding(.top, 24).foregroundStyle(Color(0x14142b)).presentationDragIndicator(.visible).onAppear { if !m.st.clipuri.contains(r.id) { m.st.clipuri.append(r.id) } }
        }
    }
}
struct YouTube: UIViewRepresentable {
    let id: String
    func makeUIView(context: Context) -> WKWebView {
        let c = WKWebViewConfiguration(); c.allowsInlineMediaPlayback = true; let w = WKWebView(frame: .zero, configuration: c); w.isOpaque = false; w.backgroundColor = .black; w.scrollView.isScrollEnabled = false
        /* YouTube cere ca playerul să știe ce aplicație îl folosește: adresa de bază ține loc de Referer. */
        let baza = "https://" + (Bundle.main.bundleIdentifier ?? "local.household.learningfeed").lowercased()
        w.loadHTMLString("<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><meta name=referrer content=strict-origin-when-cross-origin><style>html,body{margin:0;height:100%;background:#000}iframe{width:100%;height:100%;border:0}</style><iframe src='https://www.youtube.com/embed/\(id)?playsinline=1&rel=0&origin=\(baza)' allow='autoplay; encrypted-media; picture-in-picture; fullscreen' allowfullscreen referrerpolicy=strict-origin-when-cross-origin></iframe>", baseURL: URL(string: baza))
        return w
    }
    func updateUIView(_ w: WKWebView, context: Context) {}
    static func dismantleUIView(_ w: WKWebView, coordinator: ()) { w.loadHTMLString("", baseURL: nil) }
}

struct CopieDoc: FileDocument {
    static let readableContentTypes: [UTType] = [.json]; var d: Data
    init(d: Data) { self.d = d }
    init(configuration: ReadConfiguration) throws { d = configuration.file.regularFileContents ?? Data() }
    func fileWrapper(configuration: WriteConfiguration) throws -> FileWrapper { FileWrapper(regularFileWithContents: d) }
}
struct MeniuView: View {
    @Bindable var m: Model; @Environment(\.dismiss) private var inchide
    @State private var cheie = ""
    @State private var mesajCheie = ""
    @State private var mesajCopie = ""
    @State private var exporta = false
    @State private var importa = false
    var body: some View {
        NavigationStack {
            Form {
                Section("Ce domenii intră în feed") {
                    ForEach(Domeniu.toate, id: \.self) { d in
                        let da = m.st.domenii.contains(d)
                        Button { if !da { m.st.domenii = Domeniu.toate.filter { m.st.domenii.contains($0) || $0 == d } } else if m.st.domenii.count > 1 { m.st.domenii.removeAll { $0 == d } } } label: {
                            HStack { Image(systemName: da ? "checkmark.square.fill" : "square").foregroundStyle(Color(0x1c3fd8)).font(.system(size: 21)); Text(d); Spacer() }.contentShape(Rectangle())
                        }.buttonStyle(.plain).accessibilityIdentifier("domeniu-\(d)").accessibilityValue(da ? "da" : "nu")
                    }
                    Picker("Doar un domeniu", selection: $m.st.unul) { Text("Nu, amestecă").tag(String?.none); ForEach(Domeniu.toate, id: \.self) { Text($0).tag(String?.some($0)) } }
                }
                Section { Toggle("Relaxare", isOn: $m.st.relaxare) } footer: { Text("Doar reels ușoare, bune când ești obosit. Oprește și generarea pe loc.") }
                Section {
                    Picker("De unde vin", selection: $m.st.mod) { Text("Doar lotul").tag("lot"); Text("Lotul și generate pe loc").tag("mix") }
                    if m.st.mod == "mix" {
                        SecureField(m.areCheie ? "O cheie Gemini e salvată" : "Cheia Gemini (gratuită)", text: $cheie).textInputAutocapitalization(.never).autocorrectionDisabled()
                        Button("Salvează cheia") { let k = cheie.trimmingCharacters(in: .whitespacesAndNewlines); mesajCheie = k.isEmpty ? "Lipește întâi cheia." : m.cheie(k) ? "Cheia e salvată pe acest telefon." : "Telefonul nu m-a lăsat să salvez cheia."; cheie = "" }
                        if m.areCheie { Button("Șterge cheia", role: .destructive) { _ = m.cheie(nil); mesajCheie = "Cheia a fost ștearsă." } }
                        if !mesajCheie.isEmpty { Text(mesajCheie) }
                    }
                } header: { Text("Reels") } footer: { Text("Cele generate pe loc sunt calculate în aplicație sau, cu o cheie din Google AI Studio, scrise de AI din Wikipedia și neverificate.") }
                Section("Salvate") { if m.salvate.isEmpty { Text("Încă nimic. Apasă „Salvează” la un reel care îți place.") } else { ListaReels(reels: m.salvate) { m.deschide($0) } } }
                Section {
                    Button("Salvează o copie") { exporta = true }; Button("Încarcă o copie") { importa = true }; if !mesajCopie.isEmpty { Text(mesajCopie) }
                } header: { Text("Copie de siguranță") } footer: { Text("Progresul stă doar pe acest telefon. Copia nu conține cheia Gemini.") }
                Section("Progres") {
                    let v = m.lot.filter { m.st.vazute[$0.id] != nil }.count, min = Int(m.st.minute.rounded())
                    Text("Ai văzut \(v) din \(m.lot.count) reels din lot și ai petrecut aici cam \(min) \(min == 1 ? "minut" : "minute").")
                    if let e = m.expira { Text("Semnătura aplicației expiră pe \(e.formatted(Date.FormatStyle(date: .long, time: .shortened, locale: Locale(identifier: "ro_RO")))).") }
                    Button("Arată din nou reels-urile văzute") { m.reia() }
                }
            }
            .font(.onest(16)).navigationTitle("Meniu").navigationBarTitleDisplayMode(.inline).toolbar { ToolbarItem(placement: .confirmationAction) { Button("Închide") { inchide() } } }
            .fileExporter(isPresented: $exporta, document: (try? Nucleu.exporta(m.st)).map(CopieDoc.init), contentType: .json, defaultFilename: "learningfeed") { r in if case .failure = r { mesajCopie = "Copia nu a putut fi salvată." } else { mesajCopie = "Copia e salvată." } }
            .fileImporter(isPresented: $importa, allowedContentTypes: [.json]) { r in
                guard case .success(let u) = r else { return }; let ok = u.startAccessingSecurityScopedResource(); defer { if ok { u.stopAccessingSecurityScopedResource() } }
                do { m.incarca(try Nucleu.importa(Data(contentsOf: u))); mesajCopie = "Copia a fost încărcată." } catch { mesajCopie = (error as? EroareCopie)?.errorDescription ?? "Fișierul nu poate fi citit. Datele tale au rămas neschimbate." }
            }
        }
    }
}
