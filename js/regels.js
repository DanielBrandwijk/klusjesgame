// De spelregels: levels, vaste plekken en welke taken op een dag horen. Zonder scherm of internet, dus goed te testen.
import { maandagVan, weekdag, plus } from './datum.js';

// Punten die nodig zijn om aan een level te beginnen: level 1-5 kosten 100, 6-10 200, 11-20 300, daarna 500.
export function start(level) {
  const n = Math.max(1, level) - 1;
  return Math.min(n, 5) * 100 + Math.max(0, Math.min(n, 10) - 5) * 200 + Math.max(0, Math.min(n, 20) - 10) * 300 + Math.max(0, n - 20) * 500;
}
export function levelVan(punten) {
  let l = 1;
  while (punten >= start(l + 1)) l++;
  return l;
}

// Speelt alle dagen op volgorde na.
// - Een kind zakt per week hoogstens één level onder het level van maandag.
// - Wie level 5, 10, 15 ... heeft gehaald, zakt daar niet meer onder. Per dag tellen eerst de pluspunten:
//   een vast level dat overdag gehaald is, blijft dus ook 's avonds staan.
export function stand(dagen, vandaag) {
  let score = 0, top = 0, vast = 1, week = '', maandagLevel = 1;
  const gehaald = []; // elk vast level met de dag erbij, voor het album
  for (const d of [...dagen].sort((a, b) => (a.datum < b.datum ? -1 : 1))) {
    if (maandagVan(d.datum) !== week) { week = maandagVan(d.datum); maandagLevel = levelVan(score); }
    score += d.plus ?? Math.max(0, d.punten);
    top = Math.max(top, score);
    for (const l = levelVan(score); vast < Math.floor(l / 5) * 5;) { vast = vast < 5 ? 5 : vast + 5; gehaald.push({ level: vast, datum: d.datum }); }
    score = Math.max(start(maandagLevel - 1), start(vast), score - (d.min ?? Math.max(0, -d.punten)));
  }
  if (maandagVan(vandaag) !== week) maandagLevel = levelVan(score);
  const level = levelVan(score);
  return {
    score, top, level, vast, gehaald,
    in: score - start(level),
    nodig: start(level + 1) - start(level),
    bodem: Math.max(start(maandagLevel - 1), start(vast))
  };
}

// Taken van één dag, met hun stand: open, ja, nee, hersteld of eerder (weektaak die op een andere dag al gedaan is).
export function takenVan(datum, taken, regels) {
  const uit = [];
  for (const t of taken) {
    const week = t.soort === 'week';
    const periode = week ? maandagVan(datum) : datum;
    const rij = regels.find((r) => r.taak_id === t.id && r.periode === periode);
    if (!rij && !t.actief) continue;
    let status = rij ? rij.uitkomst : 'open';
    if (week) {
      if (rij && rij.datum !== datum) {
        if (rij.uitkomst !== 'ja') continue;
        status = 'eerder';
      } else if (!rij && weekdag(datum) > t.uiterlijk) continue;
    }
    // moet = niet doen kost vandaag punten
    uit.push({ taak: t, rij, status, moet: t.soort === 'dag' || (week && weekdag(datum) === t.uiterlijk) });
  }
  return uit.sort((a, b) => a.taak.volgorde - b.taak.volgorde);
}

// Welke taken een rondje vraagt. Het ochtendrondje vraagt alleen de ochtendtaken die nog openstaan.
export function rondjeVan(deel, datum, taken, regels) {
  const open = takenVan(datum, taken, regels).filter((x) => x.status === 'open');
  const t = (l) => l.map((x) => x.taak);
  return deel === 'ochtend' ? { vragen: t(open.filter((x) => x.taak.ochtend)), extra: [] } : { vragen: t(open.filter((x) => x.moet)), extra: t(open.filter((x) => !x.moet)) };
}

// Stond een kind op deze dag op pauze? tot = de laatste dag, leeg = de pauze loopt nog.
export const opPauze = (k, dag) => (k.pauzes || []).some((p) => dag >= p.van && (!p.tot || dag <= p.tot));
// Is een voorbije dag nog in te vullen? Alleen als er nog een taak openstaat die moest.
export const nogInTeVullen = (k, dag) => !k.pauze && dag >= k.begonnen && !k.klaar.has(dag) && !opPauze(k, dag) && rondjeVan('avond', dag, k.taken, k.regels).vragen.length > 0;

// Wat nog goed te maken is: gemiste taken van gisteren, en niet luisteren van gisteren of vandaag.
export function goedTeMaken(vandaag, gisteren, regels) {
  return regels.filter((r) => r.uitkomst === 'nee' && (r.datum === gisteren || (r.datum === vandaag && r.soort === 'niet')));
}

// Welke luisterknoppen nu mogen.
export function luisteren(regels, vandaag) {
  const n = (soort) => regels.filter((r) => r.datum === vandaag && r.soort === soort).length;
  const w = n('waarschuwing'), niet = n('niet');
  return { waarschuwing: niet < 3 && w <= niet, niet: niet < 3 && w > niet, meteen: n('meteen') < 3, aantalNiet: niet };
}

/* ---- weekoverzicht en samen een doel halen ---- */
const gedaan = (r) => r.uitkomst === 'ja' || r.uitkomst === 'hersteld';

// Hoe het in één week (maandag tot en met zondag) met de taken ging.
export function weekVan(k, maandag, vandaag) {
  const dagen = Array.from({ length: 7 }, (_, i) => plus(maandag, i));
  const regels = k.regels.filter((r) => r.datum >= maandag && r.datum <= dagen[6]);
  const taken = k.taken.map((taak) => {
    const rijen = regels.filter((r) => r.taak_id === taak.id);
    return {
      taak,
      dagen: dagen.map((d) => (rijen.find((r) => r.datum === d) || {}).uitkomst || (d < k.begonnen || d > vandaag || opPauze(k, d) ? 'buiten' : 'leeg')),
      ja: rijen.filter((r) => r.uitkomst === 'ja').length,
      mis: rijen.filter((r) => r.uitkomst !== 'ja').length
    };
  }).filter((x) => x.taak.actief || x.ja + x.mis).sort((a, b) => a.taak.volgorde - b.taak.volgorde);
  const n = (soort) => regels.filter((r) => r.soort === soort).length;
  return {
    dagen, taken, punten: regels.reduce((s, r) => s + r.punten, 0), meteen: n('meteen'), niet: n('niet'),
    goed: taken.filter((x) => x.ja >= 3 && !x.mis).map((x) => x.taak),
    lastig: taken.filter((x) => x.mis >= 2).sort((a, b) => b.mis - a.mis).slice(0, 2)
  };
}

// Het gezamenlijke weekdoel: drie kwart van alle verwachte klusjes van de kinderen samen. Bonus telt extra mee.
// Pauzedagen tellen niet mee, zodat het doel haalbaar blijft. Begon de pauze deze week, dan gaat er elke dag één dag af:
// zo haalt een pauze het doel nooit in één klap. null = er is geen doel.
export function samenVan(kids, maandag, vandaag) {
  const zondag = plus(maandag, 6), mee = kids.filter((k) => k.mee && k.begonnen <= zondag);
  if (kids.filter((k) => k.mee).length < 2 || !mee.length) return null;
  let verwacht = 0, aantal = 0;
  for (const k of mee) {
    const vrij = (d) => (k.pauzes || []).some((p) => d >= p.van && d <= (p.tot || (p.van < maandag ? zondag : vandaag)));
    const dagen = Array.from({ length: 7 }, (_, i) => plus(maandag, i)).filter((d) => d >= k.begonnen && !vrij(d)).length, n = (s) => k.taken.filter((t) => t.actief && t.soort === s).length;
    if (dagen) verwacht += n('dag') * dagen + n('week');
    aantal += k.regels.filter((r) => r.soort === 'taak' && gedaan(r) && r.datum >= maandag && r.datum <= zondag).length;
  }
  return verwacht ? { aantal, doel: Math.ceil(verwacht * 0.75) } : null;
}

/* ---- reeksen: hoeveel keer achter elkaar gedaan ---- */
// De aantallen staan ook in de databasefunctie kg_reeksen.
export const MIJLPALEN = [7, 14, 30, 60, 100, 200, 365, 500];
export const volgendeSticker = (nu) => MIJLPALEN.find((n) => n > nu) || null;
// Welke stickers er tussen twee standen bij zijn gekomen; opnieuw gehaald telt ook.
export function nieuweStickers(oud, nieuw) {
  const keer = (l, taak, n) => (((l.find((r) => r.taak === taak) || { stickers: [] }).stickers.find((s) => s.n === n)) || { keer: 0 }).keer;
  return nieuw.flatMap((r) => r.stickers.filter((s) => s.keer > keer(oud, r.taak, s.n)).map((s) => ({ taak: r.taak, n: s.n })));
}
export const aantalStickers = (reeksen) => reeksen.reduce((a, r) => a + r.stickers.reduce((b, s) => b + s.keer, 0), 0);

/* ---- speeltijd ---- */
const OCHTEND = 6 * 60; // na 'niet meer spelen na' gaat het spel om zes uur weer open
// Mag er nog gespeeld worden? minuut = minuten sinds middernacht, nu = tijdstip (voor extra tijd van papa of mama).
// over = seconden tot het poppetje gaat slapen, of null zonder grens.
export function speelruimte(k, minuut, nu = Date.now()) {
  const [u, m = 0] = String(k.speel_tot || '').split(':').map(Number);
  const klok = k.speel_tot ? (minuut < OCHTEND ? 0 : (u * 60 + m - minuut) * 60) : Infinity;
  const tijd = k.speeltijd ? k.speeltijd * 60 - (k.gespeeld || 0) : Infinity;
  const over = Math.max(Math.min(klok, tijd), k.extra_tot ? (new Date(k.extra_tot) - nu) / 1000 : 0, 0);
  return { open: over > 0, over: Number.isFinite(over) ? Math.round(over) : null, reden: over > 0 ? '' : klok <= 0 ? 'laat' : 'tijd' };
}

/* ---- papa en mama doen mee ---- */
// Welke eigen taken van een ouder zijn gedaan? Op de tribune zit wie alle dagtaken van vandaag af heeft.
// Zonder dagtaken tellen de weektaken.
export function ouderStand(taken, gedaan, vandaag) {
  const week = maandagVan(vandaag), rij = taken.filter((t) => t.actief).map((t) => ({ ...t, gedaan: gedaan.some((x) => x.taak_id === t.id && x.periode === (t.soort === 'week' ? week : vandaag)) }));
  const dag = rij.filter((t) => t.soort === 'dag'), telt = dag.length ? dag : rij;
  return { taken: rij, klaar: telt.length > 0 && telt.every((t) => t.gedaan) };
}
