// Haalt alles op voor de app en het spel.
import * as api from './api.js';
import { vandaag, uur, plus, weekdag, maandagVan } from './datum.js';
import { stand, samenVan, ouderStand } from './regels.js';
import { teKiezen, vlekken } from './spelregels.js';

// De hele stand als tekst, om te zien of er iets veranderd is.
// Speeltijd telt per minuut mee, anders verspringt het scherm steeds terwijl er op de andere telefoon gespeeld wordt.
export const afdruk = (d) => JSON.stringify(d, (s, x) => (x instanceof Set ? [...x].sort() : s === 'gespeeld' ? Math.floor(x / 60) : x));
// Kijkt steeds even of de andere telefoon iets veranderd heeft, zolang de app in beeld is.
export function volg(kijk) {
  let bezig = false;
  setInterval(async () => {
    if (bezig || document.hidden) return;
    bezig = true;
    try { await kijk(); } finally { bezig = false; }
  }, 10000);
}

// Gezamenlijk weekdoel. Eenmaal gehaald blijft gehaald; op maandag kan de zondag nog zijn ingevuld.
async function samenStand(kids, v, gehaald) {
  const deze = maandagVan(v), vorige = plus(deze, -7);
  for (const week of weekdag(v) === 1 ? [vorige, deze] : [deze]) {
    const s = samenVan(kids, week, v);
    if (!s || s.aantal < s.doel || gehaald.some((x) => x.week === week)) continue;
    try { await api.voegToe('kg_samen', { week, ...s }, 'ignore-duplicates'); gehaald.push({ week, ...s }); } catch (e) { if (e.uitgelogd) throw e; }
  }
  gehaald.sort((a, b) => (a.week < b.week ? -1 : 1));
  const laatste = gehaald.at(-1), nu = samenVan(kids, deze, v);
  return { nu, klaar: gehaald.some((x) => x.week === deze), feest: laatste && laatste.week >= vorige ? gehaald.length : 0, weken: gehaald.map((x) => x.week) };
}

export async function haalAlles() {
  const v = vandaag(), vanaf = plus(v, -14);
  const [personen, kinderen, taken, dagen, regels, totalen, spel, keuzes, oefeningen, samen, pauzes, reeksen, briefjes, groei, speeltijd, ouders, oudertaken, oudergedaan, post] = await Promise.all([
    api.haal('gp_personen', 'select=id,naam,soort,volgorde&soort=in.(kind,ouder)&actief=is.true&order=volgorde'),
    api.haal('kg_kinderen'),
    api.haal('kg_taken', 'select=*&order=volgorde'),
    api.haal('kg_dagen', 'select=kind_id,datum&datum=gte.' + vanaf),
    api.haal('kg_regels', 'select=*&order=gemaakt_op&datum=gte.' + vanaf),
    api.rpc('kg_totalen', {}),
    api.haal('kg_spel'),
    api.haal('kg_keuzes', 'select=*&order=nr'),
    api.haal('kg_oefeningen'),
    api.haal('kg_samen', 'select=week,aantal,doel&order=week'),
    api.haal('kg_pauzes', 'select=kind_id,van,tot&order=van'),
    api.rpc('kg_reeksen', {}),
    api.haal('kg_briefjes', 'select=id,kind_id,van,tekst,gemaakt_op&gelezen_op=is.null&order=gemaakt_op'), // alleen wat nog dicht is
    api.haal('kg_groei', 'select=kind_id,stap'),
    api.haal('kg_speeltijd', 'select=kind_id,datum,seconden,extra_tot&datum=eq.' + v),
    api.haal('kg_ouders'),
    api.haal('kg_oudertaken', 'select=*&actief=is.true&order=volgorde,gemaakt_op'),
    api.haal('kg_oudergedaan', 'select=taak_id,periode,kind_id&periode=gte.' + maandagVan(v)),
    api.haal('kg_post', 'select=id,kind_id,aan,gemaakt_op&gelezen_op=is.null&order=gemaakt_op') // zonder de tekening, die komt bij het openen
  ]);
  const kids = personen.filter((p) => p.soort === 'kind').map((p) => {
    const k = kinderen.find((x) => x.kind_id === p.id);
    const eigen = regels.filter((r) => r.kind_id === p.id), st = stand(totalen.filter((t) => t.kind === p.id), v);
    const tijd = speeltijd.find((x) => x.kind_id === p.id) || {};
    const sp = spel.find((x) => x.kind_id === p.id) || {}, gekozen = k ? keuzes.filter((x) => x.kind_id === p.id && x.wereld === k.wereld).map((x) => x.ding) : [];
    return {
      id: p.id, naam: p.naam, mee: !!k, ...(k || {}),
      taken: taken.filter((t) => t.kind_id === p.id),
      pauzes: pauzes.filter((x) => x.kind_id === p.id),
      reeksen: reeksen.filter((x) => x.kind === p.id),
      briefjes: briefjes.filter((x) => x.kind_id === p.id),
      groei: groei.filter((x) => x.kind_id === p.id).map((x) => x.stap),
      gespeeld: tijd.seconden || 0, extra_tot: tijd.extra_tot || null, // vandaag
      post: post.filter((x) => x.kind_id === p.id),
      klaar: new Set(dagen.filter((d) => d.kind_id === p.id).map((d) => d.datum)),
      regels: eigen, stand: st,
      beurten: sp.beurten || 0, inrichting: sp.inrichting || {}, gekozen,
      kiezen: k ? teKiezen(k.wereld, gekozen, st) : 0,
      vlekken: vlekken(eigen),
      oefeningen: Object.fromEntries(oefeningen.filter((o) => o.kind_id === p.id).map((o) => [o.oefening, o]))
    };
  });
  // papa en mama: mee is pas waar als ze dat zelf bij Ouders gekozen hebben
  const groten = personen.filter((p) => p.soort === 'ouder').map((p) => {
    const o = ouders.find((x) => x.ouder_id === p.id);
    return { id: p.id, naam: o ? o.roepnaam : p.naam, eigen: p.naam, gekozen: !!o, mee: !!o && o.mee, uiterlijk: (o && o.uiterlijk) || {}, ...ouderStand(oudertaken.filter((t) => t.ouder_id === p.id), oudergedaan, v) };
  });
  return { v, g: plus(v, -1), ochtend: uur() < 12, kids, ouders: groten, samen: await samenStand(kids, v, samen) };
}
