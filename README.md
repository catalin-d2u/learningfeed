# Learning Feed

Aplicație personală de învățare, în română: reels scurte cu animație, voce și surse, de derulat ca pe Instagram. Se instalează din Safari pe ecranul principal al iPhone-ului.

- Aplicația: https://catalin-d2u.github.io/learningfeed/
- Pagina de test pentru iPhone: https://catalin-d2u.github.io/learningfeed/test/

Adresele merg după ce GitHub Pages este pornit (Settings, Pages, ramura `main`, folderul `/ (root)`).

## Cum e făcută

Site static, fără pas de construire. `js/feed.js` alege ce urmează, `js/sabloane.js` desenează, `js/voce.js` vorbește, `js/peloc.js` face reels pe loc, `js/stocare.js` ține progresul pe telefon, `sw.js` o face să meargă offline.

## Cum adaugi un reel

1. Scrie `reels/<id>.json` după modelul celor existente și adaugă id-ul în `reels/index.json`.
2. Înregistrează vocea: `python unelte/voce.py <folder-model-piper> <id>`.
3. Verifică: `npm run verifica` și `npm test`.

Cheia Gemini, dacă e folosită, stă numai pe telefon. Nu o pune niciodată aici.

## Licențe

Vocea: modelul Piper `ro_RO-mihai-medium`. Fontul Onest: SIL Open Font License, vezi `font/OFL.txt`. Desenele sunt făcute pentru aplicație. Sursele fiecărui reel sunt în fișierul lui.
