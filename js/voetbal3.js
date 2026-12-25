// Voetbaloefeningen vanaf hoofdstuk 3: keepen, bal afpakken, rondo, voettennis, freestyle en nieuwe trucs met de bal.
// spel.js geeft mee wat hier nodig is (O): het kind, geluid, tekenhulpjes en de maten van het veld.
import { klem, mix, K, licht, donker, rh, pen, figuur } from './figuur.js';
import { grensMet } from './spelregels.js';
const { sin, cos, abs, min, max, random, hypot, PI } = Math;
const zacht = k => { k = klem(k, 0, 1); return k * k * (3 - 2 * k) };

/* leerlijn vanaf level 21; toernooien staan in shows.js. keten = stukjes achter elkaar: [oefening, hoe vaak] */
export const LESSEN3 = [
  { id: 'een2', naam: 'Een-tweetje', vanaf: 21, soort: 'schot', snel: .24, een2: 1, tip: 'Speel de bal naar je maatje' },
  { id: 'effect', naam: 'Effectbal', vanaf: 22, soort: 'schot', snel: .2, ring: 1, muur: 1, effect: 1, tip: 'Veeg met een bocht om de muur heen' },
  { id: 'lob', naam: 'Lobje', vanaf: 24, soort: 'schot', snel: .1, ring: 1, lob: 1, tip: 'Mik boven zijn hoofd, onder de lat' },
  { id: 'keep', naam: 'Zelf keepen', vanaf: 26, soort: 'keep', tip: 'Tik op de plek waar de bal komt' },
  { id: 'omhaal', naam: 'Omhaal', vanaf: 28, soort: 'schot', snel: .3, actie: 'omhaal', tip: 'Tik op de vrije kant als de ring dicht is' },
  { id: 'solo', naam: 'Solo', vanaf: 29, keten: [['dribbel', 4], ['schaar', 2], ['keeper', 2]] }, { id: 'land', show: 1 },
  { id: 'lat', naam: 'Lat raken', vanaf: 32, soort: 'schot', lat: 1, ring: 1, tip: 'Veeg de bal precies tegen de lat' },
  { id: 'elastiek', naam: 'Elastiek', vanaf: 34, soort: 'schaar', truc: 'elastiek', tip: 'Tik op de gele kant als de ring dicht is' },
  { id: 'diep', naam: 'Dieptepass', vanaf: 36, soort: 'pass', diep: 1, tip: 'Wacht op een gat en veeg de bal erdoor' },
  { id: 'pak', naam: 'Bal afpakken', vanaf: 38, soort: 'pak', tip: 'Tik als de bal ver van zijn voet is' },
  { id: 'hak', naam: 'Hakje', vanaf: 39, soort: 'schot', snel: .3, actie: 'hak', tip: 'Tik op de vrije kant als de ring dicht is' }, { id: 'europa', show: 1 },
  { id: 'regen', naam: 'Regenboog', vanaf: 42, soort: 'schaar', truc: 'regen', tip: 'Tik als de ring dicht is, dan gaat de bal over hem heen' },
  { id: 'stift', naam: 'Stiftje', vanaf: 44, soort: 'schot', snel: .5, actie: 'stift', tip: 'Wacht tot de keeper duikt en tik dan' },
  { id: 'duik', naam: 'Duikkopbal', vanaf: 46, soort: 'schot', snel: .3, actie: 'duik', tip: 'Tik op de vrije kant als de ring dicht is' },
  { id: 'knal', naam: 'Knalbal', vanaf: 48, soort: 'schot', snel: .3, ring: 1, knal: 1, tip: 'Houd de bal vast en laat los in het groen' },
  { id: 'rondo', naam: 'Rondo', vanaf: 49, soort: 'rondo', tip: 'Tik op een maatje dat vrij staat' }, { id: 'landen', show: 1 },
  { id: 'draai', naam: 'Draai om de bal', vanaf: 52, soort: 'schaar', truc: 'draai', tip: 'Tik op de gele kant als de ring dicht is' },
  { id: 'schijf', naam: 'Bewegend doel', vanaf: 54, soort: 'schot', ring: 1, schijf: 1, tip: 'Raak de ring terwijl hij beweegt' },
  { id: 'keep2', naam: 'Strafschop stoppen', vanaf: 56, soort: 'keep', straf: 1, tip: 'Kijk naar welke kant hij leunt' },
  { id: 'hoek', naam: 'Hoekschop erin', vanaf: 58, soort: 'schot', snel: .2, ring: 1, hoek: 1, muur: 1, tip: 'Veeg met een bocht naar de verste paal' },
  { id: 'tegen', naam: 'Tegenaanval', vanaf: 59, keten: [['pak', 1], ['dribbel', 4], ['diep', 1], ['keeper', 2]] }, { id: 'wereld', show: 1 },
  { id: 'tennis', naam: 'Voettennis', vanaf: 62, soort: 'tennis', tip: 'Schuif naar de plek waar de bal komt' },
  { id: 'simon', naam: 'Freestyle', vanaf: 64, soort: 'simon', tip: 'Kijk goed en doe het na' },
  { id: 'lang', naam: 'Lange bal', vanaf: 66, soort: 'pass', lang: 1, tip: 'Veeg de bal ver, naar je maatje aan de overkant' },
  { id: 'schijn', naam: 'Schijnschot', vanaf: 68, soort: 'schaar', truc: 'schijn', tip: 'Tik op de gele kant als de ring dicht is' },
  { id: 'reeks', naam: 'Trucs op een rij', vanaf: 69, keten: [['elastiek', 2], ['draai', 2], ['regen', 2]] }, { id: 'clubs', show: 1 },
  { id: 'ver', naam: 'Vrije trap van ver', vanaf: 72, soort: 'schot', snel: .34, ring: 1, knal: 1, muur: 1, tip: 'Houd de bal vast en laat los in het groen' },
  { id: 'keep3', naam: 'Dubbele redding', vanaf: 74, soort: 'keep', dubbel: 1, tip: 'Pas op, er komt nog een bal!' },
  { id: 'rondo2', naam: 'Sterrenrondo', vanaf: 76, soort: 'rondo', ster: 1, tip: 'Er is er maar één vrij, zoek hem snel' },
  { id: 'alles', naam: 'Alles op het doel', vanaf: 78, keten: [['kop', 1], ['volley', 1], ['hak', 1], ['duik', 1], ['omhaal', 1]] },
  { id: 'meester', naam: 'Meesterproef', vanaf: 79, keten: [['regen', 1], ['lob', 1], ['knal', 1], ['keep', 2], ['effect', 1]] }, { id: 'legende', show: 1 }
];
/* deel van het lijf bij freestyle: [naam, x, y van de bal, houding] */
const DEEL = [['Voet', 52, 520, { b: [.95, -.35, -.06, 0], a: [.75, .35, -.75, -.35] }], ['Knie', 46, 478, { b: [1.5, -1.5, -.06, 0], a: [.75, .35, -.75, -.35] }], ['Borst', 26, 400, { b: [.1, 0, -.1, 0], a: [1.5, -.3, -1.5, .3], rot: -.18 }], ['Hoofd', 4, 322, { b: [.1, 0, -.1, 0], a: [1, .5, -1, -.5] }]];

export const truc3 = O => {
  const { toon, tip, juich, feest, rond, grond, diepte } = O, tegen = () => O.ik.shirt === '#d92f3f' ? '#2277dd' : '#d92f3f';
  const man = (nr = '4', shirt = tegen(), extra) => ({ huid: K.huid2, haar: '#34204a', kapsel: 'kort', shirt, kous: shirt, broek: '#24407c', schoen: '#34204a', nr, ...extra });
  const ring = (c, x, y, r, rest, goed) => { const d = rest !== undefined && abs(rest) < .1 * O.ruimte() || goed; c.lineWidth = 4; c.strokeStyle = '#ffffffcc'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); if (rest === undefined && !goed) return; c.lineWidth = d ? 10 : 7; c.strokeStyle = d ? '#2f9e44' : '#ff922b'; c.beginPath(); c.arc(x, y, r + 95 * klem((rest || 0) / 1, 0, 1), 0, 7); c.stroke() };
  return {
    /* hoeveel ballen heeft dit stukje, en wat is het waard */
    tot() { return this.les.max || 5 },
    medaille(v) { return v >= .73 ? 3 : v >= .4 ? 2 : 1 },

    /* ================= keepen ================= */
    beginKeep() { this.kp = { t: 0, bal2: 0 }; this.nieuwSchot(); },
    nieuwSchot(kant) {
      const q = this.kp, k = kant || (random() < .5 ? -1 : 1), hoog = random() < .45;
      Object.assign(q, { t: 0, k, u: k * (.2 + random() * .2), v: hoog ? .3 : .74, tik: null, uit: null, F: (this.les.straf ? .72 : 1.12) - .04 * this.n, wacht: kant ? .35 : 1.15, x0: q.x || 0 });
      if (!kant) q.x0 = 0; q.x = q.x0; this.fase = 'keep';
    },
    tikKeep(X, Y) {
      const q = this.kp; if (q.uit || q.tik) return; if (q.t < q.wacht - (this.les.straf ? .25 : 0)) { tip(this.les.straf ? 'Wacht tot hij gaat schieten' : 'Wacht tot hij schiet'); return }
      q.tik = { x: X, y: Y, t: q.t }; toon(330, .08);
    },
    updKeep(dt, m) {
      const q = this.kp; q.t += dt; const bx = q.u * m.gb, by = m.top + q.v * m.gh; if (q.t - dt < q.wacht && q.t >= q.wacht) toon(130, .12, 0, 'square');
      if (q.tik) q.x = mix(q.x, klem(q.tik.x, -m.gb * .42, m.gb * .42), min(1, dt * 9));
      if (!q.uit && q.t >= q.wacht + q.F) {
        const T = q.tik, z = O.ruimte(), r = m.gb * (.115 + .012 * O.kracht('keep')) * z, d = T ? hypot(T.x - bx, (T.y - by) * .8) : 1e3, vroeg = T ? q.wacht + q.F - T.t : 0, pt = !T || vroeg < .1 || d > r * 1.9 ? 0 : d < r && vroeg > .22 / z ? 3 : 1;
        if (pt && this.les.dubbel && !q.bal2) { q.bal2 = 1; q.eerste = pt; juich(); this.oord = 'Nog een!'; this.t = 0; tip('Pas op, er komt nog een bal!'); this.nieuwSchot(-q.k); return }
        q.bal2 = 0; q.uit = { pt }; this.schot = { x: bx, y: by, af: pt ? 'red' : 'in', keep: 1 }; const punten = q.eerste ? min(pt, q.eerste) : pt; q.eerste = 0;
        this.oord = pt === 3 ? 'Gepakt!' : pt ? 'Net aan!' : 'Tegengoal!'; if (this.T) { if (!pt) this.T.tegen++; this.uit.push(pt ? null : 0) } else { this.uit.push(punten); this.score += punten }
        if (pt) { juich(); feest(bx, by, pt === 3 ? 50 : 20) } else toon(200, .35); this.fase = 'na'; this.t = 0; tip(pt === 3 ? 'Wat een redding!' : pt ? 'Net gehaald. Tik sneller, precies op de ring' : T ? 'Tik precies op de ring' : this.les.tip);
      }
    },
    tekenKeep(c, P, m) {
      const q = this.kp, na = this.fase === 'na', ks = m.gb / 440 * 1.18, bx = q.u * m.gb, by = m.top + q.v * m.gh, vlucht = klem((q.t - q.wacht) / q.F, 0, 1), T = q.tik, k = T ? zacht((q.t - T.t) / .26 + (na ? 1 : 0)) : 0;
      if (!na && q.t > q.wacht - .05) { const e = q.wacht + q.F - q.t; ring(c, bx, by, m.gb * .1 * O.ruimte(), e, T && e < .1) }
      /* jij staat in het doel */
      const zij = T ? klem((T.x - q.x0) / (m.gb * .3), -1.2, 1.2) : 0, hoog = T ? klem((m.g - T.y) / m.gh, 0, 1) : 0, look = { ...O.ik, lang: 1, shirt: O.keeper().shirt, broek: O.keeper().broek, hand: O.ik.hand || '#ffffff', strepen: 0, patroon: 0 }, w = sin(this.klok * 6) * .08;
      let h = { a: [1.2 + w, .5, -1.2 - w, -.5], b: [.32, -.3, -.32, .3] }, y = m.g + 7; if (T) { h = abs(zij) > .35 ? { rot: Math.sign(zij) * mix(.5, 1.2, abs(zij)) * k * (1 - hoog * .35), a: [2.5, .3, -2.5, -.3], b: [.25, -.2, -.25, .1] } : { a: [2.6, .2, -2.6, -.2], b: [.2, -.2, -.2, .2] }; y -= k * hoog * m.gh * .42 }
      h.blij = na && q.uit.pt > 0; h.oeps = na && !q.uit.pt; if (na && T) y = mix(y, m.g + 7, zacht((this.t - .3) / .4)), h.rot = (h.rot || 0) * (1 - zacht((this.t - .8) / .4));
      P.grond(q.x, m.g + 8, 32 * ks, 7); figuur(c, q.x, y, ks * 1.1, { id: 'speler', look, houding: h });
      /* de schutter */
      const loop = klem((q.t - q.wacht + .4) / .4, 0, 1), trap = klem((q.t - q.wacht) / .25, 0, 1), leun = this.les.straf ? q.k * .24 * zacht((q.t - .3) / .4) * (1 - trap) : 0, z = sin(this.klok * 12) * loop * (1 - trap), sx = mix(-66, -28, loop);
      if (!this.kp.stil) { P.grond(sx, 612, 36, 8); figuur(c, sx, 606, 1.42, { id: 'schutter', look: man('9', this.T ? this.T.rondes[this.T.r].kleur : tegen()), rug: 1, houding: { rot: leun, b: trap > 0 && trap < 1 ? [1.2 * sin(PI * trap), 0, -.2, 0] : [z * .6 + .08, -.3 * loop, -z * .6 - .08, -.3 * loop], a: [.6 - z * .6, .3, -.6 - z * .6, -.3] } }) }
      let x = 0, yy = 572, r = 23; if (vlucht > 0) { const e = 1 - (1 - vlucht) * (1 - vlucht) * .6 - .4 * (1 - vlucht); x = mix(0, bx, e); yy = mix(572, by, e) - 30 * sin(PI * e); r = mix(23, 12, e) }
      if (na) { const t = this.t; if (q.uit.pt === 3) { x = q.x + zij * 26 * (1 - zacht((t - .5) / .4)); yy = mix(by, m.g - 34, zacht((t - .4) / .5)) } else if (q.uit.pt) { x = bx + q.k * 170 * t; yy = min(m.g + 20, by + 60 * t + 260 * t * t) } else { x = bx; yy = min(m.g - 8, by + 500 * t * t) } r = 12 }
      P.grond(x, vlucht > 0 ? mix(592, m.g + 6, vlucht) : 592, r, r * .25); this.bal(c, x, yy, r, vlucht * 9);
    },

    /* ================= bal afpakken ================= */
    beginPak() { this.pk = { z: 3.4, t: 0, v: 2.6 + .3 * this.n, uit: null } },
    openPak() { const q = this.pk; return abs(sin(q.t * q.v)) },
    tikPak() { const q = this.pk; if (q.uit || this.klaar) return; if (q.z > .8) { tip('Laat hem eerst dichterbij komen'); return } const o = this.openPak(), z = O.ruimte(); this.pakKlaar(o > grensMet(.82, z) - .05 * O.kracht('controle') ? 3 : o > grensMet(.55, z) ? 1 : 0) },
    pakKlaar(pt, te) { const q = this.pk; q.uit = { t: 0, pt, x: sin(q.t * q.v) }; this.uit.push(pt); this.score += pt; this.oord = pt === 3 ? 'Afgepakt!' : pt ? 'Net aan!' : 'Voorbij!'; this.t = 0; tip(pt === 3 ? '3 sterren erbij' : pt ? '1 ster, wacht tot de bal nog verder weg is' : te || 'De bal was dicht bij zijn voet'); if (pt) { juich(); feest(0, 430, pt === 3 ? 50 : 20) } else toon(200, .3) },
    updPak(dt) {
      const q = this.pk, U = q.uit; if (this.klaar) return; q.t += U ? 0 : dt; if (!U) { if (q.z > .75) q.z -= dt * 1.5; if (q.t > 9) this.pakKlaar(0, this.les.tip); return }
      U.t += dt; if (U.t > .95) this.oord = ''; if (U.t > 1.7) { this.n++; if (this.n >= this.tot()) { this.n--; return this.uitslagSter('Niemand komt langs jou!', 'Tik als de bal ver van zijn voet is.') } this.beginPak(); this.meld() }
    },
    tekenPak(c) {
      const P = pen(c), q = this.pk, U = q.uit, z = q.z, k = diepte(z), y = grond(z), t = U ? U.t : 0, zw = U ? U.x : sin(q.t * q.v), o = abs(zw), raak = U && U.pt, langs = U && !U.pt ? zacht(t / .8) : 0;
      const w = sin(this.klok * 11), mx = langs * 130, mk = mix(k, .9, langs), my = mix(y, 640, langs); let bx = zw * 62 * k, by = y + 16 * k, br = 17 * k;
      const px = raak ? mix(0, bx, zacht(t / .3)) * (1 - zacht((t - .5) / .6)) : 0;
      if (raak) { const u = zacht((t - .25) / .45); bx = mix(bx, px + 24, u); by = mix(by, 592, u); br = mix(br, 19, u) } else if (U) { bx += mx * .9; by = mix(by, 640, langs) }
      const tg = () => { P.grond(mx, my, 34 * mk, 8 * mk); figuur(c, mx, my - (U ? 0 : abs(w) * 3 * k), 1.42 * mk, { id: 'pakman', look: man('7'), kijk: zw < 0 ? -1 : 1, houding: { oeps: raak, blij: U && !raak, b: U ? [.2, -.2, -.2, -.1] : [.15 + o * .5, -.2, -.2, -.1], a: [.7 + w * .2, .4, -.7 + w * .2, -.4] } }) };
      const ball = () => { P.grond(bx, by + br * .8, br, br * .28); this.bal(c, bx, by, br, zw * 3) };
      const ik = () => { const s = raak ? sin(PI * klem(t / .5, 0, 1)) : 0, kant = zw < 0 ? -1 : 1; P.grond(px, 632, 38, 8); figuur(c, px, 630, 1.42, { id: 'speler', look: O.ik, rug: 1, kijk: kant, houding: { rot: -s * .2, oeps: U && !raak, blij: raak && t > .6, b: s ? [.2 + s * 1.05, -.1, -.35 * s, -.5 * s] : [.32, -.45, -.32, .3], a: [1 + w * .1, .4, -1 - w * .1, -.4] } }) };
      if (langs) { ik(); ball(); tg() } else { tg(); if (raak && t > .5) { ik(); ball() } else { ball(); ik() } }
      if (!U && z <= .8) ring(c, bx, by, 27 * k, undefined, o > grensMet(.82, O.ruimte()));
      this.stippen(c);
    },

    /* ================= rondo ================= */
    RP: [[-.38, 520], [.38, 520], [-.25, 388], [.25, 388]],
    beginRondo() { this.ro = { n: 0, t: 0, fase: 'kies', vrij: 0, dek: [], van: [[-90, 480], [90, 480], [0, 440]] }; this.nieuweRondo() },
    nieuweRondo() { const q = this.ro, l = [0, 1, 2, 3].filter(i => i !== q.laatst); q.dek = [0, 1, 2, 3].sort(() => random() - .5).slice(0, this.les.ster ? 3 : 2); if (q.laatst !== undefined && !l.some(i => !q.dek.includes(i))) q.dek[0] = q.laatst; q.fase = 'kies'; q.t = 0; q.duur = max(1.5, ((this.les.ster ? 2.6 : 3) - .1 * q.n) * O.ruimte()); q.druk = this.klok },
    plekRondo(i, m) { const p = this.RP[i]; return [p[0] * min(m.vb, 520), p[1]] },
    tikRondo(X, Y, m) {
      const q = this.ro; if (q.fase !== 'kies' || this.klaar) return; let b = -1, d = 75; for (let i = 0; i < 4; i++) { const p = this.plekRondo(i, m), e = hypot(X - p[0], Y - (p[1] - 45)); if (e < d) { d = e; b = i } } if (b < 0) return; q.naar = b; q.goed = !q.dek.includes(b); q.fase = 'pass'; q.t = 0; toon(150, .1, 0, 'square');
    },
    updRondo(dt) {
      const q = this.ro; if (this.klaar) return; q.t += dt; if (q.t > .7 && q.fase === 'kies') this.oord = '';
      const klaar = pt => { this.uit.push(pt); this.score += pt; q.n++; this.n = q.n; this.oord = pt ? ['Mooi!', 'Tik, tak!', 'Goed zo!'][q.n % 3] : 'Onderschept!'; if (pt) toon(500 + q.n * 40, .14); else toon(200, .3) };
      if (q.fase === 'kies' && q.t > q.duur) { klaar(0); this.oord = 'Te laat!'; q.fase = 'fout'; q.t = 0; tip('Kies sneller een maatje dat vrij staat') }
      else if (q.fase === 'pass' && q.t > .42) { klaar(q.goed ? 1 : 0); q.fase = q.goed ? 'terug' : 'fout'; q.t = 0; tip(q.goed ? this.les.tip : 'Daar stond iemand voor') }
      else if (q.fase === 'terug' && q.t > .5 || q.fase === 'fout' && q.t > .9) { if (q.n >= 8) { const g = this.score; return this.einde(g >= 7 ? 3 : g >= 5 ? 2 : 1, `${g} van de 8 passes`, g >= 7 ? 'Zij zien de bal niet eens!' : 'Kijk wie er vrij staat, en speel dan snel.', g / 8) } q.laatst = q.naar; this.nieuweRondo() }
    },
    tekenRondo(c, P, m) {
      const q = this.ro, w = sin(this.klok * 9), naar = q.naar === undefined ? null : this.plekRondo(q.naar, m), u = q.fase === 'pass' ? q.t / .42 : 0; let bx = 26, by = 596, br = 19;
      if (q.fase === 'pass') { bx = mix(26, naar[0], u); by = mix(596, naar[1] - 6, u); br = mix(19, 12, u) } else if (q.fase === 'terug') { const k = q.t / .5; bx = mix(naar[0], 26, k); by = mix(naar[1] - 6, 596, k); br = mix(12, 19, k) } else if (q.fase === 'fout' && naar) { bx = naar[0] * .8 + q.t * 120; by = naar[1] + 20 }
      const l = []; for (let i = 0; i < 4; i++) { const p = this.plekRondo(i, m), s = .62 + (p[1] - 345) / 300; l.push([p[1], () => { P.grond(p[0], p[1], 26, 6); figuur(c, p[0], p[1], s, { id: 'rm' + i, look: { ...O.maat2(), nr: String(i + 2), huid: i % 2 ? K.huid : K.huid2 }, kijk: p[0] > 0 ? -1 : 1, houding: { blij: 1, a: q.dek.includes(i) ? [.5, .3, -.5, -.3] : [2.2 + w * .2, .3, -.5, -.3], b: [w * .15, 0, -w * .15, 0] } }) }]) }
      q.dek.forEach((d, j) => { const p = this.plekRondo(d, m), z = [p[0] * (d > 1 ? .92 : .7) + 4, p[1] + (d > 1 ? 26 : 30)]; q.van[j] = [mix(q.van[j][0], z[0], .14), mix(q.van[j][1] || 480, z[1], .14)]; const v = q.van[j], s = .62 + (v[1] - 345) / 300; l.push([v[1], () => { P.grond(v[0], v[1], 26, 6); figuur(c, v[0], v[1], s, { id: 'rd' + j, look: man(String(4 + j)), kijk: -1, rug: v[1] > 500 ? 0 : 0, houding: { a: [1.3 + w * .1, .3, -1.3 - w * .1, -.3], b: [.3 + w * .1, -.2, -.3 + w * .1, .2] } }) }]) });
      l.sort((a, b) => a[0] - b[0]).forEach(z => z[1]()); P.grond(0, 612, 36, 8); const trap = q.fase === 'pass' ? sin(PI * klem(q.t / .25, 0, 1)) : 0; figuur(c, 0, 608, 1.32, { id: 'speler', look: O.ik, rug: 1, houding: { b: [.1 + trap * .8, -.1, -.1, 0], a: [.5, .3, -.5, -.3] } });
      P.grond(bx, by + br * .8, br, br * .28); this.bal(c, bx, by, br, this.klok * 5);
      if (q.fase === 'kies') { const k = 1 - q.t / q.duur; P.v(rh(-110, 646, 220, 12, 6), '#1f6b2d', { plat: 1 }); c.fillStyle = k > .4 ? '#ffc93c' : '#ff6b5a'; c.fillRect(-108, 648, 216 * max(0, k), 8) }
      for (let i = 0; i < 8; i++) { const p = this.uit[i]; rond(c, (i - 3.5) * 27, 676, 9, p === undefined ? '#ffffff44' : p ? '#ffc93c' : '#1f6b2d') }
    },

    /* ================= voettennis ================= */
    beginTennis() { this.te = { n: 0, t: 0, x: 0, van: .3, naar: -.4, terug: 0, T: 1.75 }; this.px = 0; this.doelx = 0; this.tx = 60 },
    updTennis(dt, W, H) {
      const q = this.te, m = this.maat(W, H), b = min(m.vb * .4, 200); if (this.klaar) return; q.t += dt; const o = this.px; this.px = mix(this.px, klem(this.doelx, -b, b), min(1, dt * 8)); this.loopt_ = abs(this.px - o) > .6;
      if (this.t > .7) this.oord = '';
      if (!q.terug && q.t >= q.T) { const raak = abs(this.px - q.naar * b) < (46 + 5 * O.kracht('controle')) * min(1.1, O.ruimte()), pt = raak ? 1 : 0; this.uit.push(pt); this.score += pt; q.n++; this.t = 0; this.oord = raak ? ['Terug!', 'Mooi!', 'Hop!'][q.n % 3] : 'Mis!'; toon(raak ? 480 + q.n * 35 : 190, .18); q.terug = raak ? 1 : 2; q.t = 0 }
      else if (q.terug && q.t > (q.terug === 1 ? .95 : .8)) { if (q.n >= 10) { const g = this.score; if (g > 5) feest(0, 300); return this.einde(g >= 9 ? 3 : g >= 6 ? 2 : 1, `${g} van de 10 ballen terug`, g >= 9 ? 'Jij haalt elke bal!' : 'Ga vast naar het gele rondje toe.', g / 10) } const van = random() * 1.4 - .7; q.van = van; q.naar = klem(q.naar + (random() < .5 ? -1 : 1) * (.7 + random() * .5), -.9, .9); if (abs(q.naar - this.px / b) < .35) q.naar = -q.naar || .6; q.terug = 0; q.t = 0; q.T = max(1.15, 1.75 - .06 * q.n) * klem(O.ruimte(), .85, 1.3) }
    },
    tekenTennis(c, P, m) {
      const q = this.te, b = min(m.vb * .4, 200), w = sin(this.klok * 11), ver = 408, xv = q.van * b * .8; const vx = q.terug ? q.naar * b * .7 : xv; this.tx = mix(this.tx || 0, q.terug === 1 ? vx : xv, .1);
      P.grond(this.tx, ver, 24, 6); figuur(c, this.tx, ver, .86, { id: 'tennis', look: man('10'), kijk: -1, houding: { b: [w * .3, -.2, -w * .3, -.2], a: [.8, .4, -.8, -.4] } });
      for (const e of [-1, 1]) P.b([[e * m.vb * .46, 462], [e * m.vb * .46, 404]], 7, '#c9d3ea'); c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 30; i++) { const x = -m.vb * .46 + m.vb * .92 * i / 30; c.moveTo(x, 412); c.lineTo(x, 452) } for (let j = 0; j < 5; j++) { c.moveTo(-m.vb * .46, 416 + j * 9); c.lineTo(m.vb * .46, 416 + j * 9) } c.stroke(); P.b([[-m.vb * .46, 410], [m.vb * .46, 410]], 5, '#ffffff');
      if (!q.terug) { const k = q.t / q.T; c.lineWidth = 6; c.strokeStyle = '#ffd23f'; c.fillStyle = '#ffd23f55'; c.beginPath(); c.ellipse(q.naar * b, 616, 50 - 12 * k, 13, 0, 0, 7); c.fill(); c.stroke() }
      let bx, by, br, op = 0; if (!q.terug) { const k = q.t / q.T; bx = mix(xv, q.naar * b + 20, k); by = mix(ver - 20, 560, k) - 4 * 120 * k * (1 - k); br = mix(9, 20, k); op = abs(this.px - q.naar * b) < 60 ? zacht((k - .82) / .18) : 0; P.grond(mix(xv, q.naar * b + 20, k), mix(ver, 616, k), br, br * .3) } else if (q.terug === 1) { const k = min(1, q.t / .95); bx = mix(q.naar * b + 20, vx, k); by = mix(560, ver - 20, k) - 4 * 110 * k * (1 - k); br = mix(20, 9, k); op = 1 - zacht(q.t / .25) } else { bx = q.naar * b + 20 + 50 * q.t; by = 600 - abs(sin(q.t * 7)) * 30; br = 20 }
      P.grond(this.px, 622, 40, 9); const lo = this.loopt_ && !op; figuur(c, this.px, 618, 1.36, { id: 'speler', look: O.ik, rug: 1, houding: { b: op ? [.95 * op, -.35 * op, -.06, 0] : lo ? [w * .5, -.4, -w * .5, -.4] : [.1, 0, -.1, 0], a: [.7, .35, -.7, -.35] } }); this.bal(c, bx, by, br, this.klok * 6);
      for (let i = 0; i < 10; i++) { const p = this.uit[i]; rond(c, (i - 4.5) * 27, 672, 10, p === undefined ? '#ffffff44' : p ? '#ffc93c' : '#1f6b2d') }
    },

    /* ================= freestyle: nadoen ================= */
    beginSimon() { this.si = { n: 0 }; this.nieuweSimon(); this.simonKnoppen() },
    simonKnoppen() { O.zetKnoppen(DEEL.map((d, i) => [d[0], () => this.tikSimon(i), false, 'kwart'])) },
    nieuweSimon() { const q = this.si, l = max(2, [2, 3, 3, 4, 5][q.n] + (O.ruimte() < 1 ? 1 : O.ruimte() > 1 ? -1 : 0)); q.rij = []; while (q.rij.length < l) { const i = Math.floor(random() * 4); if (i !== q.rij.at(-1)) q.rij.push(i) } Object.assign(q, { fase: 'kijk', i: 0, t: -.6, bal: 0, van: 0, naar: q.rij[0] }) },
    tikSimon(i) {
      const q = this.si; if (this.klaar || nietKlaar(q)) return; q.van = q.naar; q.naar = i; q.t = 0; const goed = q.rij[q.i] === i; toon([392, 494, 587, 784][i], .2);
      if (!goed) { this.uit.push(0); this.oord = 'Oeps!'; toon(200, .3, .1); q.fase = 'klaar'; tip('Het was: ' + q.rij.map(k => DEEL[k][0].toLowerCase()).join(', ')) } else if (++q.i === q.rij.length) { this.uit.push(3); this.score += 3; this.oord = 'Knap!'; juich(); feest(0, 330, 40); q.fase = 'klaar' }
    },
    updSimon(dt) {
      const q = this.si; if (this.klaar) return; q.t += dt;
      if (q.fase === 'kijk') { tip(`Kijk goed: ${q.rij.length} keer`); if (q.t >= .62) { q.t = 0; q.i++; if (q.i > q.rij.length) { q.fase = 'doe'; q.i = 0; tip('Nu jij! Doe het na') } else { q.van = q.naar; toon([392, 494, 587, 784][q.rij[q.i - 1]], .2); q.naar = q.rij[min(q.i, q.rij.length - 1)] } } }
      else if (q.fase === 'klaar' && q.t > 1.5) { this.oord = ''; q.n++; if (q.n > 4) { const g = this.score / 15; return this.einde(this.medaille(g), `${this.score / 3} van de 5 goed`, g > .7 ? 'Jij onthoudt alles!' : 'Zeg de woorden zachtjes mee, dat helpt.', g) } this.nieuweSimon() }
    },
    tekenSimon(c, P) {
      const q = this.si, k = klem(q.t / .5, 0, 1), a = DEEL[q.van ?? q.naar], b = DEEL[q.naar], nuDeel = q.fase === 'kijk' ? (k > .75 ? b : a) : b, x = mix(a[1], b[1], k), y = mix(a[2], b[2], k) - 4 * 46 * k * (1 - k), rust = q.fase !== 'kijk' && q.t > .5, yy = rust ? b[2] - abs(sin(this.klok * 4)) * 34 : y;
      c.save(); c.translate(0, -30); P.grond(0, 612, 46, 9); figuur(c, 0, 608, 1.75, { id: 'speler', look: O.ik, houding: { ...nuDeel[3], blij: 1 } }); this.bal(c, x, yy, 21, this.klok * 3); c.restore();
      if (q.fase === 'kijk' && q.t > 0) { c.font = '800 34px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#132a4f'; c.fillStyle = '#fff'; c.strokeText(b[0], -110, 420); c.fillText(b[0], -110, 420) }
      if (q.fase !== 'kijk') for (let i = 0; i < q.rij.length; i++) rond(c, (i - (q.rij.length - 1) / 2) * 30, 262, 10, i < q.i ? '#ffc93c' : '#ffffff66');
      this.stippen(c, 612);
    },

    /* ================= trucs langs een tegenstander =================
       geeft de plek van bal en kind en de houding; t loopt van 0 tot 0,75 */
    trucBeeld(soort, t, dir, px, z) {
      const m = dir > 0 ? 1 : -1, zet = (l, r) => m > 0 ? [...r, ...l] : [...r.map(v => -v), ...l.map(v => -v)], k = klem(t / .75, 0, 1);
      if (soort === 'elastiek') { /* bal eerst naar buiten, dan in één tik terug */
        const uit = zacht(t / .3), in_ = zacht((t - .34) / .22), bx = px - dir * 46 * uit + dir * 104 * in_, f = (-.55 * uit + 1.15 * in_) * (1 - zacht((t - .6) / .15)); return { h: { rot: m * (-.14 * uit + .28 * in_) * (1 - k * .4), b: zet([-.1, -.1], [f, -.2]), a: [.9, .4, -.9, -.4] }, bx, by: 584, py: 606 } }
      if (soort === 'draai') { /* rondje om de bal: eerst rug naar hem toe, dan verder */
        const om = 2 * PI * zacht(t / .7), stap = sin(t * 18); return { h: { b: [stap * .35, -.35, -stap * .35, -.35], a: [1.1, .5, -1.1, -.5] }, om, bx: px + dir * (10 + 26 * k) + sin(om) * 14, by: 590 - 4 * sin(om), py: 604 - abs(stap) * 3, dx: dir * 24 * sin(PI * k) } }
      if (soort === 'schijn') { /* grote zwaai, maar de voet stopt en kapt de bal weg */
        const terug = zacht(t / .22), zw = zacht((t - .24) / .14), kap = zacht((t - .42) / .22), f = mix(mix(-1 * terug, .35, zw), .1, kap); return { h: { rot: m * (-.1 * zw + .24 * kap), b: zet([-.05, -.05], [f, mix(-.8 * terug, -.1, zw)]), a: [1.3 * terug * (1 - kap) + .5, .3, -1.2 * terug * (1 - kap) - .5, -.3] }, bx: px + dir * 78 * kap, by: 584, py: 606 } }
      /* regenboog: de bal rolt langs het been omhoog en gaat met een boog over iedereen heen */
      const rol = zacht(t / .3), hak = klem((t - .28) / .2, 0, 1); return { h: { b: [-.25 * rol - .3 * sin(PI * hak), -.9 * rol - .7 * sin(PI * hak), .12, -.1], a: [.9, .4, -.9, -.4], rot: .06 }, bx: px + 12, by: t < .34 ? 590 - 44 * rol : 546, py: 606, los: t >= .34 };
    },
    stippen(c, y = 672) { const n = this.tot(); for (let i = 0; i < n; i++) { const p = this.uit[i]; rond(c, (i - (n - 1) / 2) * 32, y, 12, p === undefined ? '#ffffff44' : p === 3 ? '#ffc93c' : p ? '#fff' : '#1f6b2d') } },
    uitslagSter(top, tekst) { const v = this.score / (3 * this.tot()), k = this.medaille(v); return this.einde(k, `${this.score} van de ${3 * this.tot()} sterren`, k === 3 ? top : k === 2 ? 'Goed gedaan. Ga je ook voor goud?' : tekst, v) },

    /* ================= nieuwe acties op het doel =================
       e = seconden tot de bal er is; geeft plek en houding van het kind */
    poseActie(soort, e, kant, tik, t, S) {
      const na = klem(-e, 0, 9);
      if (soort === 'omhaal') { /* achterover springen, het ene been omhoog en dan het andere */
        if (e > .55) return { y: 604, h: { a: [.5, .4, -.5, -.4], b: [.1, 0, -.1, 0] } }; if (e > .4) return { y: 604, h: { a: [-.7, -.2, -1.1, -.2], b: [.45, -.9, .3, -.8], rot: -.15 } };
        const k = zacht((.4 - e) / .34), val = zacht((na - .12) / .3), op = zacht((na - .75) / .45), lift = 46 * sin(PI * klem((.4 - e) / .8, 0, 1)), wissel = zacht((.16 - e) / .16);
        return { y: 604 - lift * (1 - op) + 40 * val * (1 - op), h: { rot: -1.5 * k * (1 - op), b: [mix(.5, 1.75, wissel) * (1 - val * .7) * (1 - op), mix(-.9, -.05, wissel) * (1 - op), mix(1.45, .35, wissel) * (1 - op), mix(-.3, -.5, wissel) * (1 - op)], a: [mix(1.6, -.6, val) * (1 - op) + .4 * op, .2, mix(-1.2, -.8, val) * (1 - op) - .4 * op, -.2] } };
      }
      if (soort === 'hak') { const zw = zacht((.3 - e) / .2), raak = zacht((.1 - e) / .14), uit = zacht((na - .2) / .3), f = mix(.55 * zw, -.75, raak) * (1 - uit); return { y: 604, h: { rot: .1 * raak * (1 - uit), b: [f, -.25 * zw - .55 * raak * (1 - uit), .05, -.05], a: [-.5 * raak, .3, .9 * raak - .4, -.2] } } }
      if (soort === 'duik') { const k = zacht((.36 - e) / .32), op = zacht((na - .7) / .5), val = zacht((na - .05) / .3), sprong = e < .42 ? 1 : 0; return { x: -kant * 78 + kant * 74 * zacht((.6 - e) / .6) + kant * 30 * val, y: 604 - 62 * k * (1 - val) - 0 * op + (val - op) * 34 * (op < 1 ? 1 : 0), kijk: kant, h: sprong ? { rot: 1.38 * k * (1 - op), a: [mix(-.6, 2.3, val) * (1 - op) + .4 * op, .2, mix(-1, 2, val) * (1 - op) - .4 * op, .2], b: [-.15 * (1 - op), -.35 * (1 - op), -.35 * (1 - op), -.4 * (1 - op)] } : { b: [sin(e * 14) * .6, -.4, -sin(e * 14) * .6, -.4], a: [-.8, .5, .8, .5] } } }
      /* stiftje: aanlopen en de bal zacht onder de keeper wegtikken */
      const loop = klem((.5 - e) / .45, 0, 1), z = sin(loop * 13) * (loop < 1 ? 1 : 0), raak = zacht((.06 - e) / .12), uit = zacht((na - .3) / .3); return { x: mix(-66, -30, loop), y: 606, h: { rot: -.12 * raak * (1 - uit), b: loop > 0 && loop < 1 ? [z * .6, -.4, -z * .6, -.4] : [.75 * raak * (1 - uit) + .05, -.15, -.1, -.05], a: [.7, .3, -.9, -.3] } };
    },
    plekActie3(soort, m) {
      const k = this.kant; if (soort === 'omhaal') return { W0: [k * min(m.vb * .4, 250), 452, 12], C: [14, 424, 20], hoog: 90 };
      if (soort === 'hak') return { W0: [k * min(m.vb * .42, 260), 500, 14], C: [-20, 592, 21], hoog: 4 };
      if (soort === 'duik') return { W0: [k * min(m.vb * .44, 270), 440, 12], C: [k * 74, 508, 19], hoog: 60 };
      return { W0: [0, 572, 23], C: [0, 572, 23], hoog: 0 };
    },
    kijkActie(soort) { return soort === 'duik' ? this.kant : 1 }
  };
  function nietKlaar(q) { return q.fase !== 'doe' || q.t < .12 && q.i > 0 }
};
