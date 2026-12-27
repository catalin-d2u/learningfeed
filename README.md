# Learning Feed

Aplicație personală de învățare, în română: reels scurte cu animație, voce și surse, de derulat ca pe Instagram. Aplicație nativă pentru iPhone.

- Instalare: [docs/instalare-iphone.md](docs/instalare-iphone.md)
- Fișierul de instalare: [LearningFeed.ipa](https://github.com/catalin-d2u/learningfeed/releases/download/iphone/LearningFeed.ipa)

## Cum e făcută

`ios/` e aplicația nativă (SwiftUI, XcodeGen). `ios/Nucleu` are regulile feedului, generarea pe loc și starea, cu teste. `ios/App/Sources/Desene.swift` are șabloanele de animație. `reels/` și `audio/` intră întregi în aplicație. La fiecare schimbare, GitHub compilează, testează în simulator și pune fișierul la Releases; capturile sunt pe ramura `ci-capturi`.

`index.html`, `js/`, `css/` și `test/` sunt prima variantă, pagina web. Rămân ca previzualizare rapidă a reels-urilor.

## Cum adaugi un reel

1. Scrie `reels/<id>.json` după modelul celor existente și adaugă id-ul în `reels/index.json`.
2. Înregistrează vocea: `python unelte/voce.py <folder-model-piper> <id>`.
3. Verifică: `npm run verifica` și `npm test`.

Cheia Gemini, dacă e folosită, stă numai pe telefon. Nu o pune niciodată aici.

## Licențe

Vocea: modelul Piper `ro_RO-mihai-medium`. Fontul Onest: SIL Open Font License, vezi `font/OFL.txt`. Desenele sunt făcute pentru aplicație. Sursele fiecărui reel sunt în fișierul lui.
