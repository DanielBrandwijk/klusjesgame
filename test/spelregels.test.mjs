// Draaien: node --test test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGUS, SLOTNAAM, puntenVoor, strafserie, tussenstand, opties, teKiezen, vlekken, opSlot, juryCijfers, showMedaille, wedstrijd, sprongCijfers, strafStand, samenCijfers, tikWaarde, vangMedaille, ruimteVan, grensMet } from '../js/spelregels.js';
import { voeten } from '../js/figuur.js';
import { vangHouding, zwaai, GROND, SCHAAL, BAL } from '../js/samenwerk.js';
import { stand } from '../js/regels.js';
import { momenten, bekerTitel } from '../js/album.js';

for (const w of ['paleis', 'voetbal']) {
  test(`${w}: 240 verschillende keuzes, altijd genoeg te kiezen op weg naar level 80`, () => {
    assert.equal(CATALOGUS[w].length, 240);
    assert.equal(new Set(CATALOGUS[w].map((x) => x.id)).size, 240);
    assert.ok(CATALOGUS[w].every((x) => SLOTNAAM[x.slot] && x.id.length <= 40));
    for (const kies of [0, 1, 2]) {
      const gekozen = [];
      for (let nr = 1; nr <= 240; nr++) {
        const p = puntenVoor(nr), st = stand([{ datum: '2027-01-04', punten: p }], '2027-01-04');
        assert.equal(teKiezen(w, gekozen, st), 1, 'bij ' + p);
        assert.equal(teKiezen(w, gekozen, { ...st, top: p - 1 }), 0, 'net niet bij ' + p);
        const o = opties(w, gekozen, st.level);
        if (nr < 58 && (p < 1400 || p > 1500)) assert.equal(o.length, 3, 'bij ' + p);
        gekozen.push(o[(kies + p) % o.length].id);
      }
      assert.equal(new Set(gekozen).size, 240);
    }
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
test('turnshow: cijfers en medaille', () => {
  assert.deepEqual(juryCijfers([3, 3, 3]), [10, 10, 10]);
  assert.deepEqual(juryCijfers([3, 2, 1]), [10, 8, 6]);
  assert.deepEqual(juryCijfers([3, 3, 1, 1, 1]), [10, 8, 6]); // balk: 5 tikken over 3 juryleden
  assert.deepEqual([10, 9, 8.9, 7.5, 7.4, 6].map(showMedaille), [3, 3, 2, 2, 1, 1]);
});
test('toernooi: winst, verlies en de extra bal', () => {
  assert.equal(wedstrijd(3, 3, 0), 'verder');
  assert.equal(wedstrijd(4, 2, 1), 'winst');
  assert.equal(wedstrijd(4, 0, 1), 'verlies');
  assert.equal(wedstrijd(4, 1, 1), 'extra');
  assert.equal(wedstrijd(5, 2, 1), 'winst');
  assert.equal(wedstrijd(5, 1, 1), 'verlies');
});
test('na een show gaat de volgende oefening open zonder dat die gewonnen is', () => {
  const l = [{ id: 'a', naam: 'A' }, { id: 's', naam: 'Show', vanaf: 2, show: 1 }, { id: 'c', naam: 'C', vanaf: 3 }];
  assert.equal(opSlot(l, 2, 3, (id) => ({ a: 3 }[id] || 0), 3), null);
  assert.equal(opSlot(l, 2, 3, (id) => ({ a: 2 }[id] || 0), 3), 'eerst a');
});
test('strafschoppen na een gelijkspel', () => {
  assert.equal(strafserie([]), 'verder');
  assert.equal(strafserie([1, 0]), 'verder');
  assert.equal(strafserie([3, 3]), 'winst');
  assert.equal(strafserie([0, 3, 0]), 'verlies');
});
test('kampioenschap: tussenstand', () => {
  const plek = (c) => tussenstand('Ik', c).findIndex((x) => x.ik) + 1;
  assert.equal(plek([10, 10, 10, 10, 10, 10]), 1);
  assert.equal(plek([9, 9, 9, 9, 9, 9]), 1);
  assert.equal(plek([8.4, 8.4, 8.4, 8.4, 8.4, 8.4]), 2);
  assert.equal(plek([7.6, 7.6, 7.6, 7.6, 7.6, 7.6]), 3);
  assert.equal(plek([6, 6, 6, 6, 6, 6]), 4);
  assert.equal(tussenstand('Ik', [9]).length, 4);
});
test('samen strafschoppen: pas na vijf ballen elk een uitslag, bij gelijk hoogstens drie erbij', () => {
  assert.equal(strafStand([1, 1, 1, 1], [0, 0, 0, 0]), null, 'iedereen mag altijd vijf keer schieten');
  assert.equal(strafStand([1, 1, 1, 1, 1], [0, 0, 0, 0]), null, 'de ander is nog aan de beurt');
  assert.equal(strafStand([1, 1, 1, 0, 0], [0, 1, 0, 0, 1]), 0);
  assert.equal(strafStand([0, 1, 0, 0, 0], [0, 1, 0, 0, 1]), 1);
  assert.equal(strafStand([1, 1, 0, 0, 0], [0, 1, 0, 0, 1]), null);
  assert.equal(strafStand([1, 1, 0, 0, 0, 1], [0, 1, 0, 0, 1, 0]), 0);
  assert.equal(strafStand([1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]), 2, 'na acht ballen is het gelijkspel');
});
test('turnwedstrijd: altijd drie cijfers van 6 tot en met 10, ook bij twee tikken', () => {
  for (const l of [[1, 1], [3, 3], [1, 2], [1, 3, 1], [3, 3, 3]]) {
    const c = sprongCijfers(l); assert.equal(c.length, 3, String(l)); assert.ok(c.every((x) => x >= 6 && x <= 10), l + ' geeft ' + c);
  }
  const som = (l) => sprongCijfers(l).reduce((a, b) => a + b, 0);
  assert.ok(som([3, 3]) > som([2, 1]) && som([2, 1]) > som([1, 1]));
});
test('album: nieuwste eerst, en een beker staat er maar één keer in', () => {
  const k = { begonnen: '2027-01-04', oefeningen: { show1: { gelukt: 3, best: 2, best_op: '2027-02-02T18:00:00Z' }, show2: { gelukt: 1, best: 1 } }, stand: { gehaald: [{ level: 5, datum: '2027-01-20' }] } };
  const shows = [{ id: 'show1', naam: 'Eerste show' }, { id: 'show2', naam: 'Tweede show' }, { id: 'show3', naam: 'Derde show' }];
  const l = momenten(k, ['2026-12-07', '2027-01-11'], shows, [{ id: 'f1', titel: bekerTitel('Eerste show', 2), gemaakt_op: '2027-02-02T18:00:00Z' }]);
  assert.deepEqual(l.map((x) => x.soort), ['foto', 'level', 'feest', 'begin', 'beker'], 'de beker zonder datum staat achteraan');
  assert.equal(l.find((x) => x.soort === 'feest').nr, 2, 'het feest van voor de start telt niet mee');
});
test('album: briefjes en stickers staan er met de goede dag in', () => {
  const k = { begonnen: '2027-01-04', oefeningen: {}, stand: { gehaald: [] }, taken: [{ id: 't', naam: 'Tanden poetsen, avond' }], reeksen: [{ taak: 't', nu: 8, stickers: [{ n: 7, datum: '2027-01-10', keer: 2 }] }, { taak: 'weg', nu: 0, stickers: [{ n: 7, datum: '2027-01-10', keer: 1 }] }] };
  const l = momenten(k, [], [], [], [{ id: 'b', van: 'Papa', tekst: 'Goed gedaan', gemaakt_op: '2027-01-11T23:30:00Z' }]);
  assert.deepEqual(l.map((x) => [x.soort, x.titel, x.datum]), [['brief', 'Briefje van Papa', '2027-01-12'], ['sticker', '7 dagen op rij: Tanden poetsen, avond', '2027-01-10'], ['begin', 'De eerste dag', '2027-01-04']]);
});
test('samenwerken: één cijfer voor allebei, en gelijk springen telt het zwaarst', () => {
  assert.deepEqual([0, 0.05, -0.1, 0.2, -0.4].map((x) => tikWaarde(x)), [3, 3, 2, 1, 0]);
  assert.equal(tikWaarde(0.12, 1.5), 3);
  const vijf = (a, b, gelijk) => samenCijfers(Array.from({ length: 5 }, () => ({ a, b, gelijk })));
  assert.deepEqual([vijf(3, 3, 3), vijf(0, 0, 0)], [[10, 10, 10], [6, 6, 6]]);
  const som = (l) => l.reduce((a, b) => a + b, 0);
  assert.ok(som(vijf(2, 2, 3)) > som(vijf(3, 3, 0)), 'samen gaat voor precies');
  assert.equal(som(vijf(3, 1, 2)), som(vijf(1, 3, 2)), 'het maakt niet uit wie er mist');
  assert.deepEqual([0, 19, 20, 39, 40, 60].map(vangMedaille), [1, 1, 2, 2, 3, 3]);
});
test('overgooien: de handen houden de bal vast en de voeten staan op het gras', () => {
  const hand = (sx, boven, elleboog) => [sx + 21 * Math.sin(boven) + 21 * Math.sin(boven + elleboog), -38 + 21 * Math.cos(boven) + 21 * Math.cos(boven + elleboog)], r = BAL / (0.68 * SCHAAL);
  for (let u = 0; u <= 1.0001; u += 0.05) {
    const [x, y, zak] = zwaai(u), h = vangHouding([x, y], 0, zak), afstand = [hand(13, h.a[0], h.a[1]), hand(-13, h.a[2], h.a[3])].map(([a, b]) => Math.hypot(a - x, b - y));
    assert.ok(Math.min(...afstand) < r * 1.25, `op ${u.toFixed(2)} raakt een hand de bal (${afstand.map(Math.round)}, straal ${r.toFixed(1)})`);
    assert.ok(Math.abs(Math.max(...voeten(h.b).map((p) => p[1])) * 0.68 * SCHAAL + h.heup - GROND) < 0.01, 'voeten op het gras');
  }
  const [a, b] = [zwaai(0.97), zwaai(1)]; assert.ok(b[1] < a[1], 'bij het loslaten gaat de bal omhoog');
});
test('moeilijkheid: gewoon blijft precies zoals het was', () => {
  assert.deepEqual([{ moeilijk: 'gewoon' }, {}, null].map(ruimteVan), [1, 1, 1]);
  assert.ok(ruimteVan({ moeilijk: 'makkelijk' }) > 1 && ruimteVan({ moeilijk: 'moeilijk' }) < 1);
  assert.ok(Math.abs(grensMet(0.72, 1) - 0.72) < 1e-9);
  assert.ok(grensMet(0.72, 1.4) < 0.72 && grensMet(0.72, 0.75) > 0.72);
  for (const r of [0.75, 1, 1.4]) for (const g of [0.42, 0.55, 0.72, 0.82]) assert.ok(grensMet(g, r) > 0 && grensMet(g, r) < 0.95, 'altijd haalbaar');
});
