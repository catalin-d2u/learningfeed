"""Înregistrează vocea reels-urilor cu Piper și notează când începe fiecare frază.
Folosire: python unelte/voce.py <folder-model> [id ...]   (implicit: toate din reels/index.json)
Are nevoie de "sherpa-onnx<2" (versiunea 2 nu mai transformă singură textul în foneme), numpy și ffmpeg. Scrie audio/<id>.mp3 și câmpul "timpi" din reels/<id>.json."""
import json, pathlib, re, subprocess, sys
import numpy as np
import sherpa_onnx

RAD = pathlib.Path(__file__).resolve().parent.parent
PAUZA_FRAZA, PAUZA_SCENA, CAPAT = 0.28, 0.6, 0.9


def rosteste(text, harta):
    """Înlocuiește doar pentru rostire; cheile lungi întâi, numai la margine de cuvânt."""
    if not harta:
        return text
    chei = sorted(harta, key=len, reverse=True)
    return re.sub(r"(?<!\w)(" + "|".join(map(re.escape, chei)) + r")(?!\w)", lambda m: harta[m[1]], text)


def taie(x, rata):
    """Scoate liniștea de la capete, dar lasă 40 ms ca să nu se reteze consoanele."""
    tare = np.flatnonzero(np.abs(x) > 0.01)
    return x if not len(tare) else x[max(0, tare[0] - int(rata * .04)): tare[-1] + int(rata * .04)]


def main():
    model = pathlib.Path(sys.argv[1])
    ids = sys.argv[2:] or json.loads((RAD / "reels/index.json").read_text())
    onnx = next(model.glob("*.onnx"))
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=str(onnx), tokens=str(model / "tokens.txt"), data_dir=str(model / "espeak-ng-data")), num_threads=2)))
    (RAD / "audio").mkdir(exist_ok=True)
    for i in ids:
        fis = RAD / f"reels/{i}.json"
        reel = json.loads(fis.read_text())
        buc, n, timpi = [], 0, []
        for scena in reel["scene"]:
            t = []
            for fraza in scena["fraze"]:
                a = tts.generate(rosteste(fraza, reel.get("rostit")), sid=0, speed=1.0)
                rata = a.sample_rate
                x = taie(np.asarray(a.samples, dtype=np.float32), rata)
                t.append(round(n / rata, 2))
                for y in (x, np.zeros(int(rata * PAUZA_FRAZA), np.float32)):
                    buc.append(y)
                    n += len(y)
            y = np.zeros(int(rata * (PAUZA_SCENA - PAUZA_FRAZA)), np.float32)
            buc.append(y)
            n += len(y)
            timpi.append(t)
        buc.append(np.zeros(int(rata * (CAPAT - PAUZA_SCENA)), np.float32))
        tot = np.concatenate(buc)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(rata), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-16:TP=-1.5",
                        "-ar", "44100", "-b:a", "48k", str(RAD / f"audio/{i}.mp3")], input=tot.tobytes(), check=True)
        reel["timpi"] = {"fraze": timpi, "total": round(len(tot) / rata, 2)}
        fis.write_text(json.dumps(reel, ensure_ascii=False, indent=1) + "\n")
        print(i, reel["timpi"]["total"], "s")


main()
