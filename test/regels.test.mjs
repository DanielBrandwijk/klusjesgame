// Draaien: node --test app/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { start, levelVan, stand, takenVan, goedTeMaken, luisteren } from '../js/regels.js';

const d = (datum, punten) => ({ datum, punten });

test('levelgrenzen', () => {
  assert.deepEqual([1, 2, 5, 6, 7, 11, 12].map(start), [0, 100, 400, 500, 700, 1500, 1800]);
  assert.equal(start(81), 22500);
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
  assert.deepEqual(samenVan([a, b], ma), { aantal: 3, doel: 9 }); // 0,75 x (8 + 4)
  assert.deepEqual(samenVan([a, { ...b, pauze: true }], ma), { aantal: 3, doel: 6 });
  assert.equal(samenVan([a], ma), null);
});
test('plaatjes bij de beginlijst', async () => {
  const { raad } = await import('../js/plaatjes.js');
  assert.deepEqual(['Tanden poetsen, ochtend', 'Schone kleren aan', 'Bed opmaken', 'Wc hygiëne', 'Kleren opruimen: vies in de wasmand, schoon in de kast', 'Tanden poetsen, avond', 'Kamer opruimen', 'Kleren opvouwen', 'Tafel dekken', 'Tafel afruimen', 'Iets geks'].map(raad),
    ['tandochtend', 'kleren', 'bed', 'wc', 'was', 'tandavond', 'kamer', 'vouwen', 'dekken', 'afruimen', 'ster']);
});
