// Draaien: node --test app/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { start, levelVan, stand, takenVan, goedTeMaken, luisteren, rondjeVan, nogInTeVullen, opPauze, samenVan, speelruimte, ouderStand } from '../js/regels.js';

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
test('reeksen: nieuwe stickers tussen twee standen', async () => {
  const { nieuweStickers, volgendeSticker, aantalStickers, MIJLPALEN } = await import('../js/regels.js');
  const r = (taak, nu, ...stickers) => ({ taak, nu, stickers: stickers.map(([n, keer]) => ({ n, keer, datum: '2027-01-08' })) });
  assert.deepEqual(nieuweStickers([r('a', 6)], [r('a', 7, [7, 1])]), [{ taak: 'a', n: 7 }]);
  assert.deepEqual(nieuweStickers([], [r('a', 7, [7, 1]), r('b', 3)]), [{ taak: 'a', n: 7 }]);
  assert.deepEqual(nieuweStickers([r('a', 6, [7, 1])], [r('a', 7, [7, 2])]), [{ taak: 'a', n: 7 }], 'na een gemiste dag opnieuw gehaald');
  assert.deepEqual(nieuweStickers([r('a', 7, [7, 1])], [r('a', 8, [7, 1])]), []);
  assert.deepEqual([0, 6, 7, 364, 500].map(volgendeSticker), [7, 7, 14, 365, null]);
  assert.equal(aantalStickers([r('a', 1, [7, 2], [14, 1]), r('b', 0)]), 3);
  assert.deepEqual([...MIJLPALEN].sort((a, b) => a - b), MIJLPALEN);
});
test('taken groeien mee: elk half jaar één voorstel, en nooit iets wat al op de lijst staat', async () => {
  const { voorstel, stapVan, hoeLang, ideeenVoor, IDEEEN } = await import('../js/groei.js'), { KEUZES } = await import('../js/plaatjes.js');
  const k = { mee: true, begonnen: '2026-12-25', taken: [{ naam: 'Kamer opruimen' }], groei: [] };
  assert.equal(voorstel(k, '2027-06-24'), null);
  assert.equal(voorstel(k, '2027-06-25').stap, 1);
  assert.equal(voorstel({ ...k, groei: [1] }, '2027-08-01'), null, 'al beantwoord');
  const jaar = voorstel({ ...k, groei: [1], taken: [{ naam: ' vaatwasser uitruimen' }] }, '2027-12-26');
  assert.equal(jaar.stap, 2);
  assert.ok(jaar.ideeen[0].vanaf === 2 && !jaar.ideeen.some((x) => x.naam === 'Vaatwasser uitruimen'));
  assert.equal(jaar.ideeen.at(-1).vanaf, 1, 'oude ideeën blijven in de lijst');
  assert.equal(voorstel({ ...k, taken: IDEEEN }, '2029-01-01'), null, 'op is op');
  assert.equal(voorstel({ naam: 'x', mee: false, taken: [] }, '2029-01-01'), null);
  assert.equal(stapVan('2026-12-25', '2026-12-01'), 0);
  assert.deepEqual([1, 2, 3, 4, 5].map(hoeLang), ['een half jaar', '1 jaar', 'anderhalf jaar', '2 jaar', '2 en een half jaar']);
  assert.equal(ideeenVoor([], 4).length, IDEEEN.length);
  for (const x of IDEEEN) { // past in de database en bij de afgesproken punten
    assert.ok(x.naam.length <= 60 && x.uitleg.length <= 400, x.naam);
    assert.ok(KEUZES.some((p) => p.id === x.plaatje), x.plaatje);
    assert.deepEqual([x.plus, x.min].join(), { bonus: '10,0', week: '20,10', dag: '5,2' }[x.soort], x.naam);
  }
});
test('opruimrace: de voet op de grond glijdt niet weg en de andere voet blijft erboven', async () => {
  globalThis.window ??= {}; globalThis.document ??= { addEventListener() {} }; globalThis.addEventListener ??= () => {};
  const { pas, wegBij, PASLENGTE } = await import('../js/race.js');
  assert.ok(PASLENGTE > 100 && PASLENGTE < 170, 'paslengte ' + PASLENGTE);
  let glij = 0, terug = 0, laag = Infinity, hoog = 0, vorig = pas(0), vw = 0;
  for (let i = 1; i <= 600; i++) {
    const p = pas((i / 600) % 1), w = wegBij(i / 600);
    if (p.laag === vorig.laag) glij = Math.max(glij, Math.abs(p.punten[p.laag][0] + w - vorig.punten[p.laag][0] - vw));
    terug = Math.min(terug, w - vw); laag = Math.min(laag, p.diep); hoog = Math.max(hoog, p.diep);
    vorig = p; vw = w;
  }
  assert.ok(glij < 0.12, 'glijdt ' + glij); assert.ok(terug > -0.01, 'nooit achteruit ' + terug); assert.ok(hoog - laag < 12, 'heupen gaan rustig op en neer: ' + (hoog - laag));
  assert.ok(Math.abs(wegBij(3.5) - 3 * PASLENGTE - wegBij(0.5)) < 1e-9);
});

test('speeltijd: minuten per dag, een eindtijd en extra tijd', () => {
  const nu = Date.parse('2027-01-04T18:00:00Z'), u = (h, m = 0) => h * 60 + m;
  assert.deepEqual(speelruimte({}, u(23), nu), { open: true, over: null, reden: '' }, 'zonder grens altijd open');
  assert.deepEqual(speelruimte({ speeltijd: 15, gespeeld: 600 }, u(16), nu), { open: true, over: 300, reden: '' });
  assert.deepEqual(speelruimte({ speeltijd: 15, gespeeld: 900 }, u(16), nu), { open: false, over: 0, reden: 'tijd' });
  assert.equal(speelruimte({ speel_tot: '19:30:00' }, u(19, 29), nu).over, 60);
  assert.equal(speelruimte({ speel_tot: '19:30:00' }, u(19, 30), nu).reden, 'laat');
  assert.equal(speelruimte({ speel_tot: '19:30:00' }, u(5, 59), nu).open, false, 'midden in de nacht slaapt het poppetje nog');
  assert.equal(speelruimte({ speel_tot: '19:30:00' }, u(6), nu).open, true);
  assert.equal(speelruimte({ speeltijd: 15, speel_tot: '19:30:00', gespeeld: 0 }, u(19, 25), nu).over, 300, 'het eerste dat ophoudt telt');
  assert.deepEqual(speelruimte({ speeltijd: 15, speel_tot: '19:30:00', gespeeld: 2000, extra_tot: '2027-01-04T18:10:00Z' }, u(20), nu), { open: true, over: 600, reden: '' }, 'extra tijd gaat voor');
  assert.equal(speelruimte({ speeltijd: 15, gespeeld: 0, extra_tot: '2027-01-04T18:01:00Z' }, u(16), nu).over, 900, 'extra tijd maakt het nooit korter');
  assert.equal(speelruimte({ speeltijd: 15, gespeeld: 900, extra_tot: '2027-01-04T17:59:00Z' }, u(16), nu).open, false, 'extra tijd is een keer op');
});

test('papa en mama: op de tribune als de dagtaken af zijn', () => {
  const t = (id, soort, actief = true) => ({ id, soort, actief }), v = '2027-01-07', ma = '2027-01-04', l = [t('a', 'dag'), t('b', 'dag'), t('w', 'week'), t('x', 'dag', false)];
  assert.equal(ouderStand(l, [{ taak_id: 'a', periode: v }], v).klaar, false);
  const s = ouderStand(l, [{ taak_id: 'a', periode: v }, { taak_id: 'b', periode: v }, { taak_id: 'w', periode: '2026-12-28' }], v);
  assert.equal(s.klaar, true, 'een gestopte taak en een weektaak houden niets tegen');
  assert.deepEqual(s.taken.map((x) => x.gedaan), [true, true, false], 'vorige week telt niet');
  assert.equal(ouderStand(l, [{ taak_id: 'a', periode: '2027-01-06' }, { taak_id: 'b', periode: v }], v).klaar, false, 'gisteren telt niet');
  assert.equal(ouderStand([t('w', 'week')], [{ taak_id: 'w', periode: ma }], v).klaar, true);
  assert.equal(ouderStand([], [], v).klaar, false, 'zonder taken geen plek op de tribune');
});
