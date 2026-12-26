/* Vocea: înregistrări (un singur element audio, ca iPhone-ul să țină minte atingerea) și vocea telefonului pentru reels generate. */
const LINISTE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const au = new Audio(); au.preload = 'auto';
const sp = window.speechSynthesis;
const locuri = new Map(); // id -> promisiunea adresei blob
let run = 0, rand = null;

const adresa = r => `audio/${r.id}.mp3?v=${r.timpi.total}`;
/* Fișierul se ia întreg: din cache, un <audio> obișnuit ar cere bucăți pe care service worker-ul nu le dă. */
export function pregateste(r) {
  if (r.peloc) return Promise.resolve(null);
  if (!locuri.has(r.id)) {
    const p = fetch(adresa(r)).then(x => { if (!x.ok) throw new Error('audio ' + x.status); return x.blob(); }).then(b => URL.createObjectURL(b));
    p.catch(() => locuri.delete(r.id)); locuri.set(r.id, p);
    while (locuri.size > 6) { const [id, v] = locuri.entries().next().value; if (id === au.dataset.id) { locuri.delete(id); locuri.set(id, v); continue; } locuri.delete(id); v.then(URL.revokeObjectURL, () => {}); }
  }
  return locuri.get(r.id);
}
/* Se cheamă direct dintr-o atingere: deblochează ambele voci pentru restul sesiunii. */
export function deblocheaza() {
  if (!au.src) { au.src = LINISTE; au.play().catch(() => {}); }
  if (sp) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'ro-RO'; sp.speak(u); }
}
export function taci() { run++; rand = null; au.pause(); sp?.cancel(); }

/* Pornește vocea reelului de la secunda t. eroare(text) dacă nu se poate. */
export async function porneste(r, t, eroare) {
  taci(); const k = run;
  if (r.peloc) return vorbeste(r, t, k, eroare);
  try {
    const u = await pregateste(r); if (k !== run) return;
    if (au.src !== u) { au.src = u; au.dataset.id = r.id; }
    au.currentTime = t; await au.play(); if (k !== run) return;
    rand = { fel: 'rec' };
  } catch (e) {
    if (k !== run || e.name === 'AbortError') return;
    run++; eroare(e.name === 'NotAllowedError' ? 'Telefonul a oprit sunetul. Atinge din nou „Sunet”.' : 'Vocea acestui reel nu se poate încărca acum. Textul rămâne pe ecran.', e.name === 'NotAllowedError');
  }
}
function vorbeste(r, t, k, eroare) {
  const fraze = r.scene.flatMap(s => s.fraze), T = [...r.timpi.fraze.flat(), r.timpi.total];
  let de = 0; while (de < fraze.length - 1 && t >= T[de + 1]) de++;
  const rau = () => { if (k !== run) return; run++; rand = null; sp?.cancel(); eroare('Vocea telefonului nu a pornit. Textul rămâne pe ecran.', false); };
  if (!sp) return rau();
  const v = sp.getVoices().find(x => /^ro/i.test(x.lang));
  setTimeout(() => {
    if (k !== run) return;
    fraze.slice(de).forEach((x, i) => {
      const u = new SpeechSynthesisUtterance(x); u.lang = 'ro-RO'; if (v) u.voice = v;
      u.onstart = () => { if (k === run) rand = { fel: 'tel', de: T[de + i], pana: T[de + i + 1], sare: true }; };
      u.onend = () => { if (k === run && de + i === fraze.length - 1) rand = { fel: 'gata' }; };
      u.onerror = rau; sp.speak(u);
    });
    setTimeout(() => { if (k === run && !rand) rau(); }, 4000);
  }, 60);
}
/* Timpul după voce; null = nu vorbește nimeni, merge ceasul obișnuit. */
export function timp(t, d) {
  if (!rand) return null;
  if (rand.fel === 'rec') return au.ended ? Infinity : au.currentTime;
  if (rand.fel === 'gata') return Infinity;
  if (rand.sare) { rand.sare = false; return rand.de; }
  return Math.min(t + d, rand.pana - .05);
}
sp?.getVoices();
