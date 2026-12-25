// Draaien: node --test app/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { start, levelVan, stand, takenVan, goedTeMaken, luisteren, rondjeVan, nogInTeVullen, opPauze, samenVan } from '../js/regels.js';

const d = (datum, punten) => ({ datum, punten });

test('levelgrenzen', () => {
  assert.deepEqual([1, 2, 5, 6, 7, 11, 12].map(start), [0, 100, 400, 500, 700, 1500, 1800]);
  assert.deepEqual([21, 22, 81].map(start), [4500, 5000, 34500]);
  assert.equal(levelVan(0), 1);
  assert.equal(levelVan(99), 1);
  assert.equal(levelVan(100), 2);
  assert.equal(levelVan(1499), 10);
});

test('nooit onder nul en verlies telt niet door', () => {
  const s = stand([d('2027-01-04', -40), d('2027-01-05', 30)], '2027-01-05');
  assert.equal(s.score, 30);
});

test('hoogstens één level per week terug', () => {
  const op = [d('2027-01-04', 360)]; // level 4
  const s = stand([...op, d('2027-01-11', -100), d('2027-01-12', -100), d('2027-01-13', -100)], '2027-01-13');
  assert.equal(s.score, 200);
  assert.equal(s.level, 3);
  const t = stand([...op, d('2027-01-11', -300), d('2027-01-18', -300)], '2027-01-18');
  assert.equal(t.level, 2);
});

test('level 5 en 10 zijn vaste plekken', () => {
  const s = stand([d('2027-01-04', 420), d('2027-01-11', -90), d('2027-01-18', -90)], '2027-01-18');
  assert.equal(s.level, 5);
  assert.equal(s.score, 400);
  const t = stand([d('2027-01-04', 1350), d('2027-01-11', -500), d('2027-01-18', -500)], '2027-01-18');
  assert.equal(t.score, start(10));
});

test('volgorde van aanleveren maakt niet uit', () => {
  const l = [d('2027-01-11', -90), d('2027-01-04', 420)];
  assert.equal(stand(l, '2027-01-12').score, 400);
});

test('voortgang binnen het level', () => {
  const s = stand([d('2027-01-04', 550)], '2027-01-04');
  assert.deepEqual([s.level, s.in, s.nodig], [6, 50, 200]);
});

const taak = (id, soort, meer = {}) => ({ id, soort, actief: true, uiterlijk: 7, volgorde: 1, ...meer });
const rij = (taak_id, datum, periode, uitkomst = 'ja') => ({ taak_id, datum, periode, uitkomst, soort: 'taak' });

test('weektaak: open tot de uiterste dag, daarna weg, volgende maandag terug', () => {
  const t = [taak('w', 'week', { uiterlijk: 6 })];
  assert.equal(takenVan('2027-01-06', t, [])[0].moet, false);
  assert.equal(takenVan('2027-01-09', t, [])[0].moet, true);
  assert.equal(takenVan('2027-01-10', t, []).length, 0);
  assert.equal(takenVan('2027-01-11', t, [])[0].status, 'open');
});

test('weektaak die al gedaan is, vraagt niet opnieuw', () => {
  const t = [taak('w', 'week')];
  const r = [rij('w', '2027-01-05', '2027-01-04')];
  assert.equal(takenVan('2027-01-10', t, r)[0].status, 'eerder');
  assert.equal(takenVan('2027-01-05', t, r)[0].status, 'ja');
  assert.equal(takenVan('2027-01-11', t, r)[0].status, 'open');
});

test('uitgezette taak blijft zichtbaar op dagen waar hij is ingevuld', () => {
  const t = [taak('a', 'dag', { actief: false })];
  assert.equal(takenVan('2027-01-05', t, []).length, 0);
  assert.equal(takenVan('2027-01-05', t, [rij('a', '2027-01-05', '2027-01-05')]).length, 1);
});

test('goedmaken: gisteren wel, eergisteren niet, luisteren ook vandaag', () => {
  const r = [
    { ...rij('a', '2027-01-05', '2027-01-05', 'nee'), id: 1 }, { ...rij('a', '2027-01-04', '2027-01-04', 'nee'), id: 2 },
    { ...rij('a', '2027-01-06', '2027-01-06', 'nee'), id: 3 }, { soort: 'niet', uitkomst: 'nee', datum: '2027-01-06', id: 4 }
  ];
  assert.deepEqual(goedTeMaken('2027-01-06', '2027-01-05', r).map((x) => x.id), [1, 4]);
});

test('luisteren: eerst waarschuwen, hoogstens drie keer', () => {
  const v = '2027-01-06', r = [];
  const zet = (soort) => r.push({ soort, datum: v });
  assert.deepEqual([luisteren(r, v).waarschuwing, luisteren(r, v).niet], [true, false]);
  zet('waarschuwing');
  assert.deepEqual([luisteren(r, v).waarschuwing, luisteren(r, v).niet], [false, true]);
  zet('niet'); zet('waarschuwing'); zet('niet'); zet('waarschuwing'); zet('niet');
  assert.deepEqual([luisteren(r, v).waarschuwing, luisteren(r, v).niet], [false, false]);
});

test('weekoverzicht en samen', async () => {
  const { weekVan, samenVan } = await import('../js/regels.js');
  const taken = [{ id: 't', soort: 'dag', actief: true, volgorde: 1 }, { id: 'w', soort: 'week', actief: true, volgorde: 2 }, { id: 'b', soort: 'bonus', actief: true, volgorde: 3 }];
  const r = (datum, uitkomst, taak_id = 't', punten = 10) => ({ datum, uitkomst, taak_id, soort: 'taak', punten });
  const ma = '2027-01-04', a = { mee: true, begonnen: '2027-01-01', taken, regels: [r('2027-01-03', 'ja'), r('2027-01-04', 'ja'), r('2027-01-05', 'nee', 't', -5), r('2027-01-06', 'hersteld', 't', 0), r('2027-01-06', 'ja', 'b')] };
  const w = weekVan(a, ma, '2027-01-07');
  assert.deepEqual(w.taken[0].dagen, ['ja', 'nee', 'hersteld', 'leeg', 'buiten', 'buiten', 'buiten']);
  assert.equal(w.punten, 15);
  assert.equal(w.lastig[0].mis, 2);
  const b = { mee: true, begonnen: '2027-01-08', taken, regels: [] }; // vrijdag begonnen: 3 dagen + 1 weektaak
  assert.deepEqual(samenVan([a, b], ma, '2027-01-07'), { aantal: 3, doel: 9 }); // 0,75 x (8 + 4)
  assert.equal(samenVan([a], ma, '2027-01-07'), null);
});
test('plaatjes bij de beginlijst', async () => {
  const { raad } = await import('../js/plaatjes.js');
  assert.deepEqual(['Tanden poetsen, ochtend', 'Schone kleren aan', 'Bed opmaken', 'Wc hygiëne', 'Kleren opruimen: vies in de wasmand, schoon in de kast', 'Tanden poetsen, avond', 'Kamer opruimen', 'Kleren opvouwen', 'Tafel dekken', 'Tafel afruimen', 'Iets geks'].map(raad),
    ['tandochtend', 'kleren', 'bed', 'wc', 'was', 'tandavond', 'kamer', 'vouwen', 'dekken', 'afruimen', 'ster']);
});

test('vast level dat overdag gehaald is, blijft ook na minpunten op dezelfde dag', () => {
  const s = stand([{ datum: '2027-01-04', punten: 385 }, { datum: '2027-01-05', punten: 0, plus: 20, min: 20 }], '2027-01-05');
  assert.deepEqual([s.score, s.level, s.vast, s.top], [400, 5, 5, 405]);
  assert.deepEqual(s.gehaald, [{ level: 5, datum: '2027-01-05' }]);
  // zonder vast level gaan de punten er gewoon af
  assert.equal(stand([{ datum: '2027-01-04', punten: 10, plus: 30, min: 20 }], '2027-01-04').score, 10);
  assert.deepEqual(stand([{ datum: '2027-01-04', punten: 1200 }], '2027-01-04').gehaald.map((x) => x.level), [5]);
  assert.deepEqual(stand([{ datum: '2027-01-04', punten: 3100 }], '2027-01-04').gehaald.map((x) => x.level), [5, 10, 15]);
});
test('rondjes: ochtend vraagt alleen open ochtendtaken, avond de rest', () => {
  const t = [taak('tand', 'dag', { ochtend: true }), taak('bed', 'dag', { ochtend: true, volgorde: 2 }), taak('wc', 'dag', { volgorde: 3 }), taak('b', 'bonus', { volgorde: 4 })], v = '2027-01-05';
  const namen = (q) => [q.vragen.map((x) => x.id).join(), q.extra.map((x) => x.id).join()];
  assert.deepEqual(namen(rondjeVan('ochtend', v, t, [rij('tand', v, v)])), ['bed', '']);
  assert.deepEqual(namen(rondjeVan('avond', v, t, [rij('tand', v, v)])), ['bed,wc', 'b']);
});
test('gisteren invullen: niet na een pauze, en alleen als er nog iets openstaat', () => {
  const t = [taak('a', 'dag'), taak('b', 'bonus')], g = '2027-01-05', k = { begonnen: '2027-01-01', klaar: new Set(), taken: t, regels: [], pauzes: [] };
  assert.equal(nogInTeVullen(k, g), true);
  assert.equal(nogInTeVullen({ ...k, pauzes: [{ van: '2027-01-03', tot: '2027-01-05' }] }, g), false);
  assert.equal(nogInTeVullen({ ...k, pauzes: [{ van: '2027-01-03', tot: '2027-01-04' }] }, g), true);
  assert.equal(nogInTeVullen({ ...k, regels: [rij('a', g, g)] }, g), false);
  assert.equal(nogInTeVullen({ ...k, klaar: new Set([g]) }, g), false);
  assert.equal(nogInTeVullen({ ...k, begonnen: '2027-01-06' }, g), false);
  assert.deepEqual([opPauze({ pauzes: [{ van: g, tot: null }] }, '2027-02-01'), opPauze({ pauzes: [{ van: g, tot: null }] }, '2027-01-04')], [true, false]);
});
test('pauze verlaagt het weekdoel per dag, nooit in één klap', () => {
  const taken = Array.from({ length: 6 }, (_, i) => taak('t' + i, 'dag')).concat(taak('w1', 'week'), taak('w2', 'week')), ma = '2027-01-04', don = '2027-01-07';
  const vol = (id) => ({ mee: true, begonnen: '2026-12-01', taken, pauzes: [], regels: ['04', '05', '06'].flatMap((d) => taken.slice(0, 6).map((t) => rij(id + t.id, '2027-01-' + d, '2027-01-' + d))) });
  const a = vol('a'), b = vol('b'), p = (van, tot = null) => ({ ...b, pauze: !tot, pauzes: [{ van, tot }] });
  assert.deepEqual(samenVan([a, b], ma, don), { aantal: 36, doel: 66 });
  assert.deepEqual(samenVan([a, p(don)], ma, don), { aantal: 36, doel: 62 }); // één dag eraf, klusjes blijven tellen
  assert.deepEqual(samenVan([a, p(don)], ma, '2027-01-10'), { aantal: 36, doel: 48 });
  assert.deepEqual(samenVan([a, p('2026-12-20')], ma, ma), { aantal: 36, doel: 33 }); // hele week weg
  assert.deepEqual(samenVan([a, p('2026-12-20', '2027-01-06')], ma, don), { aantal: 36, doel: 53 });
});
