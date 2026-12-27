import AVFoundation
import Nucleu

/// Voci înregistrate pentru lot, vocea telefonului pentru reels făcute pe loc.
@MainActor final class Voce: NSObject, AVSpeechSynthesizerDelegate {
    private var player: AVAudioPlayer?, sintet = AVSpeechSynthesizer(), rosturi: [ObjectIdentifier: (de: Double, pana: Double)] = [:]
    private var acum: (de: Double, pana: Double, sare: Bool)?, gata = false, ultima: ObjectIdentifier?
    var intrerupt: () -> Void = {}

    override init() {
        super.init(); sintet.delegate = self
        let c = NotificationCenter.default
        c.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] n in
            guard n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.began.rawValue else { return }; MainActor.assumeIsolated { self?.intrerupt() }
        }
        /* căștile scoase: tace, nu continuă în difuzor */
        c.addObserver(forName: AVAudioSession.routeChangeNotification, object: nil, queue: .main) { [weak self] n in
            guard n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue else { return }; MainActor.assumeIsolated { self?.intrerupt() }
        }
    }
    /// Oprește muzica altor aplicații doar cât sunetul e pornit aici.
    func sesiune(_ da: Bool) {
        let s = AVAudioSession.sharedInstance()
        if da { try? s.setCategory(.playback, mode: .spokenAudio); try? s.setActive(true) } else { try? s.setActive(false, options: .notifyOthersOnDeactivation) }
    }
    func taci() { player?.stop(); player = nil; ultima = nil; rosturi = [:]; acum = nil; gata = false; if sintet.isSpeaking { sintet.stopSpeaking(at: .immediate) } }

    /// false = vocea nu poate porni; textul merge mai departe singur.
    func porneste(_ r: Reel, la t: Double) -> Bool {
        taci(); sesiune(true)
        if r.peloc == nil {
            guard let u = Bundle.main.url(forResource: r.id, withExtension: "mp3", subdirectory: "audio"), let p = try? AVAudioPlayer(contentsOf: u) else { return false }
            p.currentTime = t; player = p; return p.play()
        }
        let f = r.fraze, voce = AVSpeechSynthesisVoice(language: "ro-RO"); guard voce != nil else { return false }
        for i in r.fraza(la: t)..<f.count {
            let u = AVSpeechUtterance(string: f[i].text); u.voice = voce; rosturi[ObjectIdentifier(u)] = (f[i].t, i + 1 < f.count ? f[i + 1].t : r.timpi.total); ultima = ObjectIdentifier(u); sintet.speak(u)
        }
        return true
    }
    /// Timpul după voce; nil = nu vorbește nimeni, merge ceasul obișnuit.
    func timp(_ t: Double, _ d: Double, total: Double) -> Double? {
        if let p = player { return p.isPlaying ? p.currentTime : t > total - 1.5 ? total : nil }
        if gata { return total }
        guard let a = acum else { return nil }
        if a.sare { acum?.sare = false; return a.de }
        return min(t + d, a.pana - 0.05)
    }
    nonisolated func speechSynthesizer(_ s: AVSpeechSynthesizer, didStart u: AVSpeechUtterance) { let i = ObjectIdentifier(u); Task { @MainActor in if let r = rosturi[i] { acum = (r.de, r.pana, true) } } }
    nonisolated func speechSynthesizer(_ s: AVSpeechSynthesizer, didFinish u: AVSpeechUtterance) { let i = ObjectIdentifier(u); Task { @MainActor in if i == ultima { gata = true } } }
}
