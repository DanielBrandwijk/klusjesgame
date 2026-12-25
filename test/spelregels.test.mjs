// Draaien: node --test test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGUS, opties, teKiezen, vlekken, opSlot } from '../js/spelregels.js';
import { stand } from '../js/regels.js';

for (const w of ['paleis', 'voetbal']) {
  test(`${w}: 30 verschillende keuzes, altijd genoeg te kiezen op weg naar level 10`, () => {
    assert.equal(CATALOGUS[w].length, 30);
    assert.equal(new Set(CATALOGUS[w].map((x) => x.id)).size, 30);
    const gekozen = [];
    for (let p = 50; p <= 1500; p += 50) {
      const st = stand([{ datum: '2027-01-04', punten: p }], '2027-01-04');
      assert.equal(teKiezen(w, gekozen, st), 1, 'bij ' + p);
      const o = opties(w, gekozen, st.level);
      if (p < 1400) assert.equal(o.length, 3, 'bij ' + p);
      gekozen.push(o[p % o.length].id);
    }
    assert.equal(new Set(gekozen).size, 30);
  });
}
test('dezelfde punten opnieuw verdienen geeft geen extra keuze', () => {
  const st = stand([{ datum: '2027-01-04', punten: 60 }, { datum: '2027-01-05', punten: -40 }, { datum: '2027-01-06', punten: 35 }], '2027-01-06');
  assert.equal(st.score, 55);
  assert.equal(teKiezen('paleis', ['kat'], st), 0);
});
const r = (datum, uitkomst) => ({ datum, uitkomst, soort: 'taak' });
test('vlekken: gemist erbij, volgende dag wegpoetsen, goedgemaakt telt niet', () => {
  assert.equal(vlekken([r('2027-01-04', 'nee'), r('2027-01-04', 'ja'), r('2027-01-04', 'nee')]), 2);
  assert.equal(vlekken([r('2027-01-04', 'nee'), r('2027-01-04', 'nee'), r('2027-01-05', 'ja')]), 1);
  assert.equal(vlekken([r('2027-01-04', 'hersteld'), r('2027-01-04', 'nee')]), 1);
  assert.equal(vlekken(Array.from({ length: 9 }, () => r('2027-01-04', 'nee'))), 5);
});
test('oefeningen: level en vorige oefening', () => {
  const l = [{ id: 'a', naam: 'A' }, { id: 'b', naam: 'B', vanaf: 2 }, { id: 'c', naam: 'C', hoofdstuk: 2 }], g = (n) => (id) => n[id] || 0;
  assert.equal(opSlot(l, 0, 1, g({}), 3), null);
  assert.equal(opSlot(l, 1, 1, g({ a: 3, b: 3 }), 3), 'vanaf level 2');
  assert.equal(opSlot(l, 1, 2, g({ a: 2 }), 3), 'eerst a');
  assert.equal(opSlot(l, 1, 2, g({ a: 3 }), 3), null);
  assert.equal(opSlot(l, 2, 80, g({ b: 9 }), 3), 'hoofdstuk 2');
});
