// Post voor papa en mama: een tekening met de vinger, met plaatjes erop. Typen hoeft niet.
import { K, rh, pen } from './figuur.js';

const { sin, cos, PI } = Math;
const MAAT = 640; // tekenvel in beeldpunten; alles wordt in deze maat bewaard
const KLEUREN = [['#e2333f', 'Rood'], ['#ff8a2a', 'Oranje'], ['#ffd23f', 'Geel'], ['#3fb85c', 'Groen'], ['#2f8fe8', 'Blauw'], ['#8a55d6', 'Paars'], ['#ff8fc0', 'Roze'], ['#8a5a36', 'Bruin'], ['#34204a', 'Zwart'], ['#ffffff', 'Wit']];
const DIKTE = [[10, 'Dun'], [24, 'Gewoon'], [54, 'Dik']];
const pl = { plat: 1 };
// Elk plaatje past in een vak van 100 bij 100 rond het midden.
const STEMPELS = {
  hart: ['Hart', (P) => P.v('M 0 40 C -62 2 -44 -44 -14 -36 Q -4 -33 0 -20 Q 4 -33 14 -36 C 44 -44 62 2 0 40 Z', '#e2333f', pl)],
  lach: ['Lachend gezicht', (P, c) => { P.e(0, 0, 42, 42, '#ffd23f', pl); for (const e of [-1, 1]) P.e(e * 15, -10, 5, 8, K.ink, { plat: 1, egaal: 1 }); c.fillStyle = '#a3324a'; c.beginPath(); c.moveTo(-24, 8); c.quadraticCurveTo(0, 14, 24, 8); c.quadraticCurveTo(18, 32, 0, 32); c.quadraticCurveTo(-18, 32, -24, 8); c.fill(); }],
  kus: ['Kus', (P) => { P.v('M -44 -2 Q -22 -32 -8 -24 Q 0 -18 8 -24 Q 22 -32 44 -2 Q 22 34 0 34 Q -22 34 -44 -2 Z', '#e23a78', pl); P.b([[-40, -2], [0, 6], [40, -2]], 5, '#a81f58', pl); }],
  zon: ['Zon', (P) => { for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; P.b([[cos(a) * 31, sin(a) * 31], [cos(a) * 45, sin(a) * 45]], 8, '#ff9a2e', pl); } P.e(0, 0, 25, 25, '#ffd23f', pl); }],
  bloem: ['Bloem', (P) => { P.b([[0, 0], [0, 46]], 7, '#2fa85a', pl); for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; P.e(cos(a) * 19, -10 + sin(a) * 19, 13, 13, '#ff7eae', pl); } P.e(0, -10, 12, 12, '#ffd23f', pl); }],
  ster: ['Ster', (P) => P.ster(0, 4, 45, '#ffb91f', pl)],
  regenboog: ['Regenboog', (P, c) => ['#e2333f', '#ff8a2a', '#ffd23f', '#3fb85c', '#2f8fe8', '#8a55d6'].forEach((k, i) => { c.lineCap = 'butt'; c.lineWidth = 7; c.strokeStyle = k; c.beginPath(); c.arc(0, 24, 44 - i * 6.4, PI, 0); c.stroke(); })],
  kroon: ['Kroon', (P) => { P.v('M -36 30 L -42 -24 L -18 0 L 0 -36 L 18 0 L 42 -24 L 36 30 Z', K.goud, pl); for (const [x, k] of [[-20, '#e2333f'], [0, '#2f8fe8'], [20, '#e2333f']]) P.e(x, 18, 5.5, 5.5, k, { plat: 1, egaal: 1 }); }],
  bal: ['Voetbal', (P) => { P.e(0, 0, 41, 41, '#ffffff', pl); P.c.lineWidth = 4; P.c.strokeStyle = K.ink; P.c.beginPath(); P.c.arc(0, 0, 41, 0, 7); P.c.stroke(); const vijf = (x, y, r, a) => { P.c.fillStyle = K.ink; P.c.beginPath(); for (let i = 0; i < 5; i++) P.c.lineTo(x + cos(a + i * 1.2566) * r, y + sin(a + i * 1.2566) * r); P.c.fill(); }; vijf(0, 0, 14, -PI / 2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * 1.2566; P.b([[cos(a) * 14, sin(a) * 14], [cos(a) * 28, sin(a) * 28]], 3.5, K.ink, pl); vijf(cos(a) * 32, sin(a) * 32, 7.5, a + PI); } }],
  huis: ['Huis', (P) => { P.v(rh(-30, -8, 60, 48), '#ffd79c', pl); P.v('M -42 -6 L 0 -42 L 42 -6 Z', '#e2333f', pl); P.v(rh(-8, 12, 18, 28, 3), '#8a5a36', pl); P.v(rh(-24, 2, 13, 13, 2), '#7fd4fb', pl); P.v(rh(14, 2, 13, 13, 2), '#7fd4fb', pl); }]
};
const GROOT = 1.35; // een stempel is ruim een vijfde van het vel breed

export function post({ $, maak, api, toon, juich, fout, meld, zeg }) {
  let bezig = false;
  const stempel = (c, id) => { c.save(); STEMPELS[id][1](pen(c), c); c.restore(); };

  // kid = van wie, aan = roepnaam bij het terugschrijven, namen = wie er te kiezen zijn
  function open(kid, aan = '', namen = []) {
    const v = $('vel'), l = []; let kleur = KLEUREN[4][0], dik = DIKTE[1][0], plak = '', nu = null, voorWie = aan;
    const e = maak('canvas', 'verf'), c = e.getContext('2d'); e.width = e.height = MAAT; e.style.aspectRatio = '1'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'Tekenvel');
    const teken = () => {
      c.fillStyle = '#fffdf6'; c.fillRect(0, 0, MAAT, MAAT);
      for (const s of l) {
        if (s.id) { c.save(); c.translate(s.x, s.y); c.scale(GROOT, GROOT); stempel(c, s.id); c.restore(); continue; }
        c.lineCap = c.lineJoin = 'round'; c.strokeStyle = s.k; c.lineWidth = s.d; c.beginPath(); s.p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (s.p.length === 1) c.lineTo(s.p[0][0] + 0.1, s.p[0][1]); c.stroke();
      }
      ok.disabled = !l.length;
    };
    const plek = (q) => { const r = e.getBoundingClientRect(), b = e.clientLeft, z = (a, van, maat) => Math.max(0, Math.min(MAAT, ((a - van - b) / (maat - 2 * b)) * MAAT)); return [z(q.clientX, r.left, r.width), z(q.clientY, r.top, r.height)]; };
    e.onpointerdown = (q) => { if (!q.isPrimary || bezig) return; q.preventDefault(); try { e.setPointerCapture(q.pointerId); } catch (x) { /* geen echte vinger */ } const [x, y] = plek(q); nu = plak ? { id: plak, x, y } : { k: kleur, d: dik, p: [[x, y]] }; l.push(nu); if (plak) toon(700, 0.08); teken(); };
    e.onpointermove = (q) => { if (!nu || !q.isPrimary) return; const [x, y] = plek(q); if (nu.id) { nu.x = x; nu.y = y; } else { const [a, b] = nu.p.at(-1); if (Math.hypot(x - a, y - b) < 4) return; nu.p.push([x, y]); } teken(); }; // een plaatje schuif je met je vinger naar de goede plek
    e.onpointerup = e.onpointercancel = () => { nu = null; };

    const potten = maak('div', 'verfrij'), dikte = maak('div', 'verfrij'), plakken = maak('div', 'verfrij stempels');
    const wijs = () => {
      for (const b of potten.children) b.setAttribute('aria-pressed', !plak && b.dataset.k === kleur);
      for (const b of dikte.children) b.setAttribute('aria-pressed', !plak && +b.dataset.d === dik);
      for (const b of plakken.children) b.setAttribute('aria-pressed', b.dataset.id === plak);
    };
    for (const [k, naam] of KLEUREN) { const b = maak('button', 'verfpot'); b.style.background = k; b.dataset.k = k; b.setAttribute('aria-label', naam); b.onclick = () => { kleur = k; plak = ''; wijs(); toon(560); }; potten.append(b); }
    for (const [d, naam] of DIKTE) { const b = maak('button', 'verfkwast', naam); b.dataset.d = d; b.onclick = () => { dik = d; plak = ''; wijs(); toon(560); }; dikte.append(b); }
    for (const [id, [naam]] of Object.entries(STEMPELS)) { const b = maak('button', 'stempel'), q = maak('canvas'), p = q.getContext('2d'); b.dataset.id = id; b.setAttribute('aria-label', naam); q.width = q.height = 96; p.translate(48, 48); p.scale(0.92, 0.92); stempel(p, id); b.append(q); b.onclick = () => { plak = id; wijs(); toon(620); }; plakken.append(b); }

    const wie = maak('div', 'verfrij'); // voor wie is het? Alleen als er iets te kiezen valt.
    if (!aan && namen.length > 1) for (const n of ['', ...namen]) { const b = maak('button', 'verfkwast', n || 'Allebei'); b.setAttribute('aria-pressed', n === voorWie); b.onclick = () => { voorWie = n; for (const x of wie.children) x.setAttribute('aria-pressed', x === b); toon(560); }; wie.append(b); }
    const terug = maak('button', '', 'Laatste weg'), leeg = maak('button', '', 'Leeg vel'), twee = maak('div', 'verfrij'), ok = maak('button', 'hoofd', 'Versturen'), stop = maak('button', '', 'Toch niet');
    terug.className = leeg.className = 'verfkwast'; twee.append(terug, leeg);
    terug.onclick = () => { l.pop(); teken(); toon(300); }; leeg.onclick = () => { l.length = 0; teken(); toon(240); };
    stop.onclick = () => v.close();
    ok.onclick = async () => {
      if (bezig || !l.length) return; bezig = true; ok.disabled = true; ok.textContent = 'Bezig met versturen';
      try {
        let beeld; for (const q of [0.86, 0.7, 0.5, 0.3]) { beeld = e.toDataURL('image/jpeg', q); if (beeld.length < 240000) break; }
        await api.voegToe('kg_post?select=id', { kind_id: kid.id, beeld, aan: voorWie || null });
        juich(); v.close(); meld(voorWie ? `Verstuurd naar ${voorWie}!` : 'Verstuurd! Papa en mama zien je post in de app.');
      } catch (x) { fout(x); ok.disabled = false; ok.textContent = 'Versturen'; } finally { bezig = false; }
    };
    const kop = aan ? `Post voor ${aan}` : 'Post voor papa en mama';
    v.replaceChildren(maak('h2', '', kop), maak('p', '', 'Teken met je vinger of plak een plaatje.'), ...(wie.children.length ? [wie] : []), e, potten, dikte, plakken, twee, ok, stop);
    v.dataset.post = 1; v.addEventListener('close', () => { delete v.dataset.post; }, { once: true });
    wijs(); teken(); if (!v.open) v.showModal(); v.scrollTop = 0; zeg(kop, 'Teken met je vinger of plak een plaatje.');
  }
  return open;
}
