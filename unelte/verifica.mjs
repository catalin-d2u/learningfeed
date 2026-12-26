/* Verifică reels-urile înainte de publicare: node unelte/verifica.mjs */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { DOMENII } from '../js/feed.js';
import { SABLOANE } from '../js/sabloane.js';
const rad = new URL('..', import.meta.url), cit = p => JSON.parse(readFileSync(new URL(p, rad)));

export function probleme(r, areAudio = true) {
  const p = [], tot = r.scene?.flatMap(s => s.fraze) || [], cuv = tot.join(' ').split(/\s+/).length;
  if (!/^[a-z0-9-]+$/.test(r.id || '')) p.push('id nepotrivit');
  if (!DOMENII.includes(r.domeniu)) p.push('domeniu necunoscut: ' + r.domeniu);
  for (const k of ['titlu', 'idee', 'tema', 'simplu']) if (!r[k]?.trim()) p.push('lipsește ' + k);
  if (!SABLOANE[r.sablon]) p.push('șablon necunoscut: ' + r.sablon);
  if (r.scene?.length !== 4) p.push('nu are 4 scene');
  if (r.date?.scene && r.date.scene.length !== 4) p.push('desenul nu are 4 scene');
  if (cuv < 40 || cuv > 80) p.push(`${cuv} cuvinte, nu 40-80`);
  if (!r.scene?.[0]?.fraze.some(f => f.includes('?'))) p.push('prima scenă nu pune o întrebare');
  if (/[şţŞŢ]/.test(JSON.stringify(r))) p.push('ş/ţ cu sedilă în loc de ș/ț cu virgulă');
  if (!r.surse?.length) p.push('fără surse');
  for (const s of r.surse || []) { if (!/^https:\/\//.test(s.url || '')) p.push('sursă fără https'); for (const k of ['titlu', 'autor', 'data']) if (!s[k]) p.push('sursă fără ' + k); }
  if (r.clip && !/^[\w-]{11}$/.test(r.clip.id)) p.push('id de clip nepotrivit');
  const t = r.timpi?.fraze?.flat() || [];
  if (t.length !== tot.length) p.push('timpii nu se potrivesc cu frazele');
  if ([...t, r.timpi?.total].some((x, i, a) => i && !(x > a[i - 1]))) p.push('timpii nu cresc');
  if (!areAudio) p.push('lipsește vocea');
  return p;
}
if (process.argv[1]?.endsWith('verifica.mjs')) {
  const ids = cit('reels/index.json'); let rau = 0;
  for (const id of ids) { const r = cit(`reels/${id}.json`), p = probleme(r, existsSync(new URL(`audio/${id}.mp3`, rad))); if (r.id !== id) p.push('id diferit de fișier'); if (p.length) { rau++; console.log(`✗ ${id}: ${p.join('; ')}`); } }
  const uitate = readdirSync(new URL('reels/', rad)).filter(f => f !== 'index.json' && !ids.includes(f.replace('.json', '')));
  if (uitate.length || new Set(ids).size !== ids.length) { rau++; console.log('✗ index.json: ' + (uitate.join(', ') || 'id dublat')); }
  console.log(rau ? `${rau} probleme` : `${ids.length} reels în regulă`); process.exitCode = rau ? 1 : 0;
}
