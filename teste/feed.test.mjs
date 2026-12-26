import test from 'node:test';
import assert from 'node:assert/strict';
import { DOMENII, ZI, REVINE_DUPA, urmatorul, candidati } from '../js/feed.js';
import { stareNoua, exporta, importa, curata } from '../js/stocare.js';
const R = DOMENII.flatMap(d => [1, 2, 3].map(n => ({ id: d + n, domeniu: d, tema: d + (n > 1 ? 'b' : 'a'), usor: n === 1 })));
const T = 1e12;
function ruleaza(st, max = 99, reels = R) { const out = []; while (out.length < max) { const r = urmatorul(reels, st, { dupa: out.map(x => x.domeniu), inFeed: new Set(out.map(x => x.id)), acum: T }); if (!r) break; out.push(r); } return out; }

test('amestecat: alt domeniu la fiecare scroll și niciun reel repetat', () => {
  const o = ruleaza(stareNoua()); assert.equal(o.length, 24); assert.equal(new Set(o.map(r => r.id)).size, 24);
  o.slice(1).forEach((r, i) => assert.notEqual(r.domeniu, o[i].domeniu));
});
test('domeniul debifat nu apare, nici când celelalte se termină', () => {
  const o = ruleaza({ ...stareNoua(), domenii: ['AI', 'Politică'] }); assert.equal(o.length, 6);
  assert.deepEqual([...new Set(o.map(r => r.domeniu))].sort(), ['AI', 'Politică']);
});
test('un domeniu epuizat: continuă cu celălalt', () => {
  const st = { ...stareNoua(), domenii: ['AI', 'Politică'], vazute: { AI1: 1, AI2: 1, AI3: 1 } }; assert.deepEqual(ruleaza(st).map(r => r.domeniu), Array(3).fill('Politică'));
});
test('un singur domeniu nu schimbă bifele', () => { const st = { ...stareNoua(), unul: 'Embedded' }; assert.equal(ruleaza(st).length, 3); assert.equal(st.domenii.length, 8); });
test('Relaxare lasă doar reels ușoare', () => assert.ok(ruleaza({ ...stareNoua(), relaxare: true }).every(r => r.usor)));
test('expirat, știut și ascuns ies din feed', () => {
  const st = { ...stareNoua(), unul: 'AI', stiam: ['AI1'], ascunse: ['AI2'] };
  assert.equal(candidati(R.map(r => r.id === 'AI3' ? { ...r, expira: '2001-01-01' } : r), st, T).length, 0);
});
test('ce n-ai înțeles revine după 3 zile, nu mai devreme', () => {
  const st = { ...stareNoua(), unul: 'AI', vazute: { AI1: T, AI2: T, AI3: T }, revin: { AI2: T + REVINE_DUPA } };
  assert.equal(candidati(R, st, T + 2 * ZI).length, 0); assert.equal(urmatorul(R, st, { acum: T + 3 * ZI }).id, 'AI2');
});
test('tema rărită vine ultima', () => assert.equal(ruleaza({ ...stareNoua(), unul: 'AI', rare: { AIa: 1 } }).at(-1).id, 'AI1'));
test('copia de siguranță: dus-întors, fără cheie', () => {
  const st = { ...stareNoua(), salvate: ['x'], domenii: ['AI'], cheie: 'SECRET' }, t = exporta(st);
  assert.ok(!t.includes('SECRET')); assert.deepEqual(importa(t).salvate, ['x']); assert.deepEqual(importa(t).domenii, ['AI']);
});
test('copie stricată sau străină: mesaj, nu date pierdute', () => { assert.throws(() => importa('{'), /neschimbate/); assert.throws(() => importa('{"a":1}'), /neschimbate/); });
test('date vechi sau ciudate se curăță', () => { const c = curata({ domenii: ['Nu există'], unul: 'x', vazute: [1], minute: 'a' }); assert.equal(c.domenii.length, 8); assert.equal(c.unul, null); assert.deepEqual(c.vazute, {}); });
