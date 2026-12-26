# Prima versiune: plan de lucru

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Un feed vertical de reels educative animate, în română, instalabil pe iPhone, cu primele 8 reels din 40.

**Architecture:** Site static, module ES, fără build. Regulile feedului sunt funcții pure, testate în Node. Un reel e un fișier JSON (text, date, surse, numele șablonului); șabloanele desenează SVG în funcție de timp, deci pauza și reluarea sunt exacte.

**Tech Stack:** HTML, CSS, JavaScript simplu, `node --test`, Python + sherpa-onnx (Piper `ro_RO-mihai-medium`) și ffmpeg pentru voce.

**Spec:** documentul de design din proiect (nu e în repo).

## Global Constraints

- Tot ce vede utilizatorul e în română, cu diacritice.
- 8 domenii: AI, Psihologie, Electronică, Embedded, Automotive, Cultură generală, Politică, Life hacks.
- Reel: 4 scene, 40-80 de cuvinte, circa 30 s, începe cu o întrebare, dă răspunsul complet, cel puțin o sursă deschisă.
- Mod amestecat: alt domeniu la fiecare scroll cât timp cel puțin două bifate au reels. Un domeniu debifat nu apare niciodată.
- Relaxare lasă doar reels cu `usor: true`.
- Ecran de pauză după 900 s de vizionare activă, la următorul scroll.
- Nimic peste playerul YouTube, minimum 200x200 px, un singur player odată.
- Nicio cheie și nicio dată personală în repo. Datele stau în `localStorage`, cheia Gemini nu intră în copia de siguranță.
- Pagina `test/` rămâne neschimbată.

## Review Focus

- Toate reels-urile dintr-un domeniu bifat sunt văzute: feedul continuă cu celelalte, apoi arată capătul. Nu repetă și nu bifează singur.
- Bifele se schimbă în mijlocul feedului: ce urmează se reface, ce ai văzut rămâne deasupra.
- Copie de siguranță stricată sau din alt fișier: mesaj clar, datele rămân neatinse.
- Fără internet: aplicația pornește și reels-urile deja descărcate au voce.
- Vocea e refuzată de telefon: reelul merge mai departe cu subtitrări.

## Fișiere

| Fișier | Rol |
| --- | --- |
| `js/feed.js` | alegerea reelului următor, reguli pure |
| `js/stocare.js` | starea pe telefon, copie și restaurare |
| `js/sabloane.js` | cele 6 șabloane |
| `js/voce.js` | un singur player audio + vocea telefonului |
| `js/peloc.js` | reels calculate și reels din Wikipedia cu Gemini |
| `js/app.js` | ecranele și gesturile |
| `reels/index.json`, `reels/<id>.json`, `audio/<id>.mp3` | conținutul |
| `unelte/voce.py`, `unelte/verifica.mjs` | vocea cu timpi, verificarea conținutului |
| `sw.js` | pornire fără internet |
| `teste/*.test.mjs` | testele |

### Task 1: Regulile feedului și datele

**Produces:** `candidati(reels, st, acum)`, `urmatorul(reels, st, {dupa, inFeed, acum}) -> reel|null`; `stareNoua()`, `exporta(st)`, `importa(text) -> st` (aruncă `Error` cu mesaj în română).

- [ ] Teste: alt domeniu la fiecare pas cu 8 domenii; un singur domeniu; domeniu debifat absent; domeniu epuizat; Relaxare; expirat; „Știam deja” ascuns; „N-am înțeles” revine după 3 zile; tema rărită vine ultima; fișier stricat refuzat; cheia absentă din copie.
- [ ] `node --test teste/` pică, implementez, trece. Commit.

### Task 2: Șabloanele

**Produces:** `SABLOANE[nume](date) -> {svg, cadru(radacina, scena, f, t)}` pentru `semnal`, `comparatie`, `pasi`, `cronologie`, `schema`, `alege`. `f` e 0..1 în scenă, `t` secunde de la începutul scenei.

- [ ] Test: fiecare șablon dă SVG fără `undefined`/`NaN` și scapă textul străin.
- [ ] Captură la fiecare scenă, privită pe ecran de 390 px. Commit.

### Task 3: Primele 8 reels, cu voce

**Produces:** `reels/<id>.json` cu `{id, domeniu, tema, usor, titlu, idee, sablon, date, scene:[{fraze:[..]}], simplu, surse:[{titlu,autor,data,url}], clip?:{id,titlu,autor,min,rezumat}, timpi}`.

- [ ] `unelte/verifica.mjs` verifică: 4 scene, 40-80 de cuvinte, prima scenă e întrebare, surse https, domeniu valid, timpi crescători, audio prezent.
- [ ] Sursele deschise una câte una; clipurile verificate prin oEmbed. Commit.

### Task 4: Ecranele

- [ ] Feed, sunet, subtitrări, Salvează, Știam deja, N-am înțeles, Nu mă interesează, Aprofundează, Surse, setări, pauza de 15 minute, capătul, salvate, copie de siguranță.
- [ ] Reels pe loc: întâi calculate, apoi Gemini, cu regulile din pagina de test plus fără Politică.
- [ ] Verificare în Chrome la 390x844 și 375x667: toate butoanele, fără internet, voce refuzată. Commit și push.

### Task 5: Consumul

- [ ] Raport către utilizator după primele 8. Restul de 32 abia după răspuns.
