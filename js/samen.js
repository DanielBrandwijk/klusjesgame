// Samen spelen op één telefoon: om de beurt strafschoppen schieten, of een turnwedstrijd. Samenwerken staat in samenwerk.js.
// Beide spelen lenen het veld en de zaal van het gewone spel; hier staat alleen wat anders is.
import { figuur, uiterlijk, pen, wisHouding, STIJL, K, rh } from './figuur.js';
import { HOUDING, heupHoogte } from './lijf.js';
import { strafStand, sprongCijfers } from './spelregels.js';
const { min, max, abs, sin, floor } = Math;

export const SPELEN = [
  { id: 'duoG', wereld: 'voetbal', samen: 1, naam: 'Samen overgooien', wat: 'Hoe vaak vangen jullie de bal samen?' },
  { id: 'duoS', wereld: 'paleis', samen: 1, naam: 'Samen turnshow', wat: 'Spring tegelijk op twee trampolines.' },
  { id: 'duoV', wereld: 'voetbal', naam: 'Strafschoppen', wat: 'Ieder schiet 5 keer. De ander staat in het doel.' },
  { id: 'duoT', wereld: 'paleis', naam: 'Turnwedstrijd', wat: 'Ieder doet 3 sprongen. De jury geeft cijfers.' }
];
const RONDES = ['strek', 'hurk', 'half'];

// Sportkleren: het prinsesje krijgt een shirt in de kleur van de jurk en een paardenstaart.
export function sportief(k) {
  const l = { ...uiterlijk(k.wereld, k.inrichting), cape: 0, stok: 0 };
  if (k.wereld !== 'paleis') return k.stand.level >= 15 ? { ...l, strepen: 1 } : l;
  return { ...l, jurk: 0, motief: 0, shirt: l.jurk, kous: l.jurk, broek: '#ffffff', schoen: K.ink, nr: '7', kapsel: l.kapsel === 'knot' ? 'knot' : 'staart' };
}

export function samenspel({ voetbal, turn, turner, PAK, SPRONGEN, straf, beker, zetKnoppen, tip, toon, juich, feest, rond, voor, foto, opnieuw, klaar }) {
  let wie = [], reeks = [[], []], beurt = 0, uitkomst = null, gekiekt = false;
  const nu = () => beurt % 2, ronde = () => floor(beurt / 2), naam = (i) => wie[i].naam, som = (l) => l.reduce((a, b) => a + b, 0);
  const turnpak = (k) => {
    const l = uiterlijk(k.wereld, k.inrichting), pak = ((k.inrichting || {}).aan || {}).pak || '';
    return k.wereld === 'paleis' ? { haar: l.haar, pak: STIJL[pak] || PAK[pak] } : { haar: l.haar, pak: l.shirt, kort: 1 };
  };

  /* ---- wat de twee spelen allebei doen ---- */
  const basis = {
    begin() { reeks = [[], []]; beurt = 0; uitkomst = null; gekiekt = false; this.klok = this.klok || 0; this.oord = ''; this.nieuw(); },
    // Eerst de telefoon doorgeven; het spel staat stil tot het kind zelf klaar is.
    wissel(kop, onder) {
      this.wacht = { kop, onder }; tip('Geef de telefoon door'); voor(kop, onder);
      zetKnoppen([['Ik ben klaar!', () => this.los(), false, 'groot']]);
    },
    tekst(c, t, y, px, kleur = '#ffc93c') {
      c.font = `800 ${px}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = px / 4.5; c.strokeStyle = '#132a4f'; c.fillStyle = kleur;
      const breed = this.vb * 0.92; c.strokeText(t, 0, y, breed); c.fillText(t, 0, y, breed);
    },
    // Scorebord, en het scherm bij het doorgeven van de telefoon.
    erop(c, W, H) {
      const s = H / 700, vb = this.vb = W / s, P = pen(c); c.save(); c.scale(s, s); c.translate(vb / 2, 0);
      // altijd onder de knoppen en de tekst; liggend links in de hoek, anders staat het voor het doel
      const lig = W > H, top = max(98, (lig ? 66 : 100) / s);
      c.save(); if (lig) c.translate(160 - vb / 2, 0); P.v(rh(-152, top, 304, 66, 14), K.ink, { plat: 1 });
      for (const i of [0, 1]) {
        const y = top + 24 + i * 28; if (!uitkomst && i === nu()) P.v(rh(-147, y - 18, 294, 27, 9), '#5b4574', { plat: 1, egaal: 1 });
        c.font = '700 18px "Baloo 2",sans-serif'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(naam(i), -138, y + 1, 112); this.puntenrij(c, i, y - 5);
      }
      c.restore();
      if (this.wacht) { c.fillStyle = '#1c1236a8'; c.fillRect(-vb / 2, top + 72, vb, 628 - top); this.tekst(c, this.wacht.kop, 330, 40); this.tekst(c, this.wacht.onder, 378, 24, '#ffffff'); }
      if (uitkomst) { this.tekst(c, uitkomst.kop, (lig ? 98 : top) + 118, 42); this.tekst(c, uitkomst.onder, (lig ? 98 : top) + 156, 25, '#ffffff'); }
      c.restore();
    },
    eind(w) {
      const [a, b] = reeks.map(som); this.fase = 'prijs'; this.t = 0; this.wacht = null; this.oordT = 0; this.oord = '';
      uitkomst = { w, kop: w === 2 ? 'Gelijkspel!' : `${naam(w)} wint!`, onder: w === 2 ? `Allebei ${a}. ${a ? 'Wat knap!' : 'Nog een keer?'}` : `${max(a, b)} tegen ${min(a, b)}. Goed gespeeld, allebei!` };
      juich(); feest(-90, 250, 60); feest(90, 250, 60); tip('Wat een wedstrijd!'); voor(uitkomst.kop, uitkomst.onder); this.slotknoppen();
    },
    slotknoppen() {
      const spel = SPELEN.find((q) => q.id === this.id).naam.toLowerCase();
      zetKnoppen([...(gekiekt ? [] : [['Foto in het album', () => { gekiekt = true; this.slotknoppen(); foto(`${naam(0)} en ${naam(1)}: ${spel}`); }]]), ['Nog een keer', opnieuw], ['Klaar', klaar, true]]);
    },
    toets(k) { if (this.wacht) { if (k === 'Enter' || k === ' ') this.los(); } else if (this.fase !== 'prijs') Object.getPrototypeOf(this).toets.call(this, k); },
    down(...a) { if (!this.wacht && this.fase !== 'prijs') Object.getPrototypeOf(this).down.call(this, ...a); },
    draw(c, W, H) { Object.getPrototypeOf(this).draw.call(this, c, W, H); this.erop(c, W, H); }
  };

  /* ---- strafschoppen ---- */
  const duoV = Object.assign(Object.create(voetbal), basis, {
    id: 'duoV', T: null, kt: null, ban: 0,
    tot: () => 0, meld() {}, scorebord() {},
    nieuw() {
      const i = nu(); this.les = straf; this.wie = sportief(wie[i]); this.houd = { ...sportief(wie[1 - i]), hand: '#ffffff' }; this.dans = wie[i].wereld === 'paleis' ? '' : undefined;
      wisHouding('keeper'); voetbal.nogeens.call(this); this.n = ronde(); this.geteld = 0;
      this.wissel(`Nu schiet ${naam(i)}`, ronde() < 5 ? `Bal ${ronde() + 1} van 5` : 'Gelijk! Nog een bal erbij');
    },
    los() { this.wacht = null; this.t = 0; toon(600); zetKnoppen([]); tip(`Kijk waar ${naam(1 - nu())} leunt!`); },
    upd(dt, W, H) {
      if (this.wacht || this.fase === 'prijs') { this.klok += dt; this.t += dt; return; }
      voetbal.upd.call(this, dt, W, H);
      if (this.fase !== 'na') return;
      if (!this.geteld) {
        this.geteld = 1; const af = this.schot.af; reeks[nu()].push(af === 'in' ? 1 : 0);
        tip(af === 'in' ? `Doelpunt voor ${naam(nu())}!` : af === 'red' ? `${naam(1 - nu())} pakt de bal!` : 'Net naast!');
      }
      if (this.t > 1.5) { const w = strafStand(...reeks); beurt++; if (w === null) this.nieuw(); else { this.les = { soort: 'schot' }; this.schot = null; this.eind(w); } }
    },
    // geel = raak, kruisje = mis, vaag = nog te schieten
    puntenrij(c, i, y) {
      const l = reeks[i], n = max(5, l.length); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = '#ffffff';
      for (let j = 0; j < n; j++) {
        const x = 138 - (n - 1 - j) * 20; rond(c, x, y, 8, l[j] === undefined ? '#ffffff33' : l[j] ? '#ffc93c' : '#b0416b');
        if (l[j] === 0) { c.beginPath(); for (const e of [-1, 1]) { c.moveTo(x - 3.5, y - 3.5 * e); c.lineTo(x + 3.5, y + 3.5 * e); } c.stroke(); }
      }
    },
    tekenPrijs(c, P) {
      for (const i of [0, 1]) {
        const x = i ? 78 : -78, wint = uitkomst.w === 2 || uitkomst.w === i, y = 548 - abs(sin(this.t * 5 + i)) * (wint ? 22 : 7);
        P.grond(x, 551, 38, 8); figuur(c, x, y, 1.3, { id: 'duo' + i, look: sportief(wie[i]), kijk: i ? -1 : 1, houding: { blij: 1, a: wint ? [2.3, 0.3, -2.3, -0.3] : [1.9, 0.5, -0.6, -0.4] } });
        beker(P, x + (i ? -48 : 48), 556, wint ? 0.8 : 0.6, wint ? 3 : 2);
      }
    }
  });

  /* ---- turnwedstrijd ---- */
  const duoT = Object.assign(Object.create(turn), basis, {
    id: 'duoT',
    nieuw() {
      const i = nu(); this.show = { id: 'samen', q: { bord: 'WEDSTRIJD' }, rij: [], nu: null }; this.truc = SPRONGEN.find((q) => q.id === RONDES[ronde()]); this.wie = turnpak(wie[i]);
      turn.nogeens.call(this); this.wissel(`Nu springt ${naam(i)}`, `Sprong ${ronde() + 1} van 3: ${this.truc.naam.toLowerCase()}`);
    },
    los() { this.wacht = null; toon(600); turn.nogeens.call(this); },
    jury() {
      const c = sprongCijfers(this.sc3); this.show.nu = c; this.show.t = this.klok; reeks[nu()].push(som(c)); this.oordT = 0;
      c.forEach((q, i) => toon(q > 8 ? 784 : q > 6 ? 587 : 440, 0.2, 0.3 + i * 0.35)); tip(`${naam(nu())} krijgt ${som(c)} punten`);
      zetKnoppen([['Verder', () => { beurt++; this.show.nu = null; if (beurt < 2 * RONDES.length) return this.nieuw(); const [a, b] = reeks.map(som); this.eind(a === b ? 2 : a > b ? 0 : 1); }, false, 'groot']]);
    },
    upd(dt) { if (this.wacht) { this.klok += dt; return; } turn.upd.call(this, dt); },
    puntenrij(c, i, y) {
      const l = reeks[i]; c.textAlign = 'center'; c.font = '700 17px "Baloo 2",sans-serif';
      for (let j = 0; j < 3; j++) { c.fillStyle = l[j] === undefined ? '#ffffff88' : '#fff'; c.fillText(l[j] ?? '–', j * 34, y + 6); }
      c.fillStyle = '#ffc93c'; c.font = '800 21px "Baloo 2",sans-serif'; c.textAlign = 'right'; c.fillText(som(l), 140, y + 7);
    },
    tekenPrijs(c, P) {
      for (const i of [0, 1]) {
        const x = i ? 74 : -74, wint = uitkomst.w === 2 || uitkomst.w === i, h = wint ? HOUDING.strek : HOUDING.rust, hoog = wint ? 64 : 30, y = 556 - hoog, v = wint ? abs(sin(this.t * 4)) * (this.t < 3 ? 12 : 0) : 0;
        P.v(rh(x - 62, y, 124, hoog, 6), wint ? K.goud : '#b8c2d0'); c.fillStyle = K.ink; c.font = '800 26px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText(wint ? '1' : '2', x, y + hoog / 2 + 9);
        P.grond(x, y, 32, 5); turner(c, x, y - v - heupHoogte(h) * 0.8, 0.8, { h, gier: 0, plat: !v, staart: 0, ...turnpak(wie[i]) }); beker(P, x + (i ? -40 : 40), y, wint ? 0.66 : 0.5, wint ? 3 : 2);
      }
    }
  });

  return {
    duoV, duoT, turnpak,
    spelers(l) { wie = l; },
    beurt: () => wie[nu()], // wie er nu schiet of springt; elk kind houdt de eigen moeilijkheid
    // plaatje op de kaart in het menu
    kaart(c, w, h, l) {
      const P = pen(c), g = c.createLinearGradient(0, 0, 0, h * 0.62); g.addColorStop(0, '#5cbcf2'); g.addColorStop(1, '#d8f3ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = K.gras; c.fillRect(0, h * 0.62, w, h);
      for (let i = 0; i < 9; i++) P.v(`M ${w * i / 8 - 11} 12 L ${w * i / 8 + 11} 12 L ${w * i / 8} 32 Z`, [K.goud, K.rood, K.blauw, K.wit][i % 4], { plat: 1 });
      l.forEach((k, i) => { const x = w / 2 + (i ? 72 : -72); P.grond(x, h - 14, 34, 7); figuur(c, x, h - 14, h / 172, { look: sportief(k), kijk: i ? -1 : 1, houding: { blij: 1, a: i ? [1.9, 0.4, -0.5, -0.4] : [2.3, 0.3, -2.3, -0.3] } }); });
      voetbal.bal(c, w / 2, h - 28, 16, 0.4);
    }
  };
}
