/* Starea stă doar pe telefon. Cheia Gemini e separată și nu intră în copia de siguranță. */
import { DOMENII } from './feed.js';
import { SABLOANE } from './sabloane.js';
const LOC = 'lf-stare', LOC_CHEIE = 'lf-cheie';

export const stareNoua = () => ({ v: 1, domenii: [...DOMENII], unul: null, relaxare: false, mod: 'lot', vazute: {}, salvate: [], stiam: [], ascunse: [], rare: {}, revin: {}, clipuri: [], minute: 0, pastrate: {} });

const lista = (x, bun) => Array.isArray(x) ? [...new Set(x.filter(v => typeof v === 'string' && (!bun || bun(v))))] : [];
const numere = x => Object.fromEntries(Object.entries(x && typeof x === 'object' && !Array.isArray(x) ? x : {}).filter(([, v]) => Number.isFinite(v)));

/* Reels-urile generate și salvate se păstrează întregi, pentru că nu există ca fișiere. */
const reelBun = r => !!r && ['id', 'titlu', 'idee', 'domeniu'].every(k => typeof r[k] === 'string') && r.peloc && Object.hasOwn(SABLOANE, r.sablon) && r.date && typeof r.date === 'object'
  && Array.isArray(r.scene) && r.scene.length === 4 && r.scene.every(s => Array.isArray(s?.fraze) && s.fraze.length && s.fraze.every(f => typeof f === 'string')) && Array.isArray(r.surse) && r.surse.every(s => s && typeof s === 'object');
const pastrate = (x, salvate) => Object.fromEntries(Object.entries(x && typeof x === 'object' ? x : {}).filter(([id, r]) => salvate.includes(id) && reelBun(r) && r.id === id));

export function curata(x) {
  const n = stareNoua(), dom = lista(x.domenii, d => DOMENII.includes(d));
  return { ...n, domenii: dom.length ? dom : n.domenii, unul: DOMENII.includes(x.unul) ? x.unul : null, relaxare: x.relaxare === true, mod: x.mod === 'mix' ? 'mix' : 'lot',
    vazute: numere(x.vazute), revin: numere(x.revin), rare: numere(x.rare), salvate: lista(x.salvate), stiam: lista(x.stiam), ascunse: lista(x.ascunse), clipuri: lista(x.clipuri), minute: Number.isFinite(x.minute) ? x.minute : 0,
    pastrate: pastrate(x.pastrate, lista(x.salvate)) };
}
export const exporta = st => JSON.stringify({ aplicatie: 'learningfeed', stare: curata(st) }, null, 1);
export function importa(text) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('Fișierul nu poate fi citit. Datele tale au rămas neschimbate.'); }
  if (j?.aplicatie !== 'learningfeed' || !j.stare || typeof j.stare !== 'object') throw new Error('Fișierul nu e o copie făcută de aplicația asta. Datele tale au rămas neschimbate.');
  return curata(j.stare);
}
export function citeste() { try { return curata(JSON.parse(localStorage.getItem(LOC)) || {}); } catch { return stareNoua(); } }
export function scrie(st) { try { localStorage.setItem(LOC, JSON.stringify(st)); return true; } catch { return false; } }
export const cheie = {
  citeste() { try { return localStorage.getItem(LOC_CHEIE) || ''; } catch { return ''; } },
  scrie(k) { try { k ? localStorage.setItem(LOC_CHEIE, k) : localStorage.removeItem(LOC_CHEIE); return true; } catch { return false; } }
};
