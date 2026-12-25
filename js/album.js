// Het fotoalbum: foto's uit het spel, en vanzelf alle bekers, vaste levels en samen-feesten.
import { figuur, uiterlijk, pen, K, rh } from './figuur.js';
import { MIJLPALEN, volgendeSticker } from './regels.js';
import { sticker } from './plaatjes.js';
import { prent, thema } from './feest.js';
import { plus } from './datum.js';

const MEDAILLE = ['', 'brons', 'zilver', 'goud'];
export const bekerTitel = (naam, m) => `${naam}, ${MEDAILLE[m]}`;
const dagVan = (t) => (t ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date(t)) : '');
const datumTekst = (d) => (d ? new Date(d + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

// Alles wat in het album hoort, nieuwste eerst. shows = [{ id, naam }], fotos = rijen uit kg_fotos zonder beeld.
export function momenten(k, weken, shows, fotos, brieven = []) {
  const l = fotos.map((f) => ({ soort: 'foto', titel: f.titel, datum: dagVan(f.gemaakt_op), id: f.id })), titels = new Set(l.map((x) => x.titel));
  for (const s of shows) {
    const o = k.oefeningen[s.id];
    if (o && o.best && !titels.has(bekerTitel(s.naam, o.best))) l.push({ soort: 'beker', titel: bekerTitel(s.naam, o.best), datum: dagVan(o.best_op), m: o.best });
  }
  for (const g of [...k.stand.gehaald].reverse()) if (g.level <= 80) l.push({ soort: 'level', titel: `Level ${g.level} gehaald`, datum: g.datum, level: g.level });
  weken.forEach((w, i) => { if (plus(w, 6) >= k.begonnen) l.push({ soort: 'feest', titel: `Samen gehaald: ${thema(i + 1).toLowerCase()}`, datum: w, nr: i + 1 }); });
  for (const b of brieven) l.push({ soort: 'brief', titel: `Briefje van ${b.van}`, datum: dagVan(b.gemaakt_op), id: b.id, tekst: b.tekst, van: b.van });
  for (const r of k.reeksen || []) {
    const taak = k.taken.find((t) => t.id === r.taak);
    if (taak) for (const s of r.stickers) l.push({ soort: 'sticker', titel: `${s.n} dagen op rij: ${taak.naam}`, datum: s.datum, n: s.n, keer: s.keer, taak });
  }
  l.push({ soort: 'begin', titel: 'De eerste dag', datum: k.begonnen });
  return l.map((x, i) => [x, i]).sort((a, b) => (b[0].datum || '0').localeCompare(a[0].datum || '0') || a[1] - b[1]).map((x) => x[0]);
}
// Envelop met een hartje; x,y = het midden.
export function envelop(P, x, y, s) {
  const q = (a, b) => `${x + a * s} ${y + b * s}`; P.v(rh(x - 36 * s, y - 25 * s, 72 * s, 50 * s, 6 * s), '#ffffff'); P.b([[x - 34 * s, y + 23 * s], [x - 8 * s, y - 1 * s]], 2 * s, '#e3d3ea', { plat: 1 }); P.b([[x + 34 * s, y + 23 * s], [x + 8 * s, y - 1 * s]], 2 * s, '#e3d3ea', { plat: 1 });
  P.v(`M ${q(-36, -21)} Q ${q(-35, -25)} ${q(-31, -25)} L ${q(31, -25)} Q ${q(35, -25)} ${q(36, -21)} L ${q(4, 7)} Q ${q(0, 10)} ${q(-4, 7)} Z`, '#ffd9e8'); P.v(`M ${q(0, 14)} C ${q(-17, 2)} ${q(-9, -9)} ${q(0, -1)} C ${q(9, -9)} ${q(17, 2)} ${q(0, 14)} Z`, K.rood, { plat: 1 });
}
// Het briefje zelf, om te lezen.
export function briefje(maak, b) { const e = maak('div', 'briefje'); e.append(maak('p', '', b.tekst), maak('p', 'van', b.van)); return e; }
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
    const P = pen(c), [a, b] = x.soort === 'brief' ? ['#fff3dc', '#ffd9a0'] : x.soort === 'beker' ? ['#fff3c9', '#ffd45e'] : k.wereld === 'paleis' ? ['#ffe3ee', '#ff9fc4'] : ['#d9f5d3', '#7fd08a'];
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) P.ster((i * 61) % w, (i * 37) % (h * 0.6), h / 60 + (i % 3) * h / 120, '#ffffff', { plat: 1, egaal: 1 });
    if (x.soort === 'brief') return envelop(P, w / 2, h / 2, w / 100);
    const s = h / 200, look = uiterlijk(k.wereld, k.inrichting), y = h * 0.95, x0 = x.soort === 'beker' ? w * 0.42 : w / 2; P.grond(x0, y, 34 * s, 7 * s);
    figuur(c, x0, y, s, { look, houding: { blij: 1, a: x.soort === 'begin' ? [2.5, 0.35, -0.5, -0.4] : [2.3, 0.3, -2.3, -0.3] } });
    if (x.soort === 'beker') beker(P, w * 0.8, y, 0.7 * s, x.m);
    if (x.soort === 'level') { P.ster(w * 0.79, h * 0.19, h * 0.16, K.goud, { plat: 1 }); c.fillStyle = K.ink; c.font = `800 ${h * 0.1}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.fillText(x.level, w * 0.79, h * 0.23); }
  }
  // Pas ophalen of tekenen als het in beeld komt.
  const zicht = new IntersectionObserver((l) => l.forEach((q) => { if (q.isIntersecting) { zicht.unobserve(q.target); q.target.vul(); } }), { rootMargin: '150px' });
  function beeld(x, k, kids) {
    if (x.soort === 'sticker') { const e = maak('div', 'plak'); e.innerHTML = sticker(x.taak, x.n); return e; }
    const foto = x.soort === 'foto', e = maak(foto ? 'img' : 'canvas'); e.setAttribute('aria-hidden', 'true');
    e.vul = foto ? () => haalBeeld(x.id).then((b) => { e.src = b; }).catch(() => { e.style.opacity = 0.4; }) : () => teken(e, x, k, kids);
    zicht.observe(e); return e;
  }

  return async function open(k, kids, weken, shows) {
    const v = $('vel'); v.replaceChildren(maak('h2', '', 'Mijn album'), maak('p', '', 'Even zoeken …')); if (!v.open) v.showModal();
    let fotos, brieven;
    try { [fotos, brieven] = await Promise.all([api.haal('kg_fotos', `select=id,soort,titel,gemaakt_op&kind_id=eq.${k.id}&order=gemaakt_op.desc`), api.haal('kg_briefjes', `select=id,van,tekst,gemaakt_op&kind_id=eq.${k.id}&gelezen_op=not.is.null&order=gemaakt_op.desc`)]); } catch (e) { if (v.open) v.close(); return fout(e); }
    if (!v.open) return;
    const l = momenten(k, weken, shows, fotos, brieven);
    const kaart = (x, soort) => { const b = maak(soort, 'kiekje'); b.append(beeld(x, k, kids), maak('b', '', x.titel), maak('span', '', onderschrift(x))); return b; };
    const lijst = (boven = 0) => {
      const g = maak('div', 'album'), s = maak('button', 'hoofd', 'Klaar'), st = maak('button', 'geel', 'Mijn stickers'); s.onclick = () => v.close(); st.onclick = () => stickervel(v.scrollTop);
      for (const x of l) { const b = kaart(x, 'button'); b.onclick = () => groot(x, v.scrollTop); g.append(b); }
      v.replaceChildren(maak('h2', '', 'Mijn album'), maak('p', '', 'Tik op het fototoestel in het spel voor een nieuwe foto. Bekers, levels, stickers en briefjes komen er vanzelf bij.'), rijen.length ? st : '', g, s); v.scrollTop = boven;
    };
    // Per dagtaak: hoe lang de reeks nu is, en welke stickers er al zijn.
    const rijen = k.taken.filter((t) => t.soort === 'dag' && (t.actief || (k.reeksen.find((r) => r.taak === t.id) || { stickers: [] }).stickers.length)).map((t) => [t, k.reeksen.find((r) => r.taak === t.id) || { nu: 0, stickers: [] }]);
    const stickervel = (boven) => {
      const t = maak('button', 'hoofd', 'Terug naar het album'); t.onclick = () => lijst(boven);
      v.replaceChildren(maak('h2', '', 'Mijn stickers'), maak('p', '', 'Doe een taak een paar dagen achter elkaar, dan krijg je een sticker. Een dag gemist? Dan begin je gewoon opnieuw. Je stickers houd je altijd.'), ...rijen.map(([taak, r]) => {
        const e = maak('section', 'reeksrij'), n = volgendeSticker(r.nu), rij = maak('div', 'plakrij');
        rij.innerHTML = MIJLPALEN.map((m) => { const s = r.stickers.find((q) => q.n === m); return `<span role="img" aria-label="${m} dagen${s ? ', gehaald' : ''}">${sticker(taak, m, !s)}${s && s.keer > 1 ? `<i>${s.keer} keer</i>` : ''}</span>`; }).join('');
        e.append(maak('b', '', taak.naam), maak('span', '', `${r.nu === 1 ? '1 dag' : r.nu + ' dagen'} op rij.${n ? ` Nog ${n - r.nu} tot de volgende sticker.` : ' Alle stickers gehaald!'}`), rij); return e;
      }), t); v.scrollTop = 0; zeg('Mijn stickers', ...rijen.filter(([, r]) => r.nu).map(([taak, r]) => `${taak.naam}, ${r.nu === 1 ? '1 dag' : r.nu + ' dagen'} op rij`));
    };
    const groot = (x, boven) => {
      const p = x.soort === 'brief' ? briefje(maak, x) : kaart(x, 'div'), t = maak('button', 'hoofd', 'Terug naar het album'); if (x.soort !== 'brief') p.classList.add('groot'); t.onclick = () => lijst(boven);
      v.replaceChildren(p, t); v.scrollTop = 0; zeg(x.titel, x.tekst);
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
