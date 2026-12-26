/* Ecranul: feedul, redarea, meniurile. Regulile sunt în feed.js, starea în stocare.js, vocea în voce.js. */
import { DOMENII, REVINE_DUPA, domeniiActive, urmatorul } from './feed.js';
import { citeste, scrie, exporta, importa, cheie } from './stocare.js';
import { SABLOANE } from './sabloane.js';
import { calculat, calculatePentru, genereaza, Eroare } from './peloc.js';
import * as voce from './voce.js';

const $ = i => document.getElementById(i);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const buton = (t, f, c = 'btn') => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; };
const VAZUT_DUPA = 8, PAUZA_DUPA = +new URLSearchParams(location.search).get('pauza') || 900;
const st = citeste(), feed = $('feed');
const salveaza = () => { if (!scrie(st)) spune('Telefonul nu mă lasă să salvez progresul.'); };

/* ---------- mesaje ---------- */
let kMsg;
function spune(t, anuleaza, sec = 5) {
  const m = $('msg'), b = m.lastElementChild; m.firstElementChild.textContent = t; b.hidden = !anuleaza; m.classList.add('da');
  b.onclick = () => { m.classList.remove('da'); anuleaza(); }; clearTimeout(kMsg); kMsg = setTimeout(() => m.classList.remove('da'), sec * 1000);
}

/* ---------- secțiunile feedului ---------- */
let REELS = [], L = [], cur = -1, uid = 0;
const ICO = {
  salveaza: '<path d="M6 3h12v18l-6-4.5L6 21z"/>', stiam: '<path d="M4 13l5 5L20 6"/>',
  nu: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 1 1 4 2.6c-.9.5-1.3 1-1.3 2M12 17.2v.1"/>', ascunde: '<circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/>'
};
function sectiune(fel, clasa) { const s = el('section', 'r ' + clasa), n = el('div', 'in'); s.append(n); const it = { fel, el: s, n }; s._it = it; return it; }
function dinReel(r) {
  const it = sectiune('reel', 'off'); it.r = r; it.el.dataset.d = r.domeniu;
  const T = r.timpi.fraze; it.T = [...T.map(x => x[0]), r.timpi.total]; it.fraze = r.scene.flatMap((s, i) => s.fraze.map((f, j) => ({ f, t: T[i][j], s: i })));
  const seg = el('div', 'seg'); for (let i = 0; i < 4; i++) { const x = el('i'); x.append(el('b')); seg.append(x); } it.seg = seg.querySelectorAll('b');
  const sus = el('div', 'sus', r.domeniu); if (r.peloc) sus.append(el('small', '', r.peloc === 'generat' ? 'generat pe loc, neverificat' : 'calculat pe loc'));
  const pic = it.pic = el('div', 'pic');
  try { it.s = SABLOANE[r.sablon]({ ...r.date, id: ++uid }); pic.innerHTML = it.s.svg; } catch { it.s = { cadru() {} }; }
  pic.onclick = e => { const v = e.target.closest('[data-alege]'); if (v && it.scena < 2) { pic.dataset.ales = v.dataset.alege; deseneaza(); return; } comuta(); };
  it.reda = buton('Continuă', e => { e.stopPropagation(); comuta(); }, 'reda'); pic.append(it.reda);
  it.sub = el('div', 'sub'); it.sub.append(el('p'));
  const act = el('div', 'act'), a = (k, t, f) => { const b = buton('', f, ''); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`; b.append(t); act.append(b); return b; };
  it.salv = a('salveaza', 'Salvează', () => comutaSalvat(r)); a('stiam', 'Știam deja', () => stiam(r)); a('nu', 'N-am înțeles', () => nAmInteles(r)); a('ascunde', 'Nu mă interesează', () => nuMaInteresa(r));
  const jos = el('div', 'jos'); jos.append(buton('Surse', () => surse(r), '')); if (r.clip) jos.append(buton('Aprofundează', () => aprofundeaza(r), 'plin'));
  it.n.append(seg, sus, pic, it.sub, act, jos); arataSalvat(it); return it;
}
const arataSalvat = it => { const da = st.salvate.includes(it.r.id); it.salv.setAttribute('aria-pressed', da); it.salv.lastChild.textContent = da ? 'Salvat' : 'Salvează'; };
function pune(it, i) { feed.insertBefore(it.el, L[i]?.el || null); L.splice(i, 0, it); if (i <= cur) cur++; io.observe(it.el); }
function scoate(it) { io.unobserve(it.el); it.el.remove(); L.splice(L.indexOf(it), 1); }
const mergiLa = (it, lin = true) => feed.scrollTo({ top: it.el.offsetTop, behavior: lin ? 'smooth' : 'instant' });

/* ---------- ce urmează ---------- */
const calcFolosite = new Set(), artFolosite = new Set(), gata = []; let lucreaza = false, oprit = null, dupaCate = 0;
const peLoc = () => st.mod === 'mix' && !st.relaxare;
const ultimDomeniu = () => L.filter(x => x.r).at(-1)?.r.domeniu;
function alege() {
  const reels = L.filter(x => x.r).map(x => x.r), lot = () => urmatorul(REELS, st, { dupa: reels.map(r => r.domeniu), inFeed: new Set(reels.map(r => r.id)) });
  const generat = () => {
    if (!peLoc()) return null;
    const act = domeniiActive(st), i = gata.findIndex(r => act.includes(r.domeniu)), c = calculatePentru(act, calcFolosite), alt = c.find(k => calculat(k).domeniu !== ultimDomeniu()) || c[0];
    if (alt && (i < 0 || reels.filter(r => r.peloc).at(-1)?.peloc !== 'calculat')) { calcFolosite.add(alt); return calculat(alt); }
    return i < 0 ? null : gata.splice(i, 1)[0];
  };
  const r = (dupaCate >= 2 && generat()) || lot() || generat(); if (r) dupaCate = r.peloc ? 0 : dupaCate + 1; return r;
}
function umple() {
  let capat = L.at(-1); if (capat?.fel !== 'capat') { capat = sectiune('capat', 'ecran'); pune(capat, L.length); }
  const asteapta = L[cur] === capat; let primul;
  while (L.length - 2 - (asteapta ? cur - 1 : cur) < 2) { const r = alege(); if (!r) break; const it = dinReel(r); pune(it, L.length - 1); primul ??= it; }
  /* Cine aștepta la capăt trece pe reelul nou; altfel browserul îl ține pe ecranul de așteptare. */
  if (asteapta && primul) mergiLa(primul, false);
  deseneazaCapat(capat);
  for (const x of [L[cur], L[cur + 1], L[cur + 2]]) if (x?.r) voce.pregateste(x.r).catch(() => {});
  pregatesteGenerat();
}
async function pregatesteGenerat() {
  if (lucreaza || oprit || !peLoc() || gata.filter(r => domeniiActive(st).includes(r.domeniu)).length > 1 || !cheie.citeste() || !navigator.onLine) return;
  lucreaza = true; let e = null; deseneazaCapat(L.at(-1));
  for (let i = 0; i < 3; i++) {
    try { gata.push(await genereaza(cheie.citeste(), domeniiActive(st), artFolosite, gata.at(-1)?.domeniu)); e = null; break; }
    catch (x) { e = x; if (!['articol', 'cifra', 'forma', 'raspuns'].includes(x.cod)) break; }
  }
  lucreaza = false; if (e) { oprit = e instanceof Eroare ? e.message : 'Ceva nu a mers la generare.'; deseneazaCapat(L.at(-1)); } else umple();
}
function schimbat() { while (L.length - 1 > cur) scoate(L.at(-1)); oprit = null; umple(); }

const listaReels = (l, f) => { const d = el('div'); l.forEach(r => { const b = buton(r.titlu, () => f(r), 'leg'); b.append(el('small', '', r.domeniu)); d.append(b); }); return d; };
const gaseste = id => st.pastrate[id] || REELS.find(r => r.id === id);
const salvate = () => st.salvate.map(gaseste).filter(Boolean).reverse();
function deseneazaCapat(it) {
  const n = it.n, nevazute = REELS.filter(r => r.clip && st.vazute[r.id] && !st.clipuri.includes(r.id)), s = salvate().slice(0, 4), rand = el('div', 'rand'); n.replaceChildren();
  if (lucreaza && peLoc()) { n.append(el('h2', '', 'Pregătesc următorul reel'), el('p', '', 'Caut un articol și îl transform în reel. Durează câteva secunde.')); return; }
  n.append(el('h2', '', 'Atât deocamdată'), el('p', '', oprit && peLoc() ? `Generarea pe loc s-a oprit: ${oprit}` : st.relaxare ? 'Ai trecut prin toate reels-urile ușoare din domeniile alese.' : 'Ai trecut prin toate reels-urile din domeniile alese.'));
  if (s.length) n.append(el('h3', '', 'Salvate de tine'), listaReels(s, deschide));
  if (nevazute.length) n.append(el('h3', '', 'Clipuri nedeschise'), listaReels(nevazute.slice(0, 3), aprofundeaza));
  if (oprit && peLoc()) rand.append(buton('Încearcă din nou', () => { oprit = null; umple(); }));
  rand.append(buton('Schimbă domeniile', deschideMeniu)); if (Object.keys(st.vazute).length) rand.append(buton('Ia-o de la capăt', reia, 'btn alt')); n.append(rand);
}
function deschide(r) { const it = dinReel(r); pune(it, cur + 1); inchideTot(); mergiLa(it, false); }
function reia() { st.vazute = {}; salveaza(); inchideTot(); for (const x of L.slice(0, cur)) scoate(x); cur = 0; schimbat(); if (L[cur].fel !== 'capat') spune('Reels-urile văzute intră din nou în feed.'); }

/* ---------- pauza de la 15 minute ---------- */
let activ = 0; const descoperit = [];
function puneEcranPauza() {
  const it = sectiune('pauza', 'ecran'), ul = el('ul'), doi = el('div', 'doi'), min = Math.max(1, Math.round(activ / 60));
  descoperit.slice(-6).forEach(r => ul.append(el('li', '', r.idee)));
  doi.append(buton('Continuă', () => mergiLa(L[L.indexOf(it) + 1])), buton('Gata', () => { it.n.replaceChildren(el('h2', '', 'Gata pe acum'), el('p', '', 'Progresul e salvat. Poți închide aplicația.')); const d = el('div', 'rand'); d.append(buton('Mai stau puțin', () => mergiLa(L[L.indexOf(it) + 1]), 'btn alt')); it.n.append(d); }));
  it.n.append(el('h2', '', 'Ce ai descoperit'), el('p', '', `Ai stat aici cam ${min} ${min === 1 ? 'minut' : 'minute'}.`), ul, doi); pune(it, cur + 1); activ = 0; descoperit.length = 0;
}

/* ---------- redarea ---------- */
let t = 0, merge = false, sunet = false, ultim = performance.now(), privit = 0, nouTimp = 0;
const eticheta = () => { $('sunet').textContent = sunet ? 'Oprește sunetul' : 'Pornește sunetul'; $('sunet').setAttribute('aria-pressed', sunet); };
const deschis = () => !!document.querySelector('dialog[open]');
const faraVoce = (m, opreste) => { spune(m); if (opreste) { sunet = false; eticheta(); } };
function porneste() { const it = L[cur]; if (!it?.r || deschis() || document.hidden) return; if (t >= it.T[4] - .05) t = 0; merge = true; it.el.classList.remove('off'); if (sunet) voce.porneste(it.r, t, faraVoce); }
function opreste(text = 'Continuă') { merge = false; voce.taci(); const it = L[cur]; if (it?.r) { it.el.classList.add('off'); it.reda.textContent = text; } }
const comuta = () => merge ? opreste() : porneste();
function arata(i) { if (cur >= 0 && L[cur]) opreste(); cur = i; t = 0; privit = 0; if (L[i].r) { deseneaza(); porneste(); } umple(); }
function deseneaza() {
  const it = L[cur], T = it.T; let s = 0; while (s < 3 && t >= T[s + 1]) s++; it.scena = s;
  it.seg.forEach((b, i) => { b.style.transform = `scaleX(${Math.max(0, Math.min(1, (t - T[i]) / (T[i + 1] - T[i])))})`; });
  let k = 0; while (k < it.fraze.length - 1 && t >= it.fraze[k + 1].t) k++;
  if (it.k !== k) { it.k = k; const p = it.sub.firstChild; /* întrebarea rămâne întreagă pe ecran cât ține prima scenă */ p.textContent = it.fraze[k].s === 0 ? it.fraze.slice(0, k + 1).map(x => x.f).join(' ') : it.fraze[k].f; p.className = it.fraze[k].s === 0 ? 'mare' : ''; }
  it.s.cadru(it.pic, s, (t - T[s]) / (T[s + 1] - T[s]), t - T[s]);
}
function cadru(n) {
  const d = Math.min(.1, (n - ultim) / 1000), it = L[cur]; ultim = n;
  if (merge && it?.r) {
    const v = sunet ? voce.timp(t, d) : null; t = v ?? t + d; activ += d; privit += d;
    if (privit >= VAZUT_DUPA && !it.vazut) { it.vazut = true; st.vazute[it.r.id] = Date.now(); if (st.revin[it.r.id] <= Date.now()) delete st.revin[it.r.id]; if (it.r.peloc) delete st.vazute[it.r.id]; st.minute += nouTimp / 60; nouTimp = 0; descoperit.push(it.r); salveaza(); }
    nouTimp += d; if (activ >= PAUZA_DUPA && L[cur + 1]?.fel !== 'pauza' && L[cur + 1]?.r) puneEcranPauza();
    if (t >= it.T[4] - .05) { t = it.T[4] - .001; deseneaza(); opreste('Mai vezi o dată'); t = it.T[4]; } else deseneaza();
  }
  requestAnimationFrame(cadru);
}
const io = new IntersectionObserver(es => es.forEach(e => { const i = L.indexOf(e.target._it); if (e.isIntersecting && i >= 0 && i !== cur) arata(i); }), { root: feed, threshold: .6 });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (merge) opreste(); salveaza(); } });
addEventListener('online', () => { oprit = null; umple(); });
$('sunet').onclick = () => { sunet = !sunet; eticheta(); if (!sunet) { voce.taci(); return; } voce.deblocheaza(); if (L[cur]?.r) { t = 0; porneste(); } };

/* ---------- butoanele unui reel ---------- */
function urmatorulDupa(r) { if (L[cur]?.r === r && L[cur + 1]) mergiLa(L[cur + 1]); }
function comutaSalvat(r) {
  const da = st.salvate.includes(r.id); if (da) { st.salvate = st.salvate.filter(x => x !== r.id); delete st.pastrate[r.id]; } else { st.salvate.push(r.id); if (r.peloc) st.pastrate[r.id] = r; }
  salveaza(); L.forEach(x => x.r?.id === r.id && arataSalvat(x));
}
const inapoiLa = r => { const it = L.find(x => x.r === r); if (it) mergiLa(it); };
function stiam(r) { if (!r.peloc) { st.stiam.push(r.id); salveaza(); } urmatorulDupa(r); spune('Nu ți-l mai arăt.', () => { st.stiam = st.stiam.filter(x => x !== r.id); salveaza(); inapoiLa(r); }); }
function nuMaInteresa(r) {
  if (!r.peloc) st.ascunse.push(r.id); st.rare[r.tema] = (st.rare[r.tema] || 0) + 1; salveaza(); urmatorulDupa(r);
  spune('Îl ascund și aduc mai rar tema asta.', () => { st.ascunse = st.ascunse.filter(x => x !== r.id); if (!--st.rare[r.tema]) delete st.rare[r.tema]; salveaza(); inapoiLa(r); });
}
function nAmInteles(r) { if (!r.peloc) { st.revin[r.id] = Date.now() + REVINE_DUPA; salveaza(); } foaie('Mai simplu', [el('p', '', r.simplu), el('small', '', r.peloc ? '' : 'Reelul revine în feed peste 3 zile.')]); }
function surse(r) {
  const l = r.surse.map(s => { const d = el('div', 'sursa'); if (/^https:\/\//.test(s.url || '')) { const a = el('a', '', s.titlu); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; d.append(a); } else d.append(el('b', '', s.titlu)); d.append(el('small', '', [s.autor, s.data, s.licenta && 'licență ' + s.licenta].filter(Boolean).join(' · '))); return d; });
  foaie('Surse', [r.nota ? el('p', '', r.nota) : '', ...l, el('small', '', r.peloc ? 'Desenul e făcut de aplicație.' : 'Textul este rescris cu ajutorul AI după aceste surse. Desenul și vocea sunt făcute pentru aplicație.')]);
}

/* ---------- ferestre ---------- */
let mergea = false;
function deschideD(d) { if (!deschis()) mergea = merge; if (merge) opreste(); if (!d.open) d.showModal(); d.scrollTop = 0; }
const inchideTot = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.inchide').onclick = () => d.close(); d.onclick = e => { if (e.target === d && d.id === 'foaie') d.close(); }; });
const reiaRedarea = () => { if (!deschis() && mergea) { mergea = false; porneste(); } };
$('foaie').onclose = reiaRedarea;
function foaie(titlu, copii) { $('foaie-t').textContent = titlu; $('foaie-c').replaceChildren(...copii.filter(Boolean)); deschideD($('foaie')); }

/* Clipul: un singur player, creat la deschidere și distrus la închidere, fără nimic peste el. */
let ytApi, player; const incarcaYT = () => ytApi ??= new Promise((ok, nu) => { window.onYouTubeIframeAPIReady = () => ok(window.YT); const s = el('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytApi = null; s.remove(); nu(); }; document.head.append(s); });
function aprofundeaza(r) {
  const c = r.clip; $('clip-t').textContent = c.titlu; $('clip-p').textContent = `${c.autor}, pe YouTube, în ${c.limba}.`; $('clip-m').textContent = 'Se încarcă clipul…'; deschideD($('clip')); const y = el('div'); y.id = 'yt'; document.querySelector('.player').replaceChildren(y);
  const alt = m => { const a = el('a', '', 'Deschide-l pe YouTube'); a.href = 'https://www.youtube.com/watch?v=' + c.id; a.target = '_blank'; a.rel = 'noopener'; $('clip-m').replaceChildren(m + ' ', a); };
  incarcaYT().then(YT => { if (!y.isConnected) return; player = new YT.Player(y, { videoId: c.id, playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: {
    onReady: () => { $('clip-m').textContent = ''; }, onStateChange: e => { if (e.data === 1 && !st.clipuri.includes(r.id)) { st.clipuri.push(r.id); salveaza(); } }, onError: () => alt('Clipul nu merge aici.') } }); }).catch(() => { if (y.isConnected) alt('Playerul YouTube nu s-a încărcat.'); });
}
$('clip').onclose = () => { player?.destroy?.(); player = null; document.querySelector('.player').replaceChildren(); reiaRedarea(); };

/* ---------- meniul ---------- */
let inainte = '';
const filtre = () => JSON.stringify([st.domenii, st.unul, st.relaxare, st.mod, !!cheie.citeste()]);
function deschideMeniu() {
  inainte = filtre(); $('cheie-m').textContent = cheie.citeste() ? 'O cheie e salvată pe acest telefon.' : 'Nicio cheie salvată. O faci gratuit în Google AI Studio.'; $('copie-m').textContent = '';
  $('domenii').querySelectorAll('input').forEach(c => { c.checked = st.domenii.includes(c.value); }); $('unul').value = st.unul || ''; $('relaxare').checked = st.relaxare; document.querySelectorAll('[name=mod]').forEach(r => { r.checked = r.value === st.mod; });
  const s = salvate(); $('salvate').replaceChildren(s.length ? listaReels(s, deschide) : el('p', '', 'Încă nimic. Apasă „Salvează” la un reel care îți place.'));
  const v = REELS.filter(r => st.vazute[r.id]).length, m = Math.round(st.minute); $('progres').textContent = `Ai văzut ${v} din ${REELS.length} reels din lot și ai petrecut aici cam ${m} ${m === 1 ? 'minut' : 'minute'}.`; deschideD($('panou'));
}
$('meniu').onclick = deschideMeniu;
$('panou').onclose = () => { if (filtre() !== inainte) schimbat(); reiaRedarea(); };
DOMENII.forEach(d => {
  const l = el('label'), c = el('input'); c.type = 'checkbox'; c.value = d; l.append(c, d); $('domenii').append(l); const o = el('option', '', d); o.value = d; $('unul').append(o);
  c.onchange = () => { const n = [...$('domenii').querySelectorAll('input')].filter(x => x.checked).map(x => x.value); if (!n.length) { c.checked = true; return; } st.domenii = n; salveaza(); };
});
{ const o = el('option', '', 'Nu, amestecă domeniile bifate'); o.value = ''; $('unul').prepend(o); }
$('unul').onchange = e => { st.unul = e.target.value || null; salveaza(); };
$('relaxare').onchange = e => { st.relaxare = e.target.checked; salveaza(); };
document.querySelectorAll('[name=mod]').forEach(r => { r.onchange = () => { st.mod = r.value; salveaza(); }; });
$('fcheie').onsubmit = e => { e.preventDefault(); const k = $('cheie').value.trim(); if (!k) { $('cheie-m').textContent = 'Lipește întâi cheia.'; return; } $('cheie').value = ''; oprit = null; $('cheie-m').textContent = cheie.scrie(k) ? 'Cheia e salvată pe acest telefon.' : 'Telefonul nu m-a lăsat să salvez cheia.'; };
$('cheie-x').onclick = () => { cheie.scrie(''); $('cheie-m').textContent = 'Cheia a fost ștearsă.'; };
$('reia').onclick = reia;
$('export').onclick = async () => {
  const f = new File([exporta(st)], `learningfeed-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] }) && /iPhone|iPad/.test(navigator.userAgent)) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = el('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
};
$('import').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { Object.assign(st, importa(await f.text())); salveaza(); deschideMeniu(); inainte = ''; L.forEach(x => x.r && arataSalvat(x)); $('copie-m').textContent = 'Copia a fost încărcată.'; } catch (x) { $('copie-m').textContent = x.message; } };

/* ---------- pornirea ---------- */
(async () => {
  try {
    const ids = await (await fetch('reels/index.json')).json(), r = await Promise.allSettled(ids.map(async id => { const x = await fetch(`reels/${id}.json`); if (!x.ok) throw 0; return x.json(); }));
    REELS = r.filter(x => x.status === 'fulfilled').map(x => x.value); if (!REELS.length) throw 0;
  } catch { const it = sectiune('eroare', 'ecran'), d = el('div', 'rand'); d.append(buton('Încearcă din nou', () => location.reload())); it.n.append(el('h2', '', 'Nu pot încărca reels-urile'), el('p', '', 'Verifică internetul. După prima deschidere reușită, aplicația merge și fără el.'), d); feed.append(it.el); return; }
  eticheta(); cur = -1; umple(); requestAnimationFrame(cadru); navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
    /* Restul vocilor vin pe rând, ca aplicația să meargă și offline. */
    if (!navigator.serviceWorker.controller) await new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
    fetch('reels/index.json'); for (const r of REELS) { await fetch(`reels/${r.id}.json`).catch(() => {}); await fetch(`audio/${r.id}.mp3?v=${r.timpi.total}`).then(x => x.blob()).catch(() => {}); }
  }).catch(() => {});
})();
