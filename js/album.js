// Het fotoalbum: foto's uit het spel, en vanzelf alle bekers, vaste levels en samen-feesten.
import { figuur, uiterlijk, pen, K } from './figuur.js';
import { prent, thema } from './feest.js';
import { plus } from './datum.js';

const MEDAILLE = ['', 'brons', 'zilver', 'goud'];
export const bekerTitel = (naam, m) => `${naam}, ${MEDAILLE[m]}`;
const dagVan = (t) => (t ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date(t)) : '');
const datumTekst = (d) => (d ? new Date(d + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

// Alles wat in het album hoort, nieuwste eerst. shows = [{ id, naam }], fotos = rijen uit kg_fotos zonder beeld.
export function momenten(k, weken, shows, fotos) {
  const l = fotos.map((f) => ({ soort: 'foto', titel: f.titel, datum: dagVan(f.gemaakt_op), id: f.id })), titels = new Set(l.map((x) => x.titel));
  for (const s of shows) {
    const o = k.oefeningen[s.id];
    if (o && o.best && !titels.has(bekerTitel(s.naam, o.best))) l.push({ soort: 'beker', titel: bekerTitel(s.naam, o.best), datum: dagVan(o.best_op), m: o.best });
  }
  for (const g of [...k.stand.gehaald].reverse()) if (g.level <= 80) l.push({ soort: 'level', titel: `Level ${g.level} gehaald`, datum: g.datum, level: g.level });
  weken.forEach((w, i) => { if (plus(w, 6) >= k.begonnen) l.push({ soort: 'feest', titel: `Samen gehaald: ${thema(i + 1).toLowerCase()}`, datum: w, nr: i + 1 }); });
  l.push({ soort: 'begin', titel: 'De eerste dag', datum: k.begonnen });
  return l.map((x, i) => [x, i]).sort((a, b) => (b[0].datum || '0').localeCompare(a[0].datum || '0') || a[1] - b[1]).map((x) => x[0]);
}
const onderschrift = (x) => (x.soort === 'feest' ? 'Week van ' : '') + datumTekst(x.datum);

export function album({ $, maak, api, beker, zeg, fout, meld }) {
  const beelden = new Map(); // al opgehaalde foto's
  const haalBeeld = (id) => {
    if (!beelden.has(id)) beelden.set(id, api.haal('kg_fotos', 'select=beeld&id=eq.' + id).then((r) => r[0].beeld).catch((e) => { beelden.delete(id); throw e; }));
    return beelden.get(id);
  };

  function teken(e, x, k, kids) {
    const r = e.getBoundingClientRect(); if (!r.width) return;
    const w = r.width, h = r.height, c = e.getContext('2d'); e.width = w * 2; e.height = h * 2; c.scale(2, 2);
    if (x.soort === 'feest') return prent(c, w, h, kids, x.nr);
    const P = pen(c), [a, b] = x.soort === 'beker' ? ['#fff3c9', '#ffd45e'] : k.wereld === 'paleis' ? ['#ffe3ee', '#ff9fc4'] : ['#d9f5d3', '#7fd08a'];
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) P.ster((i * 61) % w, (i * 37) % (h * 0.6), h / 60 + (i % 3) * h / 120, '#ffffff', { plat: 1, egaal: 1 });
    const s = h / 200, look = uiterlijk(k.wereld, k.inrichting), y = h * 0.95, x0 = x.soort === 'beker' ? w * 0.42 : w / 2; P.grond(x0, y, 34 * s, 7 * s);
    figuur(c, x0, y, s, { look, houding: { blij: 1, a: x.soort === 'begin' ? [2.5, 0.35, -0.5, -0.4] : [2.3, 0.3, -2.3, -0.3] } });
    if (x.soort === 'beker') beker(P, w * 0.8, y, 0.7 * s, x.m);
    if (x.soort === 'level') { P.ster(w * 0.79, h * 0.19, h * 0.16, K.goud, { plat: 1 }); c.fillStyle = K.ink; c.font = `800 ${h * 0.1}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.fillText(x.level, w * 0.79, h * 0.23); }
  }
  // Pas ophalen of tekenen als het in beeld komt.
  const zicht = new IntersectionObserver((l) => l.forEach((q) => { if (q.isIntersecting) { zicht.unobserve(q.target); q.target.vul(); } }), { rootMargin: '150px' });
  function beeld(x, k, kids) {
    const foto = x.soort === 'foto', e = maak(foto ? 'img' : 'canvas'); e.setAttribute('aria-hidden', 'true');
    e.vul = foto ? () => haalBeeld(x.id).then((b) => { e.src = b; }).catch(() => { e.style.opacity = 0.4; }) : () => teken(e, x, k, kids);
    zicht.observe(e); return e;
  }

  return async function open(k, kids, weken, shows) {
    const v = $('vel'); v.replaceChildren(maak('h2', '', 'Mijn album'), maak('p', '', 'Even zoeken …')); if (!v.open) v.showModal();
    let fotos;
    try { fotos = await api.haal('kg_fotos', `select=id,soort,titel,gemaakt_op&kind_id=eq.${k.id}&order=gemaakt_op.desc`); } catch (e) { if (v.open) v.close(); return fout(e); }
    if (!v.open) return;
    const l = momenten(k, weken, shows, fotos);
    const kaart = (x, soort) => { const b = maak(soort, 'kiekje'); b.append(beeld(x, k, kids), maak('b', '', x.titel), maak('span', '', onderschrift(x))); return b; };
    const lijst = (boven = 0) => {
      const g = maak('div', 'album'), s = maak('button', 'hoofd', 'Klaar'); s.onclick = () => v.close();
      for (const x of l) { const b = kaart(x, 'button'); b.onclick = () => groot(x, v.scrollTop); g.append(b); }
      v.replaceChildren(maak('h2', '', 'Mijn album'), maak('p', '', 'Tik op het fototoestel in het spel voor een nieuwe foto. Bekers en levels komen er vanzelf bij.'), g, s); v.scrollTop = boven;
    };
    const groot = (x, boven) => {
      const p = kaart(x, 'div'), t = maak('button', 'hoofd', 'Terug naar het album'); p.classList.add('groot'); t.onclick = () => lijst(boven);
      v.replaceChildren(p, t); v.scrollTop = 0; zeg(x.titel);
      if (x.soort !== 'foto') return;
      const weg = maak('button', '', 'Foto weggooien'); let zeker = false; v.append(weg);
      weg.onclick = async () => {
        if (!zeker) { zeker = true; weg.textContent = 'Echt weggooien? Tik nog een keer'; weg.className = 'weg'; return; }
        weg.disabled = true;
        try { await api.verwijder('kg_fotos', `id=eq.${x.id}&select=id`); } catch (e) { weg.disabled = false; return fout(e); }
        l.splice(l.indexOf(x), 1); beelden.delete(x.id); meld('De foto is weg.'); if (v.open) lijst(boven);
      };
    };
    lijst();
  };
}
