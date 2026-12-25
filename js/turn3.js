// Turnoefeningen vanaf hoofdstuk 3. Elke beweging bestaat uit sleutelhoudingen; lijf.js rekent uit waar het lijf dan is.
// Houding: [arm voor, arm opzij, elleboog, been voor, been opzij, knie, romp voorover], 0 = recht omlaag.
import { HOUDING, mengH, ZIJ, beweging, keten } from './lijf.js';
const { sin, cos, max, min, PI } = Math, T2 = 2 * PI, W = 1.5, MATY = 577;
export const BALK = 100; // hoogte van de balk, in lijfmaten

const S = HOUDING.strek, L = HOUDING.land, BUIG = HOUDING.buig, OP = [3.05, .2, -.04, 0, .03, 0, 0], RUST = [.25, .22, .2, 0, .02, 0, 0];
const HURK = [.85, .14, .3, 2.2, .07, 2.35, .3], ZIT = [-.6, .25, .1, .95, .05, 1.4, .5], ZWEEF = [3.1, .18, 0, -.28, .03, .1, -.3];

/* ---- losse bewegingen, ook te gebruiken in een serie ---- */
const flik = (o = {}) => beweging({ gier: -ZIJ, vloer: o.vloer, f: [
  [0, 0, [1.7, .2, 0, 0, .03, 0, 0]], [.38, -.16, ZIT], [.62, -.62, [2.1, .2, 0, .3, .03, .45, -.1]], [.84, -1.45, ZWEEF], [1.08, -2.4, [3.15, .18, 0, -.25, .03, .1, -.25]],
  [1.3, -PI, OP], [1.56, -4.15, [2.95, .2, 0, .75, .03, .1, .15]], [1.8, -5.15, [2.5, .25, 0, 1.2, .03, .25, .1]], [2.2, -T2, S]],
  lucht: [[.68, 1.08, o.ver ?? 62, 16], [1.5, 1.8, 34, 14]] });
/* uit een serie: zonder stilstaan, met een kleine afzet */
const flikSnel = () => beweging({ gier: -ZIJ, f: [
  [0, 0, [2.6, .2, 0, .3, .03, .5, .1]], [.2, -.5, [2.6, .2, 0, .2, .03, .4, -.1]], [.4, -1.45, ZWEEF], [.62, -2.4, [3.15, .18, 0, -.25, .03, .1, -.25]],
  [.82, -PI, OP], [1.04, -4.15, [2.95, .2, 0, .75, .03, .1, .15]], [1.26, -5.3, [2.4, .25, 0, 1.0, .03, .3, .1]], [1.5, -T2, [2.6, .25, 0, .2, .03, .4, .1]]],
  lucht: [[.24, .62, 70, 16], [.98, 1.26, 36, 14]] });
const arabier = () => beweging({ gier: -ZIJ, f: Array.from({ length: 25 }, (_, i) => {
  const r = T2 * i / 24, z = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k) }, open = .98 * z(r) * (1 - z((r - 3.1) / .9)), pike = 1.05 * z((r - 3.4) / 1) * (1 - z((r - 5.1) / 1.15));
  return [1.7 * i / 24, 0, [PI, .27, 0, pike, .06 + open, 0, 0], 0, { rol: r, gier: -ZIJ * z((r - 2.7) / 1.5), arm: 1 + .33 * (1 - cos(r)) }];
}) });
const saltoAchter = (o = {}) => { // o: snel = uit een serie, vorm = houding in de lucht, keer = aantal salto's, schroef = aantal schroeven
  const k = o.keer || 1, v = o.vorm || HURK, d = o.snel ? .2 : .62, lang = .5 + .42 * k, e = d + lang, dr = -T2 * k, sch = (o.schroef || 0) * T2, open = v[3] > 1;
  const f = o.snel ? [[0, 0, [2.6, .25, 0, .3, .03, .6, .1]]] : [[0, 0, RUST], [.36, -.06, ZIT]];
  f.push([d, -.12, [2.95, .3, 0, -.05, .03, .05, -.05]], [d + lang * .24, dr * .17, open ? v : [3, .3, 0, -.12, .03, .02, -.15], 0, { schroef: 0 }]);
  f.push([d + lang * .5, dr * .5, sch ? [.9, .25, 1.9, 0, .02, 0, 0] : v, 0, { schroef: sch * .5 }], [d + lang * .74, dr * .82, sch ? [1.1, .4, 1, .05, .02, 0, 0] : v, 0, { schroef: sch * .97 }]);
  f.push([e, dr + .22, [2, .5, 0, .35, .05, .35, .1], 0, { schroef: sch }], [e + .22, dr, [1.45, .4, 0, .75, .06, 1.35, .35], 0, { schroef: sch }], [e + .55, dr, S, 0, { schroef: sch }]);
  return beweging({ gier: o.gier ?? -ZIJ, vloer: o.vloer, f, lucht: [[d, e, o.ver ?? 26, o.hoog || 78 + 50 * k]] });
};
const overslag = () => beweging({ f: [
  [0, 0, S], [.3, .12, [3.05, .2, 0, .1, .03, .1, 0], [3.05, .2, 0, .75, .03, .5, 0]], [.55, .75, [3.05, .2, 0, -.35, .03, .1, 0], [3.05, .2, 0, 1, .03, .7, 0]],
  [.8, 1.75, [3.05, .2, 0, -.35, .03, .05, 0], [3.05, .2, 0, 1.5, .03, .8, 0]], [1.02, 2.65, [3.1, .2, 0, -.15, .03, 0, 0], [3.1, .2, 0, .9, .03, .3, 0]], [1.18, PI + .1, OP], [1.42, 4.2, [3.1, .2, 0, -.3, .03, .1, -.25]],
  [1.72, 5.75, [3.1, .25, 0, -.28, .04, .3, -.2]], [1.95, T2, [3, .3, 0, .3, .04, .6, 0]], [2.3, T2, S]],
  lucht: [[1.24, 1.72, 74, 30]] });
const ren = (n = 3) => { // hardlopen: om en om een been naar voren
  const f = [], A = [.8, .2, 1.3, .75, .03, .75, .12], B = [-.7, .2, 1.2, -.45, .03, .5, .12]; for (let i = 0; i <= n; i++) f.push([i * .24, 0, i % 2 ? A : B, i % 2 ? B : A]); return f };

/* ---- brug: de handen zitten vast ---- */
const LAAG = 109, HOOG = 214, STEUN = [.14, .12, 0, 0, .03, 0, 0];
const borst = beweging({ arm: 1, hand: [[0, 9, 0, LAAG]], f: [
  [0, 0, [.6, .15, 1.6, 0, .04, 0, 0]], [.3, -.12, [.7, .15, 1.5, .25, .04, .4, 0], [.7, .15, 1.5, -.5, .04, .3, 0]], [.62, -.55, [.75, .15, 1.6, .5, .04, .3, .1], [.75, .15, 1.6, 1.5, .04, .1, .1]],
  [1.0, -1.45, [.5, .14, 1.3, 1.35, .04, .1, .3], [.5, .14, 1.3, 1.75, .04, .05, .3]], [1.4, -2.7, [.3, .14, .5, 1.5, .03, .05, .35]], [1.8, -4.2, [.3, .14, .2, 1.2, .03, 0, .3]],
  [2.2, -5.6, [.25, .13, .05, .5, .03, 0, .1]], [2.55, -T2, STEUN], [2.9, -T2, STEUN]] });
const buikdraai = beweging({ arm: 1, hand: [[0, 9, 0, LAAG]], f: [
  [0, 0, STEUN], [.35, .1, [.3, .12, 0, .55, .03, 0, .15]], [.75, .85, [1.0, .12, 0, -.2, .03, 0, -.05]], [1.1, .1, [.2, .12, 0, .1, .03, 0, 0]], [1.4, -1.0, [.2, .12, 0, .65, .03, 0, .2]],
  [1.85, -3.1, [.25, .12, .1, .75, .03, 0, .25]], [2.25, -5, [.2, .12, .05, .6, .03, 0, .15]], [2.6, -T2, STEUN], [2.95, -T2, STEUN]] });
/* reuzenzwaai: langzaam bovenin, snel onderin */
const HANG = [3.1, .16, 0, 0, .03, 0, 0], RZ = 2.1;
const reusf = (n) => { const f = [[0, PI, HANG]]; for (let i = 0; i < n; i++) { const t = i * RZ, a = PI - i * T2; f.push([t + .75, a - .75, [3.1, .16, 0, .02, .03, 0, .02]], [t + 1.1, a - 1.9, [3.12, .16, 0, -.2, .03, 0, -.08]], [t + 1.32, a - PI, [3.12, .16, 0, -.1, .03, 0, -.05]], [t + 1.5, a - 4, [3.0, .16, 0, .35, .03, 0, .1]], [t + 1.8, a - 5.3, [3.05, .16, 0, .15, .03, 0, .05]], [t + RZ, a - T2, HANG]) } return f };
const reus = beweging({ arm: 1.6, hand: [[0, 99, 0, HOOG]], f: [...reusf(2), [2 * RZ + .4, PI - 2 * T2, HANG]] });
const reusAf = (() => { const g = reusf(1), t0 = RZ + 1.62, a = PI - T2; return beweging({ arm: 1.6, hand: [[0, t0, 0, HOOG]], lucht: [[t0, t0 + 1, 96, 40]], f: [...g,
  [RZ + .75, a - .75, HANG], [RZ + 1.1, a - 1.9, [3.12, .16, 0, -.25, .03, 0, -.1]], [RZ + 1.32, a - PI, [3.12, .16, 0, -.1, .03, 0, -.05]], [t0, a - 4.65, [2.9, .16, 0, .35, .03, .1, .1]], [t0 + .25, a - 5.9, HURK, 0, { arm: 1 }], [t0 + .62, a - 8.2, HURK, 0, { arm: 1 }],
  [t0 + .85, a - 9.2, [1.6, .4, 0, .4, .05, .5, .1], 0, { arm: 1 }], [t0 + 1, a - 9.42, L, 0, { arm: 1 }], [t0 + 1.25, a - 9.42, BUIG, 0, { arm: 1 }], [t0 + 1.6, a - 9.42, S, 0, { arm: 1 }]] }) })();

/* ---- balk ---- */
const hb = () => BALK;
const balkrad = beweging({ gier: 0, vloer: hb, f: Array.from({ length: 25 }, (_, i) => { const r = T2 * i / 24, z = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k) }, o = z(r) * z(T2 - r); return [2.8 * i / 24, 0, [PI, .27, 0, 0, .06 + .9 * o, 0, 0], 0, { rol: r, arm: 1 + .33 * (1 - cos(r)) }] }) });
const balkstand = beweging({ vloer: hb, f: [
  [0, 0, S], [.35, .5, [3.05, .2, 0, -.35, .03, .15, 0], [3.05, .2, 0, .85, .03, .7, 0]], [.75, 1.4, [3.05, .2, 0, -.3, .03, .1, 0], [3.05, .2, 0, 1.75, .03, .85, 0]], [1.1, 2.15, [3.05, .2, 0, -.25, .03, .05, 0], [3.05, .2, 0, 2.3, .03, .7, 0]],
  [1.45, 2.75, [3.05, .2, 0, -.1, .03, 0, 0], [3.05, .2, 0, 1.1, .03, .4, 0]], [1.8, PI, OP], [2.9, PI, OP], [3.3, 2.7, [3.05, .2, 0, -.12, .03, 0, 0], [3.05, .2, 0, 1.2, .03, .5, 0]], [3.65, 2.05, [3.05, .2, 0, -.25, .03, .05, 0], [3.05, .2, 0, 2.35, .03, .75, 0]],
  [4.05, 1.2, [3.05, .2, 0, -.3, .03, .1, 0], [3.05, .2, 0, 1.6, .03, .8, 0]], [4.4, .4, [3.05, .2, 0, -.3, .03, .1, 0], [3.05, .2, 0, .7, .03, .55, 0]], [4.75, 0, S]] });
const PASSE = [.9, .5, 1, 1.05, .1, 2.05, 0];
const balkdraai = beweging({ vloer: hb, f: [
  [0, 0, [.9, .9, 0, 0, .02, 0, 0]], [.4, .02, [1.2, .5, .2, -.35, .03, .35, 0], [.1, 1.3, 0, .3, .02, .55, 0]], [.7, 0, PASSE, [.9, .5, 1, 0, .02, 0, 0]], [1.35, 0, PASSE, [.9, .5, 1, 0, .02, 0, 0], { gier: ZIJ + PI }], [2, 0, PASSE, [.9, .5, 1, 0, .02, 0, 0], { gier: ZIJ + T2 }],
  [2.4, 0, [.9, .9, 0, -.25, .02, .2, 0], [.9, .9, 0, .2, .02, .2, 0], { gier: ZIJ + T2 }], [2.8, 0, S, 0, { gier: ZIJ + T2 }]] });
const balkflik = flik({ vloer: hb });
const balkaf = saltoAchter({ gier: ZIJ, ver: 66, hoog: 66, vloer: t => t < .9 ? BALK : 0 });

/* ---- vloer ---- */
const spagaat = (() => { const f = ren(3), t = .72; return beweging({ gier: ZIJ, lucht: [[t + .22, t + 1.02, 130, 62]], f: [...f,
  [t + .22, .04, [1.2, .5, .2, -.2, .03, .1, .05], [-.2, .8, 0, 1.0, .03, .9, .05]], [t + .5, 0, [1.5, .35, 0, -1.32, .03, 0, -.02], [.2, 1.35, 0, 1.42, .03, 0, -.02]], [t + .72, 0, [1.5, .35, 0, -1.3, .03, 0, -.02], [.2, 1.35, 0, 1.35, .03, 0, -.02]],
  [t + 1.02, .02, [1.3, .6, 0, -.75, .03, .3, .06], [.3, 1.3, 0, .3, .03, .45, .06]], [t + 1.3, 0, [1.2, .8, 0, -.4, .03, .4, .05], [.4, 1.2, 0, .1, .03, .15, .05]], [t + 1.65, 0, S]] }) })();
/* losse radslag: hoge heupen, de handen komen niet aan de grond */
const los = beweging({ gier: 0, lucht: [[.62, 1.28, 104, 34]], f: [
  [0, 0, [2.9, .5, 0, 0, .05, 0, 0]], [.35, 0, [1.2, .7, .3, 0, .5, .25, 0], [1.2, .7, .3, 0, .32, .5, 0], { rol: .45 }], [.62, 0, [.2, .5, .5, 0, .95, 0, 0], [.2, .5, .5, 0, .5, .15, 0], { rol: 1.4 }], [.95, 0, [.2, .55, .6, 0, 1.02, 0, 0], 0, { rol: PI }],
  [1.28, 0, [.3, .8, .4, 0, .55, .1, 0], [.3, .8, .4, 0, .95, 0, 0], { rol: 4.9 }], [1.62, 0, [.6, 1.2, 0, 0, .3, .2, 0], [.6, 1.2, 0, 0, .55, .2, 0], { rol: 5.85 }], [2, 0, [2.9, .5, 0, 0, .05, 0, 0], 0, { rol: T2 }]] });
const doorrol = beweging({ f: [
  [0, 0, S], [.35, .5, [3.05, .2, 0, -.35, .03, .15, 0], [3.05, .2, 0, .85, .03, .7, 0]], [.75, 1.4, [3.05, .2, 0, -.3, .03, .1, 0], [3.05, .2, 0, 1.75, .03, .85, 0]], [1.05, 2.15, [3.05, .2, 0, -.25, .03, .05, 0], [3.05, .2, 0, 2.3, .03, .7, 0]], [1.4, 2.8, [3.05, .2, 0, -.1, .03, 0, 0], [3.05, .2, 0, .9, .03, .3, 0]], [1.7, PI, OP], [2.2, PI + .05, OP],
  [2.5, 3.45, [2.5, .35, .5, .25, .04, 0, .5], 0, { arm: 1.35 }], [2.8, 4.1, [1.6, .3, .5, 1.5, .06, .5, .75], 0, { arm: 1 }], [3.1, 5.1, [1.25, .16, .3, 2.2, .07, 2.2, .55], 0, { arm: 1 }], [3.4, 6.05, [1.5, .2, 0, 2.05, .09, 2.35, .5], 0, { arm: 1 }], [3.85, T2, S]] });
const serie1 = keten(arabier(), flikSnel()), serie2 = keten(arabier(), flikSnel(), saltoAchter({ snel: 1 })), dubbel = keten(arabier(), saltoAchter({ snel: 1, keer: 2, ver: 34, hoog: 150 }));
export const uitDrie = { arabier, flikSnel, saltoAchter, keten };

/* ---- paard: afzet van de plank, handen op het paard ---- */
const PX = 0, PY = 132, PLANK = 14;
const paardsprong = ({ schroef = 0, salto = 1 } = {}) => {
  const a = .72, b = a + .62, c = b + .32, d = c + (salto > 1 ? 1.05 : .85), e = T2 * salto, u = salto > 1 ? HURK : [3, .22, 0, -.1, .03, 0, -.08];
  /* de aanloop begint zo ver terug dat de voeten precies op de plank komen */
  const doe = start => beweging({ start, vloer: t => t < b && t > a - .1 ? PLANK : 0, hand: [[b, c, PX, PY]], lucht: [[a, b, 0, 14], [c, d, 104, salto > 1 ? 74 : 40]], f: [
    ...ren(2), [a - .1, .1, [.2, .2, .3, .8, .05, 1.2, .3]], [a, .25, [1.6, .2, .1, .1, .04, .15, .1]], [a + .3, 1.2, [3, .2, 0, -.15, .03, .1, 0], 0, { schroef: schroef * .5 }], [b, 2.35, [3.05, .2, 0, -.1, .03, .05, 0], 0, { schroef }], [c, 3.75, OP, 0, { schroef }],
    [c + (d - c) * .3, mix2(3.75, e, .3), u, 0, { schroef }], [c + (d - c) * .72, mix2(3.75, e, .8), u, 0, { schroef }], [d, e - .12, [2, .4, 0, .3, .05, .45, .1], 0, { schroef }], [d + .22, e, BUIG, 0, { schroef }], [d + .6, e, S, 0, { schroef }]] });
  return doe(-112 - doe(0)(a - .02).x);
};
function mix2(a, b, k) { return a + (b - a) * k }
const halfpaard = paardsprong({ schroef: PI }), saltopaard = paardsprong({ salto: 2 });

/* ---- van beweging naar oefening ----
   krom = [bij welke gemiste tik, van, tot]: dan buigen de knieën of zakt het lijf in */
const maak = (b, s, tik, o = {}) => ({
  nw: 1, s, duur: W + b.D, bil: o.bil ?? 1, tikken: tik.map(q => [W + q[0], q[1], q[2]]), toestel: o.toestel && o.toestel.soort === 'paard' ? { ...o.toestel, px: b(.7).x } : o.toestel, blijf: o.blijf, vloer: o.op ? BALK : 0, cam: o.cam, extra: o.extra,
  beeld(t, T) {
    const p = max(0, min(b.D, t - W)), q = b(p), x0 = o.x0 ?? -b.weg / 2, kr = o.krom && T.mis[o.krom[0]] && p > o.krom[1] && p < o.krom[2] ? sin(PI * (p - o.krom[1]) / (o.krom[2] - o.krom[1])) : 0;
    if (kr) for (const h of [q.h, q.r]) { h[5] += kr * .9; h[3] += kr * .45 }
    /* landing gemist: op de billen op de mat */
    const n = tik.length - 1, tl = tik[n][0] + .1, zit = (o.bil ?? 1) && T.mis[n] && p > tl ? Math.min(1, (p - tl) / .14) : 0;
    if (zit) { const k = zit * zit * (3 - 2 * zit), e = b(b.D); q.h = mengH(q.h, HOUDING.zit, k); q.r = mengH(q.r, HOUDING.zit, k); q.salto = mix2(q.salto, e.salto, k); q.rol = mix2(q.rol, e.rol, k); q.schroef = mix2(q.schroef, e.schroef, k); q.y = mix2(q.y, 9, k) }
    return { ...q, x: (q.x + x0) * s, y: MATY - q.y * s, oeps: kr > .4 || zit > 0 && p < tl + .8, rolA: kr && o.op ? sin(p * 14) * .05 * kr : 0 };
  }
});
const brugL = { soort: 'brug', x: 0, y: LAAG }, brugH = { soort: 'brug', x: 0, y: HOOG }, balk = { soort: 'balk' }, paard = { soort: 'paard', x: PX, y: PY, plank: PLANK };

/* ---- hoepel, bal: het voorwerp volgt een eigen baan, de handen bewegen mee ---- */
const kf = l => t => { let i = 0; while (i < l.length - 2 && t > l[i + 1][0]) i++; const [a, ...p] = l[i], [b, ...q] = l[i + 1]; let k = max(0, min(1, (t - a) / (b - a))); k = k * k * (3 - 2 * k); return p.map((v, j) => v + (q[j] - v) * k) };
const sta = (l, s) => { const f = kf(l); return t => { const h = f(max(0, t - W)), r = h.slice(7); return { h: h.slice(0, 7), r: r.length ? r : undefined, gier: .35, y: MATY - (35 * cos(h[3]) * cos(h[4]) + 35 * cos(h[3] - h[5]) * cos(h[4]) + 5) * s, x: 0 } } };
const wijd = [.3, 1.5, 0, 0, .06, 0, 0], omhoog = [3.05, .35, 0, 0, .06, 0, 0], zak = [.9, .4, 0, .5, .08, .95, .12];
const hoepelBeeld = sta([[0, ...wijd], [2.2, ...wijd], [2.6, ...zak], [2.95, ...omhoog], [4.2, ...omhoog], [4.6, ...zak], [5.1, ...omhoog]], .8);
const hoepel = { nw: 1, vloer: 0, s: .8, duur: W + 5.1, tikken: [[W, 'Draai!', 'Tik om de hoepel te laten draaien'], [W + 1.1, 'Nog eens!', 'Houd hem aan het draaien'], [W + 2.95, 'Gooi!', 'Gooi de hoepel omhoog'], [W + 4.4, 'Vang!', 'Tik als de hoepel terugkomt']],
  beeld(t, T) { return { ...hoepelBeeld(t), oeps: T.mis[3] && t > W + 4.4 } },
  extra(P, t, T, b, voor) {
    const c = P.c, p = max(0, t - W), y0 = MATY - 82 * .8; c.lineWidth = 9; c.strokeStyle = '#ff5d9b'; c.lineCap = 'round';
    if (p < 2.6) { const w = p * 8, k = p < .1 ? 0 : 1, dx = cos(w) * 10 * k, dy = -sin(w * .5) * 3; c.beginPath(); c.ellipse(dx, y0 + dy, 58, 15, sin(w) * .08 * k, voor ? 0 : PI, voor ? PI : T2); c.stroke(); return }
    if (!voor) return; let y, a = 0; const hand = MATY - 170 * .8;
    if (p < 2.95) { const k = (p - 2.6) / .35; y = y0 + (hand - y0) * k; } else if (p < 4.4) { const k = (p - 2.95) / 1.45; y = hand - 4 * 95 * k * (1 - k); a = k * T2 } else if (T.mis[3]) { const k = min(1, (p - 4.4) / .4); y = hand + (MATY - 14 - hand) * k * k } else y = hand;
    c.save(); c.translate(0, y - 30); c.beginPath(); c.ellipse(0, 0, 58, 58 * Math.abs(cos(a)) + 9, 0, 0, 7); c.stroke(); c.restore();
  } };
const balB = sta([[0, .3, 1.55, 0, 0, .06, 0, 0, .3, 1.55, 0, 0, .06, 0, 0], [.5, .3, 1.75, 0, 0, .06, 0, 0, .3, 1.35, 0, 0, .06, 0, 0], [1.6, .3, 1.3, 0, 0, .06, 0, 0, .3, 1.8, 0, 0, .06, 0, 0], [2.2, ...zak, ...zak], [2.6, ...omhoog, ...omhoog], [3.8, ...omhoog, ...omhoog], [4.2, ...zak, ...zak], [4.6, ...omhoog, ...omhoog]], .8);
const balOef = { nw: 1, vloer: 0, s: .8, duur: W + 4.6, tikken: [[W, 'Rol!', 'Laat de bal over je armen rollen'], [W + 1.5, 'Vang!', 'Tik als de bal bij je andere hand is'], [W + 2.6, 'Gooi!', 'Gooi de bal omhoog'], [W + 3.95, 'Vang!', 'Tik als de bal terug is']],
  beeld(t, T) { return { ...balB(t), gier: 0, oeps: T.mis[1] && t > W + 1.5 && t < W + 2.1 || T.mis[3] && t > W + 3.95 } },
  extra(P, t, T, b, voor) {
    if (!voor) return; const p = max(0, t - W), s = .8, y0 = MATY - 114 * s, ar = 58 * s; let x, y;
    if (p < 1.6) { const k = p / 1.6; x = -ar + 2 * ar * (k * k * (3 - 2 * k)); y = y0 - 17 + Math.abs(x) * (p < .8 ? -.12 : .06) - 9 * (1 - Math.abs(x) / ar) * 0; }
    else if (p < 2.2) { const k = (p - 1.6) / .6; x = ar * (1 - k); y = y0 - 14 + 24 * k } else if (p < 2.6) { const k = (p - 2.2) / .4; x = 0; y = y0 + 10 + (MATY - 190 * s - y0 - 10) * k } else if (p < 3.95) { const k = (p - 2.6) / 1.35; x = 0; y = MATY - 190 * s - 4 * 105 * k * (1 - k) }
    else if (T.mis[3]) { const k = min(1, (p - 3.95) / .45); x = 60 * k; y = MATY - 190 * s + (190 * s - 14) * k * k } else { x = 0; y = MATY - 190 * s }
    P.e(x, y, 14, 14, '#7a45e6'); P.e(x - 4, y - 5, 4, 3, '#cbb4ff', { plat: 1, egaal: 1 });
  } };
/* gooi de hoepel, maak een koprol eronderdoor en vang hem weer */
const rolvang = beweging({ f: [
  [0, 0, [.9, .3, 0, 0, .03, 0, 0]], [.35, .02, [.3, .3, 0, .5, .05, .9, .15]], [.7, 0, S], [1, .3, [1.5, .25, 0, 1.95, .12, 2.3, .55]], [1.3, 1.25, [2.35, .3, .25, 2.05, .1, 1.55, .8]], [1.6, 2.45, [2.3, .3, .5, 1.95, .08, 1.35, .8]], [1.9, 3.9, [1.2, .16, .5, 2.2, .07, 2.15, .55]], [2.2, 5.15, [1.25, .16, .3, 2.3, .07, 2.4, .5]], [2.45, 6.05, [1.5, .2, 0, 2.05, .09, 2.35, .5]], [2.85, T2, S], [3.3, T2, S]] });
const gooivang = maak(rolvang, .66, [[0, 'Klaar?', 'Tik om te beginnen'], [.7, 'Gooi!', 'Gooi de hoepel hoog op'], [1.6, 'Rol!', 'Rol eronderdoor'], [2.9, 'Vang!', 'Vang de hoepel']], { bil: 0,
  extra(P, t, T, b, voor) {
    if (!voor) return; const c = P.c, p = max(0, t - W), s = .66, xa = (0 - rolvang.weg / 2) * s, xb = (rolvang.weg / 2) * s, hand = MATY - 165 * s; let x, y, a = 0;
    if (p < .7) { const k = max(0, (p - .35) / .35); x = xa + 30; y = MATY - 95 * s + (hand - MATY + 95 * s) * k * k } else if (p < 2.9) { const k = (p - .7) / 2.2; x = xa + 30 + (xb - xa - 30) * k; y = hand - 4 * 105 * k * (1 - k); a = k * 9 } else if (T.mis[3]) { const k = min(1, (p - 2.9) / .4); x = xb + 50 * k; y = hand + (MATY - 40 - hand) * k * k } else { x = xb; y = hand }
    c.lineWidth = 8; c.strokeStyle = '#ff5d9b'; c.save(); c.translate(x, y - 14); c.rotate(a * .3); c.beginPath(); c.ellipse(0, 0, 14 + 26 * Math.abs(cos(a)), 40, 0, 0, 7); c.stroke(); c.restore();
  } });

export const REEKS3 = {
  borst: maak(borst, .8, [[0, 'Zwaai!', 'Zwaai je been omhoog'], [1.3, 'Trek!', 'Trek je buik naar de legger'], [2.45, 'Steun!', 'Duw je omhoog op je armen']], { toestel: brugL, blijf: 1, bil: 0, x0: 0, krom: [1, .9, 2.1] }),
  flikflak: maak(flik(), .68, [[0, 'Zit!', 'Tik en ga zitten zonder stoel'], [1.08, 'Handen!', 'Zet je handen op de mat'], [1.8, 'Landen!', 'Land op twee voeten']], { krom: [1, .95, 1.7] }),
  balkrad: maak(balkrad, .62, [[0, 'Radslag!', 'Tik om te beginnen'], [1.4, 'Strek!', 'Benen wijd en strak'], [2.65, 'Sta!', 'Zet je voeten op de balk']], { toestel: balk, op: 1, bil: 0, blijf: 1, krom: [1, 1.2, 2.2] }),
  achterover: maak(saltoAchter({ gier: ZIJ, ver: -10 }), .7, [[.6, 'Spring!', 'Spring recht omhoog'], [1.08, 'Hurk!', 'Trek je knieën op'], [1.52, 'Landen!', 'Voeten naar de mat']], {}),
  spagaat: maak(spagaat, .66, [[0, 'Ren!', 'Tik om te rennen'], [1.2, 'Spagaat!', 'Benen wijd in de lucht'], [1.74, 'Landen!', 'Zacht landen op één voet']], { bil: 0, cam: 1, krom: [1, 1, 1.7] }),
  buikdraai: maak(buikdraai, .8, [[.75, 'Zwaai!', 'Zwaai je benen naar achter'], [1.35, 'Draai!', 'Heupen tegen de legger'], [2.5, 'Steun!', 'Strek je armen']], { toestel: brugL, blijf: 1, bil: 0, x0: 0, krom: [1, 1.2, 2.3] }),
  balkstand: maak(balkstand, .62, [[0, 'Zwaai!', 'Tik en zwaai je been omhoog'], [1.8, 'Recht!', 'Maak je zo lang als een plank'], [2.9, 'Zak!', 'Rustig terug op de balk']], { toestel: balk, op: 1, bil: 0, blijf: 1, krom: [1, 1.7, 2.9] }),
  overslag: maak(overslag(), .68, [[0, 'Stap in!', 'Tik om te beginnen'], [1.12, 'Duw!', 'Duw je af met je handen'], [1.8, 'Landen!', 'Land met je armen omhoog']], { krom: [1, 1.1, 1.7] }),
  serie: maak(serie1, .62, [[0, 'Arabier!', 'Tik om te beginnen'], [1.6, 'Flikflak!', 'Meteen door naar achter'], [2.96, 'Landen!', 'Land op twee voeten']], { cam: 1, krom: [1, 1.9, 2.7] }),
  losrad: maak(los, .72, [[0, 'Stap!', 'Tik om te beginnen'], [.68, 'Zwaai!', 'Zwaai je been, zonder handen'], [1.4, 'Landen!', 'Eerst de ene voet, dan de andere']], { bil: 1, krom: [1, .6, 1.3] }),
  balkdraai: maak(balkdraai, .66, [[.35, 'Buig!', 'Buig om af te zetten'], [1.35, 'Draai!', 'Kijk naar één punt'], [2.35, 'Sta!', 'Stop precies op tijd']], { toestel: balk, op: 1, bil: 0, blijf: 1, krom: [1, 1, 2] }),
  reus: maak(reus, .6, [[.1, 'Zwaai!', 'Laat je vallen met strakke armen'], [1.32, 'Omhoog!', 'Tik als je onderaan bent'], [RZ + 1.32, 'Omhoog!', 'Nog een keer helemaal rond'], [2 * RZ, 'Stop!', 'Strek je uit bovenaan']], { toestel: brugH, blijf: 1, bil: 0, x0: 0, krom: [1, 1.4, 2.1] }),
  doorrol: maak(doorrol, .7, [[0, 'Zwaai!', 'Zwaai naar handstand'], [2.1, 'Rol!', 'Kin op je borst en rol door'], [3.35, 'Sta op!', 'Tik om te gaan staan']], { krom: [1, 1.7, 2.4] }),
  balkflik: maak(balkflik, .6, [[0, 'Zit!', 'Tik en ga zitten zonder stoel'], [1.08, 'Handen!', 'Handen op de balk'], [1.8, 'Voeten!', 'Voeten precies op de balk']], { toestel: balk, op: 1, bil: 0, blijf: 1, krom: [1, .95, 1.7] }),
  paardhalf: maak(halfpaard, .56, [[.7, 'Spring!', 'Tik op de springplank'], [1.45, 'Duw!', 'Draai half en duw je af'], [2.5, 'Landen!', 'Tik om te landen']], { toestel: paard, x0: 0, krom: [1, 1.7, 2.4] }),
  balksalto: maak(balkaf, .62, [[.6, 'Spring!', 'Spring van de balk'], [1.08, 'Hurk!', 'Trek je knieën op'], [1.52, 'Landen!', 'Voeten naar de mat']], { toestel: balk, x0: 0, op: 1 }),
  serie3: maak(serie2, .58, [[0, 'Arabier!', 'Tik om te beginnen'], [1.6, 'Flikflak!', 'Meteen door naar achter'], [3.3, 'Salto!', 'Spring hoog op'], [4.32, 'Landen!', 'Voeten naar de mat']], { cam: 1, krom: [1, 1.9, 2.7] }),
  reusaf: maak(reusAf, .56, [[.1, 'Zwaai!', 'Laat je vallen met strakke armen'], [1.32, 'Omhoog!', 'Tik als je onderaan bent'], [RZ + 1.62, 'Los!', 'Laat los en maak een salto'], [RZ + 2.6, 'Landen!', 'Voeten naar de mat']], { toestel: brugH, x0: 0, krom: [1, 1.4, 2.1] }),
  hoepel, bal: balOef, gooivang,
  strek2: maak(keten(arabier(), saltoAchter({ snel: 1, vorm: [.35, .2, 0, -.06, .02, 0, -.05], ver: 30, hoog: 132 })), .6, [[0, 'Arabier!', 'Tik om te beginnen'], [1.9, 'Spring!', 'Spring recht omhoog'], [2.36, 'Strek!', 'Blijf zo recht als een plank'], [2.85, 'Landen!', 'Voeten naar de mat']], { cam: 1, krom: [2, 2, 2.7] }),
  paardsalto: maak(saltopaard, .54, [[.7, 'Spring!', 'Tik op de springplank'], [1.45, 'Duw!', 'Duw je af op het paard'], [2.2, 'Hurk!', 'Knieën optrekken'], [2.68, 'Landen!', 'Tik om te landen']], { toestel: paard, x0: 0, krom: [1, 1.35, 1.7] }),
  schroef2: maak(keten(arabier(), saltoAchter({ snel: 1, vorm: [.35, .2, 0, -.06, .02, 0, -.05], schroef: 1, ver: 30, hoog: 140 })), .6, [[0, 'Arabier!', 'Tik om te beginnen'], [1.9, 'Spring!', 'Spring recht omhoog'], [2.36, 'Schroef!', 'Armen tegen je aan'], [2.85, 'Landen!', 'Voeten naar de mat']], { cam: 1 }),
  dubbel2: maak(dubbel, .56, [[0, 'Arabier!', 'Tik om te beginnen'], [1.9, 'Spring!', 'Zo hoog als je kunt'], [2.55, 'Nog een!', 'Klein blijven, nog een keer rond'], [3.2, 'Landen!', 'Voeten naar de mat']], { cam: 1 })
};
/* je eigen truc: zelf kiezen hoeveel salto's, hoeveel schroeven en welke houding */
export const EIGEN = { vorm: [['hurk', 'Gehurkt', HURK], ['strek', 'Gestrekt', [.35, .2, 0, -.06, .02, 0, -.05]], ['hoek', 'Gehoekt', [1.5, .2, 0, 1.75, .04, 0, .45]]], keer: [['1', 'Eén salto', 1], ['2', 'Twee salto’s', 2]], schroef: [['0', 'Zonder schroef', 0], ['1', 'Eén schroef', 1], ['2', 'Twee schroeven', 2]] };
export function eigenTruc(k = {}) {
  const kies = n => (EIGEN[n].find(q => q[0] === k[n]) || EIGEN[n][0])[2], keer = kies('keer'), schroef = kies('schroef'), b = keten(arabier(), saltoAchter({ snel: 1, vorm: kies('vorm'), keer, schroef, ver: 32, hoog: keer > 1 ? 160 : 140 })), l = .5 + .42 * keer;
  return maak(b, keer > 1 ? .56 : .6, [[0, 'Arabier!', 'Tik om te beginnen'], [1.9, 'Spring!', 'Zo hoog als je kunt'], [1.9 + l * .5, 'Truc!', 'Dit is jouw eigen truc'], [1.9 + l, 'Landen!', 'Voeten naar de mat']], { cam: 1 });
}

/* leerlijn vanaf level 21; de shows staan in spelregels.js */
export const SPRONGEN3 = [
  { id: 'borst', naam: 'Borstwaartsom', vanaf: 21 }, { id: 'flikflak', naam: 'Flikflak', vanaf: 22 }, { id: 'balkrad', naam: 'Radslag op de balk', vanaf: 24 }, { id: 'achterover', naam: 'Salto achterover', vanaf: 26 },
  { id: 'schroef', naam: 'Salto met schroef', toestel: 0, knop: 'Schroef!', wat: 'Tik voor een salto met een draai', vanaf: 28, hoog: 290, tot: T2, schroef: T2 }, { id: 'vloer', naam: 'Eigen vloeroefening', toestel: 'Vloer', vanaf: 29 }, { id: 'nk', show: 1 },
  { id: 'spagaat', naam: 'Spagaatsprong', vanaf: 32 }, { id: 'buikdraai', naam: 'Buikdraai', vanaf: 34 }, { id: 'balkstand', naam: 'Handstand op de balk', vanaf: 36 }, { id: 'overslag', naam: 'Overslag op de vloer', vanaf: 38 }, { id: 'serie', naam: 'Arabier met flikflak', vanaf: 39 }, { id: 'ek', show: 1 },
  { id: 'losrad', naam: 'Radslag zonder handen', vanaf: 42 }, { id: 'balkdraai', naam: 'Pirouette op de balk', vanaf: 44 }, { id: 'reus', naam: 'Reuzenzwaai', vanaf: 46 }, { id: 'dubbel', naam: 'Dubbele salto', toestel: 0, knop: 'Salto!', wat: 'Tik voor twee salto’s', vanaf: 48, hoog: 335, tot: 2 * T2 }, { id: 'doorrol', naam: 'Handstand en doorrollen', vanaf: 49 }, { id: 'wk', show: 1 },
  { id: 'balkflik', naam: 'Flikflak op de balk', vanaf: 52 }, { id: 'paardhalf', naam: 'Overslag met halve draai', vanaf: 54 }, { id: 'balksalto', naam: 'Salto van de balk', vanaf: 56 }, { id: 'serie3', naam: 'Arabier, flikflak en salto', vanaf: 58 }, { id: 'reusaf', naam: 'Reuzenzwaai met salto', vanaf: 59 }, { id: 'spelen', show: 1 },
  { id: 'lint', naam: 'Dansen met het lint', toestel: 'Lint', vanaf: 62 }, { id: 'hoepel', naam: 'Hoepel', vanaf: 64 }, { id: 'bal', naam: 'Turnen met de bal', vanaf: 66 }, { id: 'zweef', naam: 'Zweefstand', toestel: 'Zweef', vanaf: 68 }, { id: 'gooivang', naam: 'Gooien, rollen en vangen', vanaf: 69 }, { id: 'gala', show: 1 },
  { id: 'strek2', naam: 'Gestrekte salto', vanaf: 72 }, { id: 'paardsalto', naam: 'Salto over het paard', vanaf: 74 }, { id: 'schroef2', naam: 'Schroefsalto achterover', vanaf: 76 }, { id: 'dubbel2', naam: 'Dubbele salto achterover', vanaf: 78 }, { id: 'eigen', naam: 'Je eigen truc', vanaf: 79 }, { id: 'finale', show: 1 }
];
