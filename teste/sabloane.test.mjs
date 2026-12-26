import test from 'node:test'; import assert from 'node:assert/strict';
import { fronturi, aniIntre, anText } from '../js/sabloane.js';
import { standard, calculat, calculatePentru, CALCULATE, verificaRaspuns, nr } from '../js/peloc.js';
import { importa, exporta, stareNoua } from '../js/stocare.js';
import { readFileSync } from 'node:fs';
import { probleme } from '../unelte/verifica.mjs';
const reel = id => JSON.parse(readFileSync(new URL(`../reels/${id}.json`, import.meta.url)));

test('butonul care sare are mai multe fronturi decât degetul', () => { const u = reel('buton-debounce').date.urme; assert.equal(fronturi(u[0].niveluri), 1); assert.equal(fronturi(u[1].niveluri), 4); assert.equal(fronturi(u[2].niveluri), 1); });
test('nu există anul 0', () => { assert.equal(aniIntre(-1, 1), 1); assert.equal(aniIntre(-2560, -30), 2530); assert.equal(aniIntre(-30, 1969), 1998); assert.equal(anText(-30), '30 î.Hr.'); });
test('rezistorul standard nu e niciodată mai mic decât cel calculat', () => { assert.equal(standard(300), 330); assert.equal(standard(1000), 1000); assert.equal(standard(200), 220); for (let r = 5; r < 5000; r += 7) assert.ok(standard(r) >= r); });
test('reels-urile calculate trec aceleași verificări ca lotul, pentru toate valorile', () => {
  for (const k of Object.keys(CALCULATE)) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { let n = 0; const r = calculat(k, l => l[(n++ ? j : i) % l.length]); r.surse.forEach(s => s.url = 'https://x'); assert.deepEqual(probleme(r), [], k); assert.doesNotMatch(JSON.stringify(r), /NaN|undefined|Infinity/); }
});
test('valori calculate corect', () => { const r = calculat('rezistor', l => l[0]); assert.match(r.scene[2].fraze.join(' '), /600 ohmi/); assert.match(r.scene[3].fraze.join(' '), /680 ohmi/); assert.equal(nr(1.25), '1,25'); });
test('numai domeniile bifate și fiecare generator o dată', () => { assert.deepEqual(calculatePentru(['AI'], new Set()), ['rare']); assert.deepEqual(calculatePentru(['AI'], new Set(['rare'])), []); assert.deepEqual(calculatePentru(['Politică'], new Set()), []); });
test('o cifră inventată de AI e respinsă', () => {
  const s = t => ({ text: t, tip: 'obiect', emoji: 'x', eticheta: 'y' }), lung = 'unu doi trei patru cinci șase șapte opt nouă zece.', d = { titlu: 'a', idee: 'b', simplu: 'c', scene: [s(lung), s(lung), s(lung), s('În 1950 s-a întâmplat.')] };
  assert.throws(() => verificaRaspuns(d, { text: 'din 1949' }), { cod: 'cifra' }); assert.equal(verificaRaspuns(d, { text: 'în 1950' }).length, 4);
});
test('un reel calculat și salvat trece prin copia de siguranță; unul stricat nu', () => {
  const r = calculat('roti'), st = { ...stareNoua(), salvate: [r.id, 'x'], pastrate: { [r.id]: r, x: { id: 'x', peloc: 'generat' } } }; assert.deepEqual(Object.keys(importa(exporta(st)).pastrate), [r.id]);
});
