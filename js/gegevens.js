// Haalt alles op voor de app en het spel.
import * as api from './api.js';
import { vandaag, plus } from './datum.js';
import { stand } from './regels.js';
import { teKiezen, vlekken } from './spelregels.js';

export async function haalAlles() {
  const v = vandaag(), vanaf = plus(v, -14);
  const [personen, kinderen, taken, dagen, regels, totalen, spel, keuzes, oefeningen] = await Promise.all([
    api.haal('gp_personen', 'select=id,naam,volgorde&soort=eq.kind&actief=is.true&order=volgorde'),
    api.haal('kg_kinderen'),
    api.haal('kg_taken', 'select=*&order=volgorde'),
    api.haal('kg_dagen', 'select=kind_id,datum&datum=gte.' + vanaf),
    api.haal('kg_regels', 'select=*&order=gemaakt_op&datum=gte.' + vanaf),
    api.rpc('kg_totalen', {}),
    api.haal('kg_spel'),
    api.haal('kg_keuzes', 'select=*&order=nr'),
    api.haal('kg_oefeningen')
  ]);
  const kids = personen.map((p) => {
    const k = kinderen.find((x) => x.kind_id === p.id);
    const eigen = regels.filter((r) => r.kind_id === p.id), st = stand(totalen.filter((t) => t.kind === p.id), v);
    const sp = spel.find((x) => x.kind_id === p.id) || {}, gekozen = k ? keuzes.filter((x) => x.kind_id === p.id && x.wereld === k.wereld).map((x) => x.ding) : [];
    return {
      id: p.id, naam: p.naam, mee: !!k, ...(k || {}),
      taken: taken.filter((t) => t.kind_id === p.id),
      klaar: new Set(dagen.filter((d) => d.kind_id === p.id).map((d) => d.datum)),
      regels: eigen, stand: st,
      beurten: sp.beurten || 0, inrichting: sp.inrichting || {}, gekozen,
      kiezen: k ? teKiezen(k.wereld, gekozen, st) : 0,
      vlekken: vlekken(eigen),
      oefeningen: Object.fromEntries(oefeningen.filter((o) => o.kind_id === p.id).map((o) => [o.oefening, o]))
    };
  });
  return { v, g: plus(v, -1), kids };
}
