// De spelregels: levels, vaste plekken en welke taken op een dag horen. Zonder scherm of internet, dus goed te testen.
import { maandagVan, weekdag } from './datum.js';

// Punten die nodig zijn om aan een level te beginnen: level 1-5 kosten 100, 6-10 200, daarna 300.
export function start(level) {
  const n = Math.max(1, level) - 1;
  return Math.min(n, 5) * 100 + Math.max(0, Math.min(n, 10) - 5) * 200 + Math.max(0, n - 10) * 300;
}
export function levelVan(punten) {
  let l = 1;
  while (punten >= start(l + 1)) l++;
  return l;
}

// Speelt alle dagen op volgorde na.
// - Een kind zakt per week hoogstens één level onder het level van maandag.
// - Wie level 5, 10, 15 ... heeft gehaald, zakt daar niet meer onder.
export function stand(dagen, vandaag) {
  let score = 0, top = 0, vast = 1, week = '', maandagLevel = 1;
  for (const d of [...dagen].sort((a, b) => (a.datum < b.datum ? -1 : 1))) {
    if (maandagVan(d.datum) !== week) { week = maandagVan(d.datum); maandagLevel = levelVan(score); }
    score = Math.max(start(maandagLevel - 1), start(vast), score + d.punten);
    top = Math.max(top, score);
    vast = Math.max(vast, Math.floor(levelVan(score) / 5) * 5);
  }
  if (maandagVan(vandaag) !== week) maandagLevel = levelVan(score);
  const level = levelVan(score);
  return {
    score, top, level, vast,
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
