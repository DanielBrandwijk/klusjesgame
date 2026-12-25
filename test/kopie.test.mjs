// Draaien: node --test app/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { TABELLEN, verzamel } from '../js/kopie.js';

test('de reservekopie haalt elke tabel helemaal op, ook als die in delen komt', async () => {
  const DB = { gp_personen: [{ id: 'a' }], kg_regels: Array.from({ length: 1200 }, (_, i) => ({ id: i })), kg_fotos: Array.from({ length: 40 }, (_, i) => ({ id: i })) };
  const vragen = [], stappen = [];
  const kopie = await verzamel(async (tabel, vraag) => {
    vragen.push(tabel); const q = new URLSearchParams(vraag), van = +(q.get('offset') || 0);
    if (tabel !== 'gp_personen') assert.ok(q.get('order') && +q.get('limit') <= 500, tabel);
    return (DB[tabel] || []).slice(van, van + +(q.get('limit') || 1000));
  }, (n) => stappen.push(n));
  assert.equal(kopie.tabellen.kg_regels.length, 1200);
  assert.deepEqual(kopie.tabellen.kg_regels.map((r) => r.id), DB.kg_regels.map((r) => r.id));
  assert.equal(kopie.tabellen.kg_fotos.length, 40);
  assert.equal(Object.keys(kopie.tabellen).length, TABELLEN.length + 1);
  assert.equal(stappen.at(-1), 1);
  assert.ok(!vragen.includes('kg_push'), 'adressen voor meldingen horen er niet in');
  JSON.parse(JSON.stringify(kopie));
});

test('als er iets misgaat komt er geen halve reservekopie', async () => {
  await assert.rejects(verzamel(async (tabel) => { if (tabel === 'kg_spel') throw new Error('geen verbinding'); return []; }));
});
