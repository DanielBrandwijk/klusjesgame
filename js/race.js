// Opruimrace: vijf minuten opruimen op muziek. Het poppetje loopt mee en verzamelt onderweg speelgoed. Werkt in de app en in het spel.
import { figuur, voeten, pen, rh, K, licht, donker } from './figuur.js';
import { vanzelf, zeg, zwijg } from './stem.js';
import { zacht } from './lijf.js';
const { sin, cos, abs, min, max, floor, random, PI } = Math;

export const DUUR = 300, EXTRA = 120; // seconden
const LAATSTE = 60, TEMPO = [120, 138]; // de laatste minuut gaat de muziek sneller
const plat = { plat: 1, egaal: 1 };

/* ---- lopen: de voet die op de grond staat blijft echt op zijn plek, dus de weg schuift precies zo ver als de stap groot is ---- */
const F = 0.68; // zelfde verkleining als in figuur.js
// heup en knie (in graden) op vaste momenten van één stap, zoals een mens echt loopt: hak neer, steunen, afzetten, knie op, been naar voren
const GANG = [[0, 31, 5], [0.12, 24, 15], [0.3, 4, 8], [0.5, -20, 6], [0.6, -14, 40], [0.72, 13, 66], [0.84, 33, 46], [0.94, 36, 12], [1, 31, 5]];
function been(f) {
  f -= floor(f); const n = GANG.length - 1; let i = 0; while (GANG[i + 1][0] <= f) i++;
  const p = (k) => { const m = floor(k / n), q = GANG[k - m * n]; return [q[0] + m, q[1], q[2]]; }, [a, b, c2, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)], u = (f - b[0]) / (c2[0] - b[0]);
  const vloei = (j) => { const h = c2[0] - b[0], v0 = (c2[j] - a[j]) / (c2[0] - a[0]) * h, v1 = (d[j] - b[j]) / (d[0] - b[0]) * h; return (2 * u ** 3 - 3 * u * u + 1) * b[j] + (u ** 3 - 2 * u * u + u) * v0 + (3 * u * u - 2 * u ** 3) * c2[j] + (u ** 3 - u * u) * v1; };
  return [vloei(1) * PI / 180, -vloei(2) * PI / 180];
}
export function pas(deel) { // deel = 0 tot 1, één keer links en één keer rechts
  const f = deel * 2 * PI, b = [...been(deel), ...been(deel + 0.5)], punten = voeten(b); // punten: hak en teen van beide voeten
  const laag = punten.reduce((l, p, i) => (p[1] > punten[l][1] ? i : l), 0);
  return { b, a: [0.12 - 0.62 * cos(f), 0.85, -0.78, 0.2], punten, laag, diep: punten[laag][1] };
}
const N = 240, WEG = (() => {
  const l = [0]; let v = pas(0);
  for (let i = 1; i <= N; i++) { const p = pas(i / N); l.push(l[i - 1] + v.punten[v.laag][0] - p.punten[v.laag][0]); v = p; }
  return l;
})();
export const PASLENGTE = WEG[N];
export const wegBij = (passen) => { const n = floor(passen), i = (passen - n) * N, a = floor(i); return n * PASLENGTE + WEG[a] + (WEG[min(N, a + 1)] - WEG[a]) * (i - a); };

/* ---- muziek: zelf gemaakt, per blok 4 maten van 8 tellen ---- */
const T = (n) => 440 * 2 ** ((n - 69) / 12);
const BLOK = {
  A: { m: [67, 0, 76, 0, 74, 72, 0, 67, 69, 0, 72, 0, 71, 69, 0, 0, 65, 69, 72, 0, 76, 0, 74, 72, 71, 0, 74, 0, 67, 0, 0, 0], b: [48, 45, 41, 43] },
  B: { m: [76, 76, 0, 79, 0, 76, 72, 0, 74, 74, 0, 77, 0, 74, 71, 0, 72, 0, 69, 72, 76, 0, 72, 0, 74, 0, 71, 0, 67, 0, 71, 0], b: [48, 43, 45, 43] },
  C: { m: [69, 0, 0, 72, 76, 0, 0, 0, 77, 0, 0, 76, 72, 0, 0, 0, 67, 0, 0, 72, 76, 0, 0, 0, 74, 0, 0, 71, 67, 0, 0, 0], b: [45, 41, 48, 43] }
};
const VOLGORDE = 'AABACCBA', ONDER = { 0: 5, 2: 3, 4: 4, 5: 5, 7: 3, 9: 4, 11: 4 }; // tweede stem, altijd in dezelfde toonsoort
function speler(stil, resterend) {
  let ac = null, uit = null, ruis = null, stap = 0, straks = 0, klok = 0;
  const noot = (f, t, d, soort, sterk) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = soort; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(sterk, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(uit); o.start(t); o.stop(t + d + 0.02); };
  const tik = (t, sterk, d) => { const s = ac.createBufferSource(), g = ac.createGain(), h = ac.createBiquadFilter(); s.buffer = ruis; h.type = 'highpass'; h.frequency.value = 6500; g.gain.setValueAtTime(sterk, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(h).connect(g).connect(uit); s.start(t); s.stop(t + d); };
  const bom = (t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.11); g.gain.setValueAtTime(0.34, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g).connect(uit); o.start(t); o.stop(t + 0.18); };
  const plan = () => {
    if (!ac || stil()) return;
    if (straks < ac.currentTime) straks = ac.currentTime + 0.05;
    while (straks < ac.currentTime + (document.hidden ? 1.6 : 0.4)) {
      const snel = resterend() - (straks - ac.currentTime) <= LAATSTE, tel = 60 / TEMPO[+snel] / 2, blok = floor(stap / 32), q = BLOK[VOLGORDE[blok % 8]], i = stap % 32, hoger = snel ? 2 : 0, ronde = floor(blok / 8);
      const f = q.m[i], bas = q.b[floor(i / 8)] + hoger;
      if (f && blok > 0) { noot(T(f + hoger), straks, tel * 1.7, 'triangle', 0.17); if (ronde % 2 || snel) noot(T(f + hoger - ONDER[f % 12]), straks, tel * 1.3, 'sine', 0.06); }
      if (i % 2 === 0) noot(T(bas + (i % 8 === 4 ? 7 : i % 8 === 6 ? 12 : 0)), straks, tel * 1.5, 'triangle', 0.2);
      if (i % 4 === 0) bom(straks);
      if (blok > 1 || snel) tik(straks, i % 4 === 2 ? 0.1 : 0.035, i % 4 === 2 ? 0.09 : 0.03);
      stap++; straks += tel;
    }
  };
  return {
    start() { // moet vanuit een tik van de gebruiker, anders blijft het stil
      try {
        if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); uit = ac.createGain(); uit.gain.value = 0.5; uit.connect(ac.destination); ruis = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate); const d = ruis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; }
        ac.resume(); clearInterval(klok); stap = 0; straks = 0; uit.gain.cancelScheduledValues(0); uit.gain.value = 0.5; klok = setInterval(plan, 100); plan();
      } catch (e) { /* zonder geluid kan de race ook */ }
    },
    wissel() { if (ac && uit) { uit.gain.cancelScheduledValues(0); uit.gain.value = stil() ? 0 : 0.5; straks = 0; } },
    klaar() { // muziek stopt, daarna een vrolijk slot
      clearInterval(klok); if (!ac || stil()) return; const t = ac.currentTime, oud = uit; oud.gain.setTargetAtTime(0, t, 0.08);
      uit = ac.createGain(); uit.gain.value = 0.5; uit.connect(ac.destination); [60, 64, 67, 72, 67, 72, 76].forEach((n, i) => noot(T(n + 12), t + 0.3 + i * 0.13, i === 6 ? 0.9 : 0.25, 'triangle', 0.24));
    },
    plop(hoog) { if (ac && !stil()) noot(T(84 + hoog % 5 * 2), ac.currentTime, 0.12, 'sine', 0.12); },
    stop() { clearInterval(klok); if (ac) ac.close().catch(() => {}); ac = null; }
  };
}

/* ---- speelgoed ---- */
const KL = [K.rood, K.blauw, K.goud, K.groen, '#b48cff', '#ff7a3d'];
const DING = [
  (P, k) => { P.e(0, 0, 11, 11, k); P.b([[-9, -4], [0, -1], [9, -4]], 2.5, '#ffffff', { plat: 1 }); },
  (P, k) => { P.v(rh(-10, -10, 20, 20, 3), k); P.v(rh(-5, -5, 10, 10, 2), licht(k, 0.45), { plat: 1 }); },
  (P, k) => { P.v('M -7 -12 L 4 -12 L 4 1 Q 13 3 12 11 L -4 11 Q -8 9 -7 3 Z', k); P.b([[-6, -8], [3, -8]], 3, '#ffffff', { plat: 1 }); },
  (P, k) => { P.v(rh(-12, -8, 24, 17, 2), k); P.v(rh(-9, 5, 20, 4, 1), '#ffffff', { plat: 1 }); P.b([[-7, -8], [-7, 5]], 2, donker(k, 0.25), { plat: 1 }); },
  (P) => { const k = '#c98a52'; for (const e of [-1, 1]) P.e(e * 7, -8, 4, 4, k); P.e(0, 0, 11, 10, k); P.e(0, 3, 5, 4, licht(k, 0.5), plat); for (const e of [-1, 1]) P.e(e * 4, -2, 1.5, 2, K.ink, plat); P.e(0, 1.5, 1.8, 1.4, K.ink, plat); },
  (P, k) => { P.v('M -13 6 L -13 -1 Q -8 -3 -5 -9 L 5 -9 L 8 -2 Q 13 -2 13 6 Z', k); P.v('M -3 -7 L 4 -7 L 6 -2 L -5 -2 Z', '#d7f2fb', { plat: 1 }); for (const e of [-7, 7]) P.e(e, 7, 4, 4, K.ink, { plat: 1 }); }
];
const AANTAL = 35, HOOP = (() => { const l = []; for (let r = 0, n = 9; r < 5; r++, n--) for (let i = 0; i < n; i++) l.push([(i - (n - 1) / 2) * 11, -r * 13]); return l; })(); // de berg in de kar
const speelgoed = (P, c, i, x, y, draai = 0, s = 1) => { c.save(); c.translate(x, y); c.rotate(draai); c.scale(s, s); DING[(i * 5 + floor(i / 6)) % 6](P, KL[(i * 7 + 2) % 6]); c.restore(); };

const tijd = (s) => { const n = max(0, Math.ceil(s)); return `${floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
const inWoorden = (s) => { const n = max(0, floor(s)), m = floor(n / 60), r = n % 60, a = m ? `${m} ${m === 1 ? 'minuut' : 'minuten'}` : '', b = r ? `${r} ${r === 1 ? 'seconde' : 'seconden'}` : ''; return [a, b].filter(Boolean).join(' en '); };

const STIJLEN = `#race{position:fixed;inset:0;z-index:20;overflow:hidden;background:#bfe9ff;color:#34204a;font:500 17px/1.3 "Baloo 2",ui-rounded,"Segoe UI",system-ui,sans-serif}
#race canvas{position:absolute;inset:0;width:100%;height:100%}
#race header{position:absolute;inset:calc(12px + env(safe-area-inset-top)) 12px auto;display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
#race [role=timer]{position:absolute;inset:calc(64px + env(safe-area-inset-top)) 0 auto;text-align:center;font-size:74px;line-height:1;font-weight:800;font-variant-numeric:tabular-nums;-webkit-text-stroke:10px #fff;paint-order:stroke fill;pointer-events:none}
#race .bord{position:absolute;inset:calc(70px + env(safe-area-inset-top)) 16px auto;width:fit-content;max-width:min(calc(100% - 32px),440px);margin:0 auto;padding:12px 22px 14px;text-align:center;background:#fff;border-radius:26px}
#race h2{margin:0;font-size:32px;line-height:1.1;font-weight:800}#race p{margin:6px 0 0;font-size:18px;font-weight:700}
#race footer{position:absolute;inset:auto 16px calc(16px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
#race button{min-height:48px;padding:4px 18px;font:inherit;font-weight:700;color:inherit;background:#fff;border:0;border-radius:26px;box-shadow:0 3px 0 #0003;cursor:pointer}
#race footer button{flex:1 1 40%;max-width:320px;min-height:56px;font-size:19px;font-weight:800}
#race .geel{background:linear-gradient(#ffdc6e,#ffb91f);box-shadow:0 5px 0 #c98a00}#race button:focus-visible{outline:4px solid #1b7fd1;outline-offset:2px}
@media(max-height:480px){#race [role=timer]{inset:calc(8px + env(safe-area-inset-top)) 0 auto;font-size:56px}#race .bord{inset:8px 130px auto;padding:6px 18px 8px}#race h2{font-size:25px}#race p{font-size:16px;margin-top:2px}#race footer button{flex:0 1 auto;min-height:48px}}`;

// Plaatje voor de kaart in het spel.
export function racekaart(c, w, h, wereld, look) {
  const P = pen(c), g = c.createLinearGradient(0, 0, 0, h), s = h / 172, y = h - 16, x = w / 2 + 34 * s, p = pas(0.07); g.addColorStop(0, wereld === 'paleis' ? '#ffc9e2' : '#7fcdf6'); g.addColorStop(0.7, '#fff6e4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  P.e(w * 0.2, h * 0.8, w * 0.34, h * 0.24, '#93d5a0', plat); P.e(w * 0.8, h * 0.8, w * 0.4, h * 0.28, '#a7dfae', plat); c.fillStyle = '#e9cf9f'; c.fillRect(0, h - 34, w, 34);
  const k = x - 92 * s, r = 11 * s; P.grond(k, y, 50 * s, 5); P.b([[k + 40 * s, y - 22 * s], [x - 21 * s, y - 40 * s]], 4 * s, '#7b5a3c', { plat: 1 }); for (let i = 23; i >= 0; i--) speelgoed(P, c, i, k + HOOP[i][0] * 0.8 * s, y - 34 * s + HOOP[i][1] * 0.8 * s, (i * 37 % 10 - 5) * 0.09, 0.78 * s);
  P.v(`M ${k - 44 * s} ${y - 35 * s} L ${k + 44 * s} ${y - 35 * s} L ${k + 39 * s} ${y - 10 * s} L ${k - 39 * s} ${y - 10 * s} Z`, K.rood); for (const e of [-26, 26]) { P.e(k + e * s, y - r, r, r, K.ink, { plat: 1 }); P.e(k + e * s, y - r, r * 0.6, r * 0.6, '#ffffff', { plat: 1 }); }
  P.grond(x, y, 28 * s, 5); figuur(c, x, y - (p.diep - 75) * F * 1.1 * s, 1.1 * s, { look, houding: { blij: 1, a: p.a, b: p.b } });
}
// taken = opruimtaken die nog open staan: [{ id, naam }]. afvinken(id) loopt via de gewone weg van de app; zonder afvinken staat er dat papa of mama het doet.
export function race({ naam, wereld, look, taken = [], afvinken = null, stil, zetStil, naAfloop = () => {} }) {
  if (document.getElementById('race')) return;
  const el = document.createElement('div'); el.id = 'race'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Opruimrace');
  el.innerHTML = `<style>${STIJLEN}</style><canvas aria-hidden="true"></canvas><header><button data-s>Stoppen</button><button data-g></button></header><div role="timer" hidden></div><div class="bord" role="status"><h2></h2><p></p></div><footer></footer>`;
  document.body.append(el);
  const vind = (s) => el.querySelector(s), doek = vind('canvas'), c = doek.getContext('2d'), P = pen(c), klokje = vind('[role=timer]'), bord = vind('.bord'), voet = vind('footer');
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, terug = document.activeElement;
  let W = 0, H = 0, lus = 0, stand = 'begin', begin = 0, duur = DUUR, einde = DUUR, over = 0, laatst = -1, wakker = null, geland = 0, snip = [], vorig = 0;
  const sinds = () => (Date.now() - begin) / 1000, muziek = speler(stil, () => (stand === 'loop' ? duur - sinds() : 0));
  const praat = (...t) => { if (!stil() && vanzelf()) zeg(...t); };
  const maat = () => { const d = min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; doek.width = W * d; doek.height = H * d; };
  // Het scherm mag niet uitgaan tijdens de race.
  const houWakker = async () => { try { if (stand === 'loop' && !document.hidden && navigator.wakeLock) wakker = await navigator.wakeLock.request('screen'); } catch (e) { /* dan niet */ } };
  const slaapMag = () => { if (wakker) wakker.release().catch(() => {}); wakker = null; };
  const knoppen = (...l) => { voet.replaceChildren(...l.map(([t, f, geel]) => { const b = document.createElement('button'); b.textContent = t; if (geel) b.className = 'geel'; b.onclick = f; return b; })); };
  const zegOp = (kop, tekst) => { vind('h2').textContent = kop; vind('.bord p').textContent = tekst; bord.hidden = false; praat(kop, tekst); };
  const toonGeluid = () => { const b = vind('[data-g]'); b.textContent = stil() ? 'Geluid uit' : 'Geluid aan'; b.setAttribute('aria-pressed', !stil()); };

  const passen = (t) => { const a = min(t, max(0, duur - LAATSTE)), b = max(0, t - a); return (a * TEMPO[0] + b * TEMPO[1]) / 120; }; // één stap per tel
  function start(sec) {
    Object.assign(el.dataset, { stand: 'loop' }); stand = 'loop'; duur = einde = sec; begin = Date.now(); laatst = -1; geland = 0; zwijg(); muziek.start(); houWakker();
    bord.hidden = true; klokje.hidden = false; knoppen(['Ik ben klaar!', klaar, true]);
  }
  // Eerder klaar: de speelgoedkist komt er meteen aan.
  function klaar() { if (stand !== 'loop' || einde < duur) return; const t = sinds(); over = duur - t; einde = min(duur, t + 1.8); knoppen(); }
  function finish() {
    stand = 'eind'; el.dataset.stand = 'eind'; slaapMag(); muziek.klaar(); klokje.hidden = true; laatst = -1;
    const eerder = over >= 1, wie = afvinken ? '' : ' Laat het zien aan papa of mama, dan mogen zij het afvinken.';
    zegOp(eerder ? 'Klaar!' : 'De tijd is om!', eerder ? `Nog ${inWoorden(over)} over. Wat snel, ${naam}!${wie}` : `Kijk eens hoeveel je hebt opgeruimd, ${naam}!${wie}`);
    knoppen(...taken.slice(0, 3).map((t, i) => [`${t.naam.split(':')[0]} gedaan`, () => { stop(); afvinken(t.id); }, !i]), ...(eerder ? [] : [['Nog 2 minuten', () => { over = 0; start(EXTRA); }, !taken.length]]), ['Sluiten', stop, eerder && !taken.length]);
    over = 0; if (!rustig) for (let i = 0; i < 70; i++) snip.push({ x: (random() - 0.5) * 300, y: 250 + random() * 60, vx: (random() - 0.5) * 380, vy: -random() * 360, r: random() * 6, k: KL[i % 6] });
  }

  /* ---- tekenen: 700 hoog, x = 0 in het midden, de weg ligt op y = 560 ---- */
  const GROND = 560, HELD = 34, S = 1.4, Q = F * S, KAR = -120;
  const paleis = wereld === 'paleis', lucht = paleis ? ['#ffc9e2', '#fff1dc'] : ['#7fcdf6', '#e8f8ff'];
  function decor(vb, x, deel) {
    const g = c.createLinearGradient(0, 0, 0, GROND); g.addColorStop(0, lucht[0]); g.addColorStop(1, lucht[1]); c.fillStyle = g; c.fillRect(-vb / 2, 0, vb, GROND);
    const rij = (snel, stap, f) => { const o = x * snel, n0 = floor((o - vb / 2) / stap) - 1; for (let n = n0; n * stap - o < vb / 2 + stap; n++) f(n * stap - o, ((n % 7) + 7) % 7, n); };
    rij(0.06, 210, (q, i) => { c.globalAlpha = 0.85; P.e(q, 200 + i % 3 * 44, 40, 13, '#ffffff', plat); P.e(q + 12, 190 + i % 3 * 44, 22, 15, '#ffffff', plat); c.globalAlpha = 1; });
    // het doel in de verte wordt steeds groter
    c.save(); c.translate(min(vb * 0.27, 150), 476); const z = 0.5 + 0.6 * deel; c.scale(z, z);
    if (paleis) { const k = '#d9b8f0'; for (const [a, b, h] of [[-78, 34, 120], [44, 34, 120], [-40, 80, 90], [-14, 28, 170]]) { P.v(rh(a, -h, b, h), k, { plat: 1 }); if (b < 50) P.v(`M ${a - 6} ${-h} L ${a + b / 2} ${-h - 46} L ${a + b + 6} ${-h} Z`, K.rood2, { plat: 1 }); } P.v('M -12 0 L -12 -34 Q 0 -52 12 -34 L 12 0 Z', '#9a6fc4', { plat: 1 }); }
    else { P.v('M -120 0 L -104 -74 Q 0 -104 104 -74 L 120 0 Z', '#cfd9ea', { plat: 1 }); P.v('M -92 -62 Q 0 -88 92 -62 L 98 -34 Q 0 -58 -98 -34 Z', '#8ea6cc', { plat: 1 }); for (const e of [-1, 1]) { P.b([[e * 112, 0], [e * 112, -128]], 6, '#8ea6cc', { plat: 1 }); P.v(rh(e * 112 - 18, -146, 36, 20, 4), '#fff3b0', { plat: 1 }); } }
    c.restore();
    rij(0.22, 190, (q, i) => P.e(q, 500, 150, 60 + i % 3 * 16, paleis ? ['#a7dfae', '#93d5a0'][i % 2] : ['#8fd58f', '#7cca82'][i % 2], plat));
    c.fillStyle = paleis ? '#7fcb8c' : '#62bd6b'; c.fillRect(-vb / 2, 505, vb, 500);
    rij(0.55, 230, (q, i) => { P.b([[q, 520], [q, 446]], 10, '#9a6a42', { plat: 1 }); if (i % 2) { P.e(q, 416, 34, 40, paleis ? '#ff9fc4' : '#3fa858', { plat: 1 }); P.e(q - 16, 436, 22, 20, paleis ? '#ffb7d3' : '#55b86b', { plat: 1 }); } else for (let r = 0; r < 3; r++) P.v(`M ${q - 34 + r * 7} ${478 - r * 28} L ${q} ${424 - r * 28} L ${q + 34 - r * 7} ${478 - r * 28} Z`, r % 2 ? '#3a9a5c' : '#2f8a50', { plat: 1 }); });
    P.v(rh(-vb / 2 - 10, 534, vb + 20, 66), paleis ? '#f3dcb8' : '#e9cf9f', { plat: 1 });
    rij(1, 64, (q, i, n) => { P.e(q + i * 5, 552 + (n * n % 5) * 9, 5, 2.4, '#d3b483', plat); });
    rij(1, 150, (q, i, n) => { const y = 612 + (((n * 37) % 5) + 5) % 5 * 15; P.b([[q, y], [q, y - 13]], 2.5, '#3a9a5c', { plat: 1 }); for (let a = 0; a < 5; a++) P.e(q + cos(a * 1.257) * 5, y - 17 + sin(a * 1.257) * 5, 3.6, 3.6, KL[i % 6], plat); P.e(q, y - 17, 2.8, 2.8, '#fff3b0', plat); });
  }
  function teken(nu) {
    lus = requestAnimationFrame(teken); if (!el.isConnected) return cancelAnimationFrame(lus);
    const dt = min(0.05, (nu - vorig) / 1000); vorig = nu;
    let t = stand === 'begin' ? 0 : stand === 'loop' ? sinds() : einde; const eindT = stand === 'eind' ? sinds() - einde : 0;
    if (stand === 'loop') {
      const rest = einde < duur ? over : duur - t, sec = Math.ceil(rest); // na 'klaar' staat de klok stil
      if (sec !== laatst) { klokje.textContent = tijd(rest); if (einde === duur && laatst > 0) { if (sec === 60 && duur > 60) praat('Nog één minuut!'); else if (sec % 60 === 0 && sec > 0) praat(`Nog ${sec / 60} minuten.`); else if (sec === 10) praat('Nog tien seconden!'); } laatst = sec; }
      if (t >= einde) { t = einde; finish(); }
    }
    const s = H / 700, vb = W / s, k = doek.height / 700; c.setTransform(k, 0, 0, k, doek.width / 2, 0);
    if (stand === 'eind') c.translate(0, -max(0, GROND + 16 - voet.offsetTop / s) * zacht(eindT / 0.5)); // de knoppen vallen niet over de voeten
    const loopt = stand === 'loop' && t < einde && !rustig, n = passen(t), x = rustig ? 0 : wegBij(n) * Q, xEind = rustig ? 0 : wegBij(passen(einde)) * Q;
    decor(vb, x, t / duur);
    // bordjes: nog zoveel minuten
    if (!rustig) for (let m = 1; m * 60 < duur; m++) { const q = wegBij(passen(duur - m * 60)) * Q - x + HELD; if (abs(q) < vb && einde === duur) { P.b([[q, 536], [q, 446]], 8, K.hout, { plat: 1 }); P.v(rh(q - 48, 404, 96, 50, 10), '#ffffff', { plat: 1 }); c.fillStyle = K.ink; c.textAlign = 'center'; c.font = '800 21px "Baloo 2",sans-serif'; c.fillText(m === 1 ? 'nog 1' : `nog ${m}`, q, 426); c.font = '700 15px "Baloo 2",sans-serif'; c.fillText(m === 1 ? 'minuut' : 'minuten', q, 444); } }
    // de speelgoedkist aan het eind
    const qx = rustig ? 110 : xEind - x + HELD + 76, kist = stand === 'eind' || (stand === 'loop' && qx < vb / 2 + 90);
    if (kist) { P.grond(qx, GROND, 58, 8); P.v(`M ${qx - 52} 505 L ${qx - 62} 462 L ${qx + 42} 462 L ${qx + 52} 505 Z`, '#8f4fd0'); P.v(rh(qx - 52, 500, 104, 60, 8), '#a76be0'); P.v(rh(qx - 52, 500, 104, 13, 4), K.goud); P.ster(qx, 538, 13, K.goud, { plat: 1 }); }
    // speelgoed op de weg en in de kar
    const per = duur / (AANTAL + 1), hop = 0.75, aantal = min(AANTAL, floor(t / per)), schaal = 0.95;
    const karX = HELD + KAR, bodem = GROND - 43, plekVan = (i) => [karX + HOOP[i][0], bodem + HOOP[i][1]];
    const kar = () => {
      const vast = HELD + (-13 + 21 * sin(-0.78) + 21 * sin(-0.58)) * Q, p = rustig ? 0 : n, hoogte = houding(p, loopt).y - 75 * Q + (-38 + 21 * cos(-0.78) + 21 * cos(-0.58)) * Q;
      P.grond(karX, GROND + 1, 62, 7); if (stand !== 'eind') P.b([[karX + 52, GROND - 26], [vast, hoogte]], 5, '#7b5a3c', { plat: 1 });
      if (stand === 'eind') P.b([[karX + 52, GROND - 22], [karX + 92, GROND - 3]], 5, '#7b5a3c', { plat: 1 });
      for (let i = aantal; i--;) { // onderste laag vooraan, dus achterste eerst
        const [a, b] = plekVan(i), u = (t - (i + 1) * per) / hop, uit = stand === 'eind' ? (eindT - 0.35 - (aantal - 1 - i) * 1.9 / max(1, aantal)) / 0.55 : -1;
        if (uit >= 1) continue;
        if (uit > 0) { speelgoed(P, c, i, a + (qx - a) * uit, b + (505 - b) * uit - 4 * 130 * uit * (1 - uit), uit * 6, schaal); continue; }
        if (u < 1 && !rustig) continue; // nog in de lucht, die komt achter het poppetje langs
        speelgoed(P, c, i, a, b, (i * 37 % 10 - 5) * 0.09, schaal);
      }
      P.v(`M ${karX - 56} ${GROND - 44} L ${karX + 56} ${GROND - 44} L ${karX + 50} ${GROND - 13} L ${karX - 50} ${GROND - 13} Z`, K.rood); P.b([[karX - 56, GROND - 44], [karX + 56, GROND - 44]], 5, licht(K.rood, 0.4), { plat: 1 });
      const r = 14, draai = x / r; for (const e of [-34, 34]) { P.e(karX + e, GROND - r, r, r, K.ink, { plat: 1 }); P.e(karX + e, GROND - r, r - 5, r - 5, '#ffffff', { plat: 1 }); for (let a = 0; a < 4; a++) P.b([[karX + e, GROND - r], [karX + e + cos(draai + a * PI / 2) * (r - 4), GROND - r + sin(draai + a * PI / 2) * (r - 4)]], 2.4, K.ink, { plat: 1 }); P.e(karX + e, GROND - r, 3, 3, K.goud, plat); }
    };
    if (!rustig && stand !== 'begin') for (let i = 0; i < AANTAL; i++) {
      const t0 = (i + 1) * per, u = (t - t0) / hop, w = wegBij(passen(t0)) * Q - x + HELD + 20; if (t0 > einde || u >= 1 || w > vb / 2 + 30) continue;
      if (u <= 0) { P.grond(w, GROND + 4, 11, 3); speelgoed(P, c, i, w, GROND - 7, 0, schaal); } else { const [a, b] = plekVan(i), sx = HELD + 20; speelgoed(P, c, i, sx + (a - sx) * u, GROND - 7 + (b - GROND + 7) * u - 4 * 150 * u * (1 - u), -u * 6.3, schaal); }
    }
    if (aantal > geland && stand === 'loop') { geland = aantal; muziek.plop(geland); }
    kar();
    P.grond(HELD, GROND + 1, 34, 7); const h = houding(rustig ? 0 : n, loopt); let y = h.y; if (stand === 'eind' && !rustig) y -= abs(sin(eindT * 6)) * 22;
    figuur(c, HELD, y, S, { look, houding: stand === 'eind' ? { blij: 1, a: [2.4, 0.3, -2.4, -0.3], b: rustig ? [0.05, 0, -0.05, 0] : [0.14 + 0.2 * abs(sin(eindT * 6)), -0.35 * (1 - abs(sin(eindT * 6))), -0.14 - 0.2 * abs(sin(eindT * 6)), 0] } : h.houding });
    for (const q of snip) { q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; c.save(); c.translate(q.x, q.y); c.rotate(q.r + q.y / 40); c.fillStyle = q.k; c.fillRect(-5, -3, 10, 6); c.restore(); } snip = snip.filter((q) => q.y < 720);
    if (stand === 'loop') voortgang(vb, t / duur);
  }
  // Bovenaan: hoe ver het poppetje al is op weg naar de kist.
  function voortgang(vb, deel) {
    const lig = W > H, l = min(300, vb - 60), y = lig ? 150 : 196, x0 = -l / 2; P.v(rh(x0 - 6, y - 7, l + 12, 14, 7), '#ffffff', { plat: 1 }); if (deel > 0.01) P.v(rh(x0 - 3, y - 4, max(8, l * deel), 8, 4), K.goud, { plat: 1 });
    P.v(rh(x0 + l - 11, y - 15, 26, 22, 4), '#a76be0', { plat: 1 }); P.v(rh(x0 + l - 11, y - 15, 26, 6, 3), K.goud, { plat: 1 });
    const x = x0 + (l - 14) * deel; P.e(x, y, 15, 15, '#ffffff', { plat: 1 }); c.save(); c.beginPath(); c.arc(x, y, 13, 0, 7); c.clip(); P.e(x, y, 13, 13, paleis ? '#ffd0e4' : '#cdeec9', plat); figuur(c, x - 1, y + 50, 0.42, { look: { ...look, cape: 0, stok: 0 }, houding: { blij: 1 } }); c.restore();
  }
  function houding(n, loopt) {
    if (stand === 'begin' || stand === 'eind') return { y: GROND, houding: stand === 'begin' ? { blij: 1, a: [0.3, 0.3, -0.78, 0.2], b: [0.06, 0, -0.06, 0] } : {} };
    const p = pas(n - floor(n)); if (!loopt && rustig) return { y: GROND, houding: { blij: 1, a: p.a } };
    return { y: GROND - (p.diep - 75) * Q, houding: { blij: 1, a: p.a, b: p.b, zwaai: -0.1 + 0.02 * sin(n * 4 * PI) } };
  }

  function stop() {
    if (!el.isConnected) return; cancelAnimationFrame(lus); slaapMag(); zwijg(); muziek.stop(); stand = 'weg'; el.remove(); naAfloop();
    removeEventListener('resize', maat); removeEventListener('keydown', toets); removeEventListener('hashchange', stop); document.removeEventListener('visibilitychange', houWakker);
    if (terug && terug.isConnected) terug.focus({ preventScroll: true });
  }
  const toets = (e) => { if (e.key === 'Escape') stop(); };
  vind('[data-s]').onclick = stop; vind('[data-g]').onclick = () => { zetStil(!stil()); if (stil()) zwijg(); muziek.wissel(); toonGeluid(); };
  addEventListener('resize', maat); addEventListener('keydown', toets); addEventListener('hashchange', stop); document.addEventListener('visibilitychange', houWakker);
  maat(); toonGeluid(); zegOp('Opruimrace', `Vijf minuten opruimen op muziek. Lukt het voordat ${naam} bij de speelgoedkist is?`); knoppen(['Start!', () => start(DUUR), true]);
  voet.firstChild.focus({ preventScroll: true }); vorig = performance.now(); lus = requestAnimationFrame(teken);
}
