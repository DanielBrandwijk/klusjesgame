// Samenwerken op één telefoon: overgooien, of samen een turnshow. Links tikt het ene kind, rechts het andere.
// Er is één uitslag voor allebei, dus niemand verliest.
import { figuur, voeten, pen, laag, klem, mix, K, rh, donker } from './figuur.js';
import { HOUDING, mengH, zacht, heupHoogte } from './lijf.js';
import { tikWaarde, vangMedaille, samenCijfers, showMedaille, ruimteVan } from './spelregels.js';
import { SPELEN, sportief } from './samen.js';
const { min, max, abs, sin, cos, acos, atan2, hypot, floor, round, sqrt, PI } = Math;

const WOORD = ['Oeps!', 'Net op tijd!', 'Goed!', 'Perfect!'], TOON = [200, 392, 523, 784], SPELING = 0.27; // buiten de speling telt een tik niet, zie tikWaarde
// Vloeiende lijn langs punten: [moment, waarde, waarde, ...]
function lijnDoor(l, u) {
  let i = 0; while (i < l.length - 2 && u > l[i + 1][0]) i++;
  const a = l[i], b = l[i + 1], v = l[i - 1] || a, n = l[i + 2] || b, d = b[0] - a[0], k = klem((u - a[0]) / d, 0, 1), k2 = k * k, k3 = k2 * k;
  return a.slice(1).map((x, j) => { const y = b[j + 1], m0 = v === a ? 0 : (y - v[j + 1]) / (b[0] - v[0]) * d, m1 = n === b ? 0 : (n[j + 1] - x) / (n[0] - a[0]) * d; return (2 * k3 - 3 * k2 + 1) * x + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * y + (k3 - k2) * m1; });
}

/* ---- overgooien: rekenwerk, los van het scherm ---- */
export const ZWAAR = 560, GROND = 556, SCHAAL = 1.45, BAL = 17; // zwaartekracht, gras, grootte van de kinderen en van de bal
const Q = 0.68 * SCHAAL;
// Armen die echt bij een punt uitkomen (vanaf de heupen); de elleboog buigt naar beneden.
function reik(sx, x, y) { const dx = x - sx, dy = y + 38, d = min(41.9, hypot(dx, dy)), h = acos(d / 42); return [atan2(dx, dy) - h, 2 * h]; }
// Houding met de handen onder en achter de bal. bal = midden van de bal vanaf de heupen, open = hoe ver de handen uit elkaar staan.
export function vangHouding(bal, open, zak) {
  const [x, y] = bal, r = BAL / Q, b = [0.2 + zak, -2 * zak, -0.22 + zak, -2 * zak], diep = max(...voeten(b).map((p) => p[1]));
  return { a: [...reik(13, x + r * (0.25 + open * 0.3), y + r * (0.85 + open * 0.3)), ...reik(-13, x - r * (0.75 + open * 0.2), y + r * 0.45)], b, heup: GROND - diep * Q };
}
// Eén keer vangen en teruggooien: opvangen, laten zakken, en in een zwaai omhoog loslaten. [moment, bal x, bal y, door de knieën]
const ZWAAI = [[0, 40, -38, 0.12], [0.2, 33, -22, 0.24], [0.52, 27, 12, 0.5], [0.78, 41, -8, 0.32], [1, 43, -46, 0.08]];
const NA = [[0, 43, -46, 0.08], [0.12, 41, -72, 0.03], [0.5, 38, -36, 0.1]]; // na het loslaten zwaaien de armen door
export const zwaai = (u) => lijnDoor(ZWAAI, u);
const naZwaai = (t) => lijnDoor(NA, min(t, 0.5));

const REEKSEN = [['strek', 'hurk', 'strek', 'spreid', 'strek'], ['hurk', 'spreid', 'half', 'half', 'strek'], ['spreid', 'heel', 'hurk', 'heel', 'spreid']];
const VLUCHT = 1.5, VEER = 0.28, RONDE = VLUCHT + VEER, HOOG = 150, MAT = 510, KIND = 0.7; // trampoline: tijd in de lucht, tijd in het doek, hoogte

export function samenwerk({ voetbal, turner, turnpak, SPRONGEN, zaal, trampoline, gras, beker, snippers, zetKnoppen, tip, toon, juich, feest, rond, voor, foto, opnieuw, klaar, gewonnen }) {
  let wie = [], gekiekt = false;
  const naam = (i) => wie[i].naam, plat = { plat: 1, egaal: 1 };

  const basis = {
    samen: 1, over: 0, klok: 0, wacht: null, show: null, // samen = twee vingers tegelijk mag
    begin() {
      gekiekt = false; Object.assign(this, { t: 0, fase: 'klaar', roep: [null, null], druk: [0, 0], einde: null }); this.klaarzetten();
      tip('Allebei klaar?'); voor(this.kop, this.wat, `${naam(0)} tikt links en ${naam(1)} tikt rechts.`); zetKnoppen([['Wij zijn klaar!', () => this.los(), false, 'groot']]);
    },
    los() { if (this.fase !== 'klaar') return; zetKnoppen([]); toon(600); this.t = 0; this.start(); },
    speelt() { return this.fase !== 'klaar' && this.fase !== 'prijs' && this.fase !== 'jury'; },
    doe(i) { this.druk[i] = 0.25; this.tik(i); },
    down(x, y, W) { if (x !== undefined && this.speelt()) this.doe(x < W / 2 ? 0 : 1); },
    move() {}, up() {},
    toets(k) { if (this.fase === 'klaar') { if (k === 'Enter' || k === ' ') this.los(); return; } const i = { ArrowLeft: 0, a: 0, ArrowRight: 1, l: 1 }[k]; if (i !== undefined && this.speelt()) this.doe(i); },
    zegBij(i, w, tekst) { this.roep[i] = { t: 0, tekst: tekst || WOORD[w], w }; toon(TOON[w], 0.16); },
    upd(dt) { this.klok += dt; this.t += dt; for (const i of [0, 1]) { this.druk[i] = max(0, this.druk[i] - dt); if (this.roep[i] && (this.roep[i].t += dt) > 0.9) this.roep[i] = null; } if (this.speelt()) this.stap(dt); },
    eind(m, kop, onder) {
      this.fase = 'prijs'; this.t = 0; this.einde = { m, kop, onder }; this.roep = [null, null]; gewonnen(this.beker, m);
      juich(); feest(-90, 250, 60); feest(90, 250, 60); tip('Samen gedaan!'); voor(kop, onder); this.slotknoppen();
    },
    slotknoppen() {
      const spel = SPELEN.find((q) => q.id === this.id).naam.toLowerCase();
      zetKnoppen([...(gekiekt ? [] : [['Foto in het album', () => { gekiekt = true; this.slotknoppen(); foto(`${naam(0)} en ${naam(1)}: ${spel}`); }]]), ['Nog een keer', () => opnieuw(true)], ['Klaar', klaar, true]]);
    },
    tekst(c, t, x, y, px, kleur, breed) { c.font = `800 ${px}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = px / 4.5; c.strokeStyle = '#132a4f'; c.fillStyle = kleur; c.strokeText(t, x, y, breed); c.fillText(t, x, y, breed); },
    draw(c, W, H) {
      const s = H / 700, vb = this.vb = W / s, P = pen(c), lig = W > H, top = max(98, (lig ? 66 : 100) / s); c.save(); c.scale(s, s); c.translate(vb / 2, 0);
      this.scene(c, P, vb, top);
      for (const i of [0, 1]) if (this.roep[i]) { const r = this.roep[i]; c.globalAlpha = min(1, (0.9 - r.t) * 4); this.tekst(c, r.tekst, (i ? 1 : -1) * min(vb / 4, 130), this.roepY - r.t * 26, 29, r.w ? '#ffc93c' : '#ffffff', vb / 2 - 12); c.globalAlpha = 1; }
      if (this.speelt()) for (const i of [0, 1]) { // hier tikken: links en rechts
        const b = min(vb / 2 - 20, 230), x = (i ? 1 : -1) * (vb / 4) - b / 2, in_ = this.druk[i] > 0; P.v(rh(round(x), 624 + in_ * 4, round(b), 58, 29), in_ ? '#ffffff' : K.goud, { plat: 1 });
        c.fillStyle = K.ink; c.textAlign = 'center'; c.font = '800 26px "Baloo 2",sans-serif'; c.fillText(naam(i), x + b / 2, 662 + in_ * 4, b - 24);
      }
      if (this.fase === 'klaar') { c.fillStyle = '#1c123688'; c.fillRect(-vb / 2, 0, vb, 700); this.tekst(c, this.kop, 0, 205, 42, '#ffc93c', vb * 0.92); this.tekst(c, this.wat, 0, 243, 22, '#ffffff', vb * 0.92); for (const i of [0, 1]) { this.tekst(c, naam(i), (i ? 1 : -1) * vb / 4, 305, 32, '#ffc93c', vb / 2 - 16); this.tekst(c, i ? 'tikt rechts' : 'tikt links', (i ? 1 : -1) * vb / 4, 332, 21, '#ffffff', vb / 2 - 16); } }
      if (this.einde) { const y = this.eindY || (lig ? 150 : top + 46); this.tekst(c, this.einde.kop, 0, y, 42, '#ffc93c', vb * 0.92); this.tekst(c, this.einde.onder, 0, y + 38, 24, '#ffffff', vb * 0.92); }
      snippers(c, 1 / 60); c.restore();
    },
    // ring die dichtgaat, net als bij turnen: tikken als hij dicht is
    ring(c, x, y, r, rest, duur, plat_ = 1) {
      const dicht = abs(rest) < 0.12; c.lineWidth = 4; c.strokeStyle = '#ffffffcc'; c.beginPath(); c.ellipse(x, y, r, r * plat_, 0, 0, 7); c.stroke();
      const q = r + 80 * klem(rest / duur, 0, 1); c.lineWidth = dicht ? 10 : 7; c.strokeStyle = dicht ? '#2f9e44' : '#ff922b'; c.beginPath(); c.ellipse(x, y, q, q * plat_, 0, 0, 7); c.stroke();
    }
  };

  /* ---- overgooien ---- */
  const duoG = {
    ...basis, id: 'duoG', kop: 'Samen overgooien', wat: 'Tik als de ring dicht is, dan vang je.', roepY: 330, beker: 'samen-gooien',
    klaarzetten() { Object.assign(this, { n: 0, ballen: 3, h: 0, los_: [9, 9], start0: null, u0: 0.12 }); },
    tempo() { const k = min(1, this.n / 40), hoog = this.n > 7 && this.n % 8 === 0; return { vlucht: hoog ? 1.85 : mix(1.65, 1.02, k), houd: mix(0.95, 0.6, k), ruim: mix(1.4, 1, k) * ruimteVan(wie[1 - this.h]), hoog }; },
    plek(i) { return (i ? 1 : -1) * klem(this.vb * 0.31, 100, 185); },
    // van punt vanaf de heupen naar punt op het scherm
    punt(i, [x, y], heup) { return [this.plek(i) + (i ? -1 : 1) * x * Q, heup + y * Q]; },
    start() { this.fase = 'houd'; this.T = this.tempo(); tip(`${naam(0)} gooit`); },
    tik(i) {
      if (this.fase !== 'vlucht' || i === this.h || this.tikt !== null) return;
      const e = this.t - this.T.vlucht, w = tikWaarde(e, this.T.ruim);
      if (!w) { if (e < 0 && this.t > 0.25) { if (this.vroeg++) { this.tikt = -9; this.zegBij(i, 0, 'Te vroeg!'); } else this.zegBij(i, 1, 'Wacht nog even'); } return; } // één keer te vroeg mag
      this.tikt = e; this.zegBij(i, w); if (e >= 0) this.vang();
    },
    // de bal in de lucht: een gewone boog van hand naar hand
    boog(t) { const { van, naar } = this, T = this.T.vlucht, vy = (naar[1] - van[1]) / T - ZWAAR * T / 2; return [mix(van[0], naar[0], t / T), van[1] + vy * t + ZWAAR * t * t / 2]; },
    // niet meteen gevangen: hij wipt op de handen, daarna valt hij
    wip(t) { const r = this.h ? 1 : -1; return [this.naar[0] + r * 14 * t, this.naar[1] - 165 * t + ZWAAR * t * t / 2]; },
    gooi() {
      const i = this.h, j = 1 - i; this.van = this.punt(i, zwaai(1), vangHouding(zwaai(1), 0, zwaai(1)[2]).heup); this.naar = this.punt(j, zwaai(0), vangHouding(zwaai(0), 0, zwaai(0)[2]).heup);
      Object.assign(this, { fase: 'vlucht', t: 0, tikt: null, vroeg: 0 }); this.los_[i] = 0; this.T = this.tempo(); toon(330, 0.08); tip(this.T.hoog ? `Hoge bal voor ${naam(j)}!` : `${naam(j)} vangt`);
    },
    vang(gestuit) {
      const j = 1 - this.h, plekBal = this.bal; Object.assign(this, { h: j, fase: 'houd', t: 0, start0: plekBal, u0: gestuit ? 0.4 : 0 }); if (gestuit) return;
      this.n++; if (this.n % 10 === 0) { juich(); feest(0, 260, 30); } if (this.n >= 60) this.slot();
    },
    mis() { // de bal valt en stuit; bij de stuit pakt het kind hem weer
      const j = 1 - this.h, [x, y] = this.bal, r = this.h ? 1 : -1, t0 = max(0, this.t - this.T.vlucht), vy = -165 + ZWAAR * t0, bodem = GROND - BAL; if (this.tikt !== -9) this.zegBij(j, 0);
      const val = (-vy + sqrt(max(0, vy * vy + 2 * ZWAAR * (bodem - y)))) / ZWAAR, op = 0.76 * (vy + ZWAAR * val), top = val + op / ZWAAR, doel = this.punt(j, [30, 0], 0)[0];
      Object.assign(this, { fase: 'mis', t: 0, mis_: { x, y, vy, val, op, top, vx: (doel - x) / top }, ballen: this.ballen - 1, stuit: 0 }); tip(this.ballen ? `Oeps! Nog ${this.ballen} ${this.ballen === 1 ? 'bal' : 'ballen'}` : 'De ballen zijn op');
    },
    slot() { const n = this.n; this.eind(vangMedaille(n), `Samen ${n} keer gevangen!`, n >= 60 ? 'Alles gevangen. Wat een team!' : n >= 40 ? 'Goud voor jullie samen!' : n >= 20 ? 'Zilver! Lukt 40 ook?' : 'Lukt het om 20 te halen?'); },
    stap(dt) {
      this.los_ = this.los_.map((q) => q + dt); this.waar();
      if (this.fase === 'houd' && this.t >= this.T.houd * (1 - this.u0)) this.gooi();
      else if (this.fase === 'vlucht') { if (this.tikt !== null && this.tikt > -9 && this.t >= this.T.vlucht) this.vang(); else if (this.t > this.T.vlucht + SPELING * this.T.ruim) this.mis(); }
      else if (this.fase === 'mis') { const m = this.mis_; if (this.t > m.val && !this.stuit) { this.stuit = 1; toon(130, 0.12, 0, 'sine'); } if (this.t >= m.top) { if (this.ballen) this.vang(true); else this.slot(); } }
      this.waar();
    },
    // waar de bal nu is
    waar() {
      const t = this.t, i = this.h;
      if (this.fase === 'vlucht') this.bal = t < this.T.vlucht ? this.boog(t) : this.wip(t - this.T.vlucht);
      else if (this.fase === 'mis') { const m = this.mis_, k = t - m.val; this.bal = [m.x + m.vx * t, k < 0 ? m.y + m.vy * t + ZWAAR * t * t / 2 : GROND - BAL - m.op * k + ZWAAR * k * k / 2]; }
      else {
        const z = zwaai(this.fase === 'houd' ? min(1, this.u0 + t / this.T.houd) : this.u0), p = this.punt(i, z, vangHouding(z, 0, z[2]).heup), k = this.start0 ? zacht(t / 0.16) : 1; this.bal = k < 1 ? [mix(this.start0[0], p[0], k), mix(this.start0[1], p[1], k)] : p;
      }
    },
    // houding van kind i: de handen volgen de bal
    lijf(i) {
      const heeft = i === this.h && this.fase !== 'mis', r = i ? -1 : 1, t = this.t;
      if (heeft && this.fase !== 'vlucht') {
        const z = zwaai(this.fase === 'houd' ? min(1, this.u0 + t / this.T.houd) : this.u0), zak = this.start0 ? mix(this.zak0 ?? z[2], z[2], zacht(t / 0.2)) : z[2], h = vangHouding(z, 0, zak);
        const p = [(this.bal[0] - this.plek(i)) * r / Q, (this.bal[1] - h.heup) / Q]; return { ...vangHouding(p, 0, zak), zak };
      }
      if (i === this.h) { const z = naZwaai(this.los_[i]); return vangHouding(z, zacht(this.los_[i] / 0.3), z[2]); }
      // klaarstaan; vlak voor de vangst gaan de handen naar de bal toe
      const rust = naZwaai(this.los_[i]); let doel = rust, open = 1, zak = rust[2] + 0.03 * (1 + sin(this.klok * 4));
      if (this.fase === 'vlucht') { const rest = this.T.vlucht - t, k = zacht(1 - rest / 0.35), c = zwaai(0); if (rest > 0) { doel = [mix(rust[0], c[0], k), mix(rust[1], c[1], k)]; open = 1 - 0.7 * k; } else { const h = vangHouding(c, 0, zak).heup; doel = [(this.bal[0] - this.plek(i)) * r / Q, (this.bal[1] - h) / Q]; open = 0.3; } }
      if (this.fase === 'mis') { const m = this.mis_, k = zacht((t - 0.12) / 0.3), z = zwaai(0.4), n = zacht((t - m.val) / (m.top - m.val)); zak = mix(zak, z[2], n); doel = [mix(42, mix(38, z[0], n), k), mix(-40, mix(-30, z[1], n), k)]; open = 1 - 0.6 * n; }
      this.zak0 = zak; return vangHouding(doel, open, zak);
    },
    scene(c, P, vb, top) {
      const l = -vb / 2;
      laag(c, 'gooiveld', vb.toFixed(0), l, 0, vb, 700, (P) => {
        const g = P.c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, '#5cbcf2'); g.addColorStop(1, '#dff5ff'); P.c.fillStyle = g; P.c.fillRect(l, 0, vb, 460); P.e(-l - 60, 70, 30, 30, '#fff0a8', plat);
        for (let i = 0; i < vb / 170 + 1; i++) { const x = l + 40 + i * 170, y = 250 + i % 2 * 46; P.e(x, y, 40, 13, '#ffffff', plat); P.e(x + 13, y - 10, 22, 15, '#ffffff', plat); }
        for (let i = 0; i < vb / 120 + 1; i++) P.e(l + i * 120, 440, 90, 56 + i % 3 * 12, i % 2 ? '#7ccf83' : '#93d999', plat);
        for (let i = 0; i < vb / 130 + 1; i++) { const x = l + 24 + i * 130; P.b([[x, 446], [x, 396]], 9, K.hout, { plat: 1 }); P.e(x, 372, 32, 36, i % 2 ? '#2f9b57' : '#3fae66', { plat: 1 }); }
        const [a, b] = gras(); P.v(rh(l, 440, vb, 262), a); for (const [y, h] of [[452, 16], [492, 26], [552, 40], [634, 60]]) P.v(rh(l, y, vb, h), b, { plat: 1 });
        for (let i = 0; i < vb / 24; i++) { const x = l + (i * 211) % vb, y = 470 + (i * 97) % 215; if (y > 535 && y < 575) continue; P.b([[x, y], [x + 2, y - 8]], 2, donker(a, 0.18), { plat: 1 }); if (i % 4 === 0) { for (let q = 0; q < 5; q++) P.e(x + 14 + cos(q * 1.257) * 3.6, y + sin(q * 1.257) * 3.6, 2.7, 2.7, '#ffffff', plat); P.e(x + 14, y, 2.4, 2.4, K.goud, plat); } }
      });
      if (this.fase === 'prijs') {
        for (const i of [0, 1]) { const x = (i ? 1 : -1) * 92, y = 552 - abs(sin(this.t * 5 + i * 0.4)) * 20; P.grond(x, 555, 38, 8); figuur(c, x, y, 1.4, { look: sportief(wie[i]), kijk: i ? -1 : 1, houding: { blij: 1, a: [2.3, 0.3, -2.3, -0.3] } }); }
        beker(P, 0, 560, 1.15, this.einde.m); return;
      }
      if (this.fase === 'klaar') this.waar();
      const vangt = this.fase === 'vlucht' ? 1 - this.h : -1;
      for (const i of [0, 1]) {
        const h = this.lijf(i), x = this.plek(i), oeps = this.fase === 'mis' && i !== this.h && this.t < this.mis_.val; P.grond(x, GROND + 3, 36, 8);
        figuur(c, x, h.heup + 75 * Q, SCHAAL, { look: sportief(wie[i]), kijk: i ? -1 : 1, houding: { a: h.a, b: h.b, blij: !oeps, oeps } });
      }
      if (this.fase !== 'klaar') { // het scorebord hangt achter de bal
        P.v(rh(-88, top, 176, 82, 16), K.ink, { plat: 1 }); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 17px "Baloo 2",sans-serif'; c.fillText('Samen gevangen', 0, top + 22); c.fillStyle = '#ffc93c'; c.font = '800 42px "Baloo 2",sans-serif'; c.fillText(this.n, 0, top + 62);
        for (let i = 0; i < 3; i++) { c.globalAlpha = i < this.ballen ? 1 : 0.25; voetbal.bal(c, (i - 1) * 24, top + 100, 9, 0); c.globalAlpha = 1; }
      }
      const [bx, by] = this.bal; P.grond(bx, GROND + 4, max(6, 17 - (GROND - by) * 0.03), 4);
      if (vangt >= 0 && this.tikt === null && this.t < this.T.vlucht + 0.1) this.ring(c, ...this.naar, BAL + 9, this.T.vlucht - this.t, this.T.vlucht);
      voetbal.bal(c, bx, by, BAL, this.fase === 'vlucht' ? (this.h ? -1 : 1) * this.t * 5 : 0);
    }
  };

  /* ---- samen een turnshow: twee trampolines, tegelijk springen ---- */
  const duoS = {
    ...basis, id: 'duoS', kop: 'Samen turnshow', wat: 'Tik allebei tegelijk als de ring dicht is.', roepY: 566, eindY: 232, beker: 'samen-spring',
    klaarzetten() { this.nr = 0; this.cijfers = []; this.zet(); this.fase = 'klaar'; },
    zet() { Object.assign(this, { t: -VEER / 2, fase: 'spring', gemeld: 1, tikt: [{}, {}], rij: [], traag: [0, 0], samenW: null }); },
    start() { this.zet(); this.meld(1); },
    ruim(i) { return [1.5, 1.35, 1.2][this.nr] * ruimteVan(wie[i]); }, // per kind
    meld(k) { const q = REEKSEN[this.nr][k - 1]; if (q) tip(`${k} van 5: ${SPRONGEN.find((x) => x.id === q).naam.toLowerCase()}`); },
    // sprong k (1 tot en met 5) begint als het doek het diepst is, op tijd k × RONDE
    tik(i) {
      const k = round(this.t / RONDE), e = this.t - k * RONDE, ruim = this.ruim(i); if (this.fase !== 'spring' || k < 1 || k > 5 || this.tikt[i][k] !== undefined) return;
      const w = tikWaarde(e, ruim); if (!w) { if (e < 0) this.zegBij(i, 1, 'Wacht nog even'); return; }
      this.tikt[i][k] = e; this.zegBij(i, w);
    },
    stap(dt) {
      if (this.fase !== 'spring') return;
      const k = this.rij.length + 1, r = [0, 1].map((i) => this.ruim(i));
      if (k <= 5 && this.t > k * RONDE + SPELING * max(...r)) { // beide tikken zijn binnen
        const [a, b] = this.tikt.map((x) => x[k]), ja = a !== undefined && b !== undefined, gelijk = ja ? tikWaarde(a - b, 1.1) : 0;
        this.rij.push({ a: a === undefined ? 0 : tikWaarde(a, r[0]), b: b === undefined ? 0 : tikWaarde(b, r[1]), gelijk }); for (const i of [0, 1]) if (this.tikt[i][k] === undefined) this.zegBij(i, 0);
        this.samenW = { t: this.t, w: gelijk }; if (gelijk > 1) toon(1047, 0.2, 0.08); if (k < 5) this.gemeld = 0;
      }
      if (!this.gemeld && this.t > this.rij.length * RONDE + VLUCHT * 0.6) { this.gemeld = 1; this.meld(this.rij.length + 1); }
      for (const i of [0, 1]) { // wie later tikt, veert ook iets later weg; bij de volgende landing wordt dat ingehaald
        const [n, q] = this.waarIn(i);
        if (q < VEER / 2) this.traag[i] = max(0, this.traag[i] - 1.5 * dt); else if (q < VEER && n > 0 && n < 6 && this.tikt[i][n] === undefined && this.t < n * RONDE + 0.16) this.traag[i] += dt;
      }
      if (this.t > 6 * RONDE + 1.7) this.jury();
    },
    jury() {
      const c = samenCijfers(this.rij); this.cijfers.push(...c); this.nu = c; this.fase = 'jury'; this.t = 0; c.forEach((q, i) => toon(q > 8 ? 784 : q > 6 ? 587 : 440, 0.2, 0.3 + i * 0.35));
      const samen = this.rij.filter((x) => x.gelijk > 1).length, nog = this.nr < 2; tip(samen ? `${samen} van 5 sprongen tegelijk!` : 'Tel samen af, dan spring je tegelijk'); voor(`De jury geeft ${c.join(', ')}`);
      zetKnoppen([[nog ? 'Volgende oefening' : 'Naar de beker', () => { if (nog) { this.nr++; zetKnoppen([]); this.start(); } else { const g = this.cijfers.reduce((a, b) => a + b, 0) / this.cijfers.length, m = showMedaille(g); this.eind(m, `Samen een ${g.toFixed(1).replace('.', ',')}!`, m === 3 ? 'Goud voor jullie samen!' : m === 2 ? 'Zilver! Tel hardop samen af.' : 'Knap gedaan, samen de hele show!'); } }, false, 'groot']]);
    },
    // sprong en tijd sinds het doek geraakt werd, voor kind i
    waarIn(i) { const t = this.t - this.traag[i], n = floor((t + VEER / 2) / RONDE); return [n, t - n * RONDE + VEER / 2]; },
    truc(i, k) { return this.tikt[i][k] === undefined ? 'strek' : REEKSEN[this.nr][k - 1]; },
    // houding en hoogte van kind i
    lijf(i) {
      const r = i ? -1 : 1, t = this.t - this.traag[i], eind = 6 * RONDE - VEER / 2, veer = (q) => -34 * sin(PI * q), tot = (id) => (SPRONGEN.find((x) => x.id === id).tot || 0); let gier = 0.6;
      if (this.fase !== 'spring') { const h = this.fase === 'klaar' ? HOUDING.rust : HOUDING.strek; return { y: 0, h, hh: heupHoogte(h), gier: gier * r, plat: true }; }
      const [n, q] = this.waarIn(i); for (let k = 1; k < min(n, 6); k++) gier += tot(this.truc(i, k));
      if (t >= eind) { // landen: veren, en dan stil staan met de armen omhoog
        const e = t - eind, h = e < 0.35 ? mengH(HOUDING.land, HOUDING.buig, sin(PI * e / 0.35)) : mengH(HOUDING.land, HOUDING.strek, zacht((e - 0.35) / 0.25)), over = round((gier - 0.6) / PI) % 2; if (over) gier += PI * zacht((e - 0.6) / 0.6);
        return { y: e < 0.35 ? veer(e / 0.35) : 12 * abs(sin((e - 0.35) * 9)) * Math.exp(-(e - 0.35) * 4), h, hh: heupHoogte(h), gier: gier * r, plat: true };
      }
      if (q < VEER) { const h = mengH(HOUDING.rust, HOUDING.buig, sin(PI * q / VEER)); return { y: veer(q / VEER), h, hh: heupHoogte(h), gier: gier * r, plat: true }; }
      const p = (q - VEER) / VLUCHT, id = n > 0 ? this.truc(i, n) : 'strek', k = zacht((p - 0.15) / 0.12) * (1 - zacht((p - 0.68) / 0.14)); let h = mengH(mengH(HOUDING.rust, HOUDING.strek, zacht(p / 0.12)), HOUDING[n === 5 ? 'land' : 'rust'], zacht((p - 0.85) / 0.15));
      if (id !== 'strek') { h = mengH(h, HOUDING[tot(id) ? 'draai' : id], k); gier += tot(id) * zacht((p - 0.15) / 0.65); }
      return { y: HOOG * 4 * p * (1 - p), h, hh: n === 5 ? mix(75, heupHoogte(h), zacht((p - 0.85) / 0.15)) : 75, gier: gier * r, plat: p < 0.04 || p > 0.96 };
    },
    scene(c, P, vb, top) {
      const tb = min(170, vb * 0.385), x0 = tb / 2 + min(34, vb * 0.055); zaal(c, vb, 2 * x0 + tb, { id: 'samen', q: { bord: 'TURNSHOW' } });
      if (this.fase === 'prijs') {
        P.v(rh(-150, 498, 300, 58, 6), K.goud); c.fillStyle = K.ink; c.font = '800 30px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText('★  1  ★', 0, 538);
        for (const i of [0, 1]) { const x = i ? 84 : -84, h = HOUDING.strek, v = abs(sin(this.t * 4)) * (this.t < 3 ? 12 : 0); P.grond(x, 498, 32, 5); turner(c, x, 498 - v - heupHoogte(h) * 0.8, 0.8, { h, gier: 0, plat: !v, staart: 0, ...turnpak(wie[i]) }); }
        beker(P, 0, 500, 1.05, this.einde.m); return;
      }
      const k = round(this.t / RONDE), rest = k * RONDE - this.t;
      for (const i of [0, 1]) {
        const x = i ? x0 : -x0, h = this.lijf(i), diep = max(0, -h.y); c.save(); c.translate(x, 0); trampoline(c, P, tb, diep); if (h.y > 0) P.grond(0, MAT - 2, max(8, 40 - h.y * 0.12), 5);
        if (this.fase === 'spring' && k >= 1 && k <= 5 && rest > -0.1 && rest < 1.1 && this.tikt[i][k] === undefined) this.ring(c, 0, MAT, 28, rest, 1.1, 0.4);
        const vy = h.y - (this['oud' + i] ?? h.y); this['oud' + i] = h.y; this['st' + i] = mix(this['st' + i] || 0, klem(-vy * 0.11, -0.8, 0.8), 0.2);
        turner(c, 0, MAT - h.y - 1 - h.hh * KIND, KIND, { h: h.h, gier: h.gier, plat: h.plat, staart: this['st' + i], ...turnpak(wie[i]) }); c.restore();
      }
      if (this.fase === 'klaar') return;
      if (this.samenW && this.t - this.samenW.t < 0.9 && this.samenW.w > 1 && this.fase === 'spring') { c.globalAlpha = min(1, (0.9 - this.t + this.samenW.t) * 4); this.tekst(c, this.samenW.w === 3 ? 'Precies tegelijk!' : 'Bijna tegelijk!', 0, 212, 34, '#8ff0a4', vb * 0.92); c.globalAlpha = 1; }
      // vijf bolletjes: goud = tegelijk, wit = allebei goed, donker = een tik gemist
      P.v(rh(-108, 612 - 28, 216, 30, 15), K.ink, { plat: 1 }); for (let i = 0; i < 5; i++) { const q = this.rij[i]; rond(c, (i - 2) * 38, 599, 9, !q ? '#ffffff40' : q.gelijk > 1 ? '#ffc93c' : q.a && q.b ? '#ffffff' : '#b0416b'); }
      if (this.fase === 'jury') this.nu.forEach((q, i) => { const k = zacht((this.t - 0.3 - i * 0.35) / 0.25); if (!k) return; const x = (i - 1) * 96, y = 268 + (1 - k) * 40; c.globalAlpha = k; P.b([[x, y + 30], [x, y + 62]], 8, K.hout); P.v(rh(x - 38, y - 34, 76, 66, 12), K.wit); c.fillStyle = q > 8 ? '#1f7f42' : K.ink; c.font = '800 46px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText(q, x, y + 15); c.globalAlpha = 1; });
    }
  };
  return { duoG, duoS, spelers(l) { wie = l; } };
}
