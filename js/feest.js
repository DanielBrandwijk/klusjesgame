// Het feest als de kinderen samen het weekdoel halen. Elke week een ander thema. Werkt in de app en in het spel.
import { figuur, uiterlijk, pen, wisHouding } from './figuur.js';
const { sin, cos, abs, min, max, random, floor, PI } = Math;
export const THEMAS = ['Discofeest', 'Strandfeest', 'Winterfeest', 'Junglefeest', 'Ruimtefeest', 'Circusfeest'];
export const thema = (nr) => THEMAS[(nr - 1) % THEMAS.length];
const KLEUR = ['#ffc533', '#e23a78', '#2f9be8', '#55c96b', '#b48cff', '#ff7a3d'];
const plat = { plat: 1, egaal: 1 };
const verloop = (c, w, h, ...k) => { const g = c.createLinearGradient(0, 0, 0, h); k.forEach((x, i) => g.addColorStop(i / (k.length - 1), x)); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const vloer = (c, w, y, h, a, b) => { const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y, w, h - y); };

// achtergronden: w = breedte, 640 hoog, vloer begint op 430
const DECOR = [
  (P, c, w, t) => {
    verloop(c, w, 430, '#2a1458', '#6b2f9e'); vloer(c, w, 430, 640, '#3b1d6e', '#22104a');
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const y0 = 430 + r * r * 13 + r * 13, y1 = 430 + (r + 1) ** 2 * 13 + (r + 1) * 13, f = (y) => 1 + (y - 430) / 260, x = (n, y) => w / 2 + (n - 4) * w / 7 * f(y); c.globalAlpha = 0.75; P.v(`M ${x(i, y0)} ${y0} L ${x(i + 1, y0)} ${y0} L ${x(i + 1, y1)} ${y1} L ${x(i, y1)} ${y1} Z`, KLEUR[(i * 5 + r * 3 + floor(t)) % 6], plat); c.globalAlpha = 1; }
    for (let i = 0; i < 4; i++) { const x = w * (i + 0.5) / 4, z = sin(t * 0.8 + i * 2) * 90; c.globalAlpha = 0.2; P.v(`M ${x - 4} 0 L ${x + 4} 0 L ${x + z + 55} 470 L ${x + z - 55} 470 Z`, KLEUR[i], plat); c.globalAlpha = 1; }
    P.b([[w / 2, 0], [w / 2, 138]], 3, '#d9c7e6', { plat: 1 }); P.e(w / 2, 170, 34, 34, '#c9d3ea', { plat: 1 });
    for (let r = -2; r < 3; r++) for (let i = -2; i < 3; i++) if (r * r + i * i < 7) P.e(w / 2 + i * 12 * cos(r * 0.35), 170 + r * 12, 4.5, 4.5, (i + r + floor(t * 2)) % 3 ? '#ffffff' : KLEUR[abs(i * 2 + r) % 6], plat);
  },
  (P, c, w, t) => {
    verloop(c, w, 430, '#ff9a6b', '#ffd98f'); P.e(w / 2, 320, 62, 62, '#fff0b8', plat); c.fillStyle = '#2f9be8'; c.fillRect(0, 340, w, 100);
    for (let i = 0; i < 5; i++) P.b([[w * (i / 4) - 20 + sin(t * 0.8 + i) * 8, 356 + i % 3 * 20], [w * (i / 4) + 22 + sin(t * 0.8 + i) * 8, 356 + i % 3 * 20]], 3, '#bfe9ff', { plat: 1 });
    vloer(c, w, 430, 640, '#ffe2a6', '#f0bd72');
    for (const [x, e] of [[14, 1], [w - 14, -1]]) { P.b([[x, 450], [x + e * 10, 330], [x + e * 26, 230]], 13, '#a8683a', { plat: 1 }); for (let a = 0; a < 6; a++) { const q = -2.9 + a * 0.56 + sin(t * 0.8) * 0.04; P.e(x + e * 26 + cos(q) * 36, 226 + sin(q) * 28, 40, 9, a % 2 ? '#2fa85a' : '#55c96b', { ...plat, rot: q }); } }
  },
  (P, c, w, t) => {
    verloop(c, w, 430, '#1d3f7a', '#8cc4ee'); for (let i = 0; i < 3; i++) P.v(`M ${w * (i - 0.4) / 2} 432 L ${w * (i + 0.05) / 2} ${280 + i % 2 * 40} L ${w * (i + 0.6) / 2} 432 Z`, i % 2 ? '#cfe6f7' : '#e6f3fc', plat);
    vloer(c, w, 430, 640, '#ffffff', '#c7e2f5');
    for (const x of [w * 0.09, w * 0.92]) { P.b([[x, 440], [x, 410]], 9, '#8a5a34', { plat: 1 }); for (let i = 0; i < 3; i++) P.v(`M ${x - 40 + i * 9} ${418 - i * 32} L ${x} ${358 - i * 32} L ${x + 40 - i * 9} ${418 - i * 32} Z`, i % 2 ? '#2f8f5b' : '#256f49', plat); P.ster(x, 290, 10, '#ffc533', plat); }
    for (let i = 0; i < 34; i++) P.e((i * 71 + sin(t * 0.5 + i) * 12) % w, (i * 53 + t * 26 * (1 + i % 3 * 0.3)) % 640, 2 + i % 3, 2 + i % 3, '#ffffff', plat);
  },
  (P, c, w, t) => {
    verloop(c, w, 430, '#0f5a45', '#6cc07a'); vloer(c, w, 430, 640, '#7a5a34', '#5a3f22');
    for (let i = 0; i < 7; i++) P.e(w * i / 6, 415 + i % 2 * 14, 50, 44, i % 2 ? '#1f7f4a' : '#2f9b57', plat);
    for (let i = 0; i < 5; i++) { const x = w * (i + 0.5) / 5, z = sin(t * 0.7 + i) * 7, l = 120 + i % 3 * 50; P.b([[x, 0], [x + z / 2, l / 2], [x + z, l]], 5, '#2b7d43', { plat: 1 }); for (let a = 1; a < 5; a++) P.e(x + z * a / 5 + (a % 2 ? 9 : -9), l * a / 5, 11, 5, '#55c96b', { ...plat, rot: a % 2 ? 0.5 : -0.5 }); }
    for (const [x, k] of [[w * 0.16, '#e23a78'], [w * 0.84, '#2f9be8']]) { const y = 236 + sin(t * 2 + x) * 5; P.e(x, y, 15, 21, k, { plat: 1 }); P.e(x, y - 22, 11, 11, k, { plat: 1 }); P.e(x + 3, y - 24, 3.5, 3.5, '#fff', plat); P.e(x + 4, y - 24, 1.7, 1.7, '#34204a', plat); P.v(`M ${x + 9} ${y - 25} L ${x + 20} ${y - 19} L ${x + 9} ${y - 16} Z`, '#ffc533', plat); P.b([[x - 34, y + 22], [x + 34, y + 22]], 6, '#8a5a34', { plat: 1 }); }
  },
  (P, c, w, t) => {
    verloop(c, w, 640, '#0d0b2e', '#3a2378'); for (let i = 0; i < 46; i++) { c.globalAlpha = 0.5 + 0.5 * sin(t * 1.5 + i * 1.7); P.e((i * 67) % w, (i * 41) % 420, 1.2 + i % 3 * 0.6, 1.2 + i % 3 * 0.6, '#fff', plat); } c.globalAlpha = 1;
    P.e(w * 0.2, 130, 30, 30, '#ff9a6b', { plat: 1 }); P.b([[w * 0.2 - 46, 140], [w * 0.2 + 46, 120]], 5, '#ffd98f', { plat: 1 }); P.e(w * 0.84, 210, 19, 19, '#7fd4fb', { plat: 1 });
    vloer(c, w, 430, 640, '#c3bcd9', '#8a82a8'); for (let i = 0; i < 6; i++) P.e(w * (i * 0.37 % 1), 452 + i * 30, 26 + i % 3 * 8, 7 + i % 2 * 2, '#9d95bb', plat);
    const y = 300 - (t * 30) % 420, x = w * 0.55; P.v(`M ${x - 11} ${y + 26} Q ${x - 14} ${y - 12} ${x} ${y - 32} Q ${x + 14} ${y - 12} ${x + 11} ${y + 26} Z`, '#ffffff', { plat: 1 }); P.e(x, y - 6, 5, 5, '#2f9be8', plat); P.v(`M ${x - 7} ${y + 27} L ${x} ${y + 44 + sin(t * 20) * 5} L ${x + 7} ${y + 27} Z`, '#ff7a3d', plat);
  },
  (P, c, w, t) => {
    c.fillStyle = '#fff3dc'; c.fillRect(0, 0, w, 430); for (let i = -6; i < 7; i += 2) P.v(`M ${w / 2} -30 L ${w / 2 + i * w / 8} 430 L ${w / 2 + (i + 1) * w / 8} 430 Z`, '#e2384d', plat);
    vloer(c, w, 430, 640, '#e8b46a', '#c98c46'); for (let i = 0; i < 6; i++) P.v(`M ${w * i / 6} 412 L ${w * (i + 1) / 6} 412 L ${w * (i + 1) / 6} 442 L ${w * i / 6} 442 Z`, i % 2 ? '#2f9be8' : '#ffc533', { plat: 1 });
    for (let i = 0; i < 7; i++) { c.globalAlpha = (i + floor(t * 2)) % 2 ? 1 : 0.45; P.e(w * (i + 0.5) / 7, 427, 5, 5, '#ffffff', plat); } c.globalAlpha = 1;
  }
];
// dansjes: f = plaats in de maat (2π per tel). Geeft houding, sprong (hoogte) en draai.
const plie = (d) => [d, -2 * d, -d, 2 * d], zak = (d) => 70 * (1 - cos(d));
const DANS = [
  (f) => { const d = 0.28 + 0.22 * cos(f * 2), s = sin(f); return { h: { a: [2.5 + s * 0.4, 0.3, -2.5 + s * 0.4, -0.3], b: plie(d), zwaai: s * 0.16, blij: 1 }, y: zak(d) }; },
  (f) => { const u = abs(sin(f)); return { h: { a: [2.3 + u * 0.5, 0.2, -2.3 - u * 0.5, -0.2], b: u > 0.25 ? [0.3 * u, 0, -0.3 * u, 0] : [0.05, 0, -0.05, 0], blij: 1 }, y: -44 * u }; },
  (f) => { const s = sin(f), d = 0.2 + 0.16 * cos(f * 2); return { h: { a: [1.57 + s * 0.45, s * 0.7, -1.57 + s * 0.45, s * 0.7], b: plie(d), zwaai: s * 0.1, blij: 1 }, y: zak(d) }; },
  (f) => { const r = sin(f) > 0, d = 0.24 + 0.18 * cos(f * 2); return { h: { a: r ? [2.35, 0.05, -0.85, 1.5] : [0.85, -1.5, -2.35, -0.05], b: plie(d), zwaai: r ? 0.1 : -0.1, blij: 1 }, y: zak(d) }; },
  (f) => { const s = sin(f); return { h: { a: [1.4, 0.2, -1.4, -0.2], b: [max(0, s) * 0.95, 0, min(0, s) * 0.95, 0], zwaai: s * 0.12, blij: 1 }, y: 0 }; },
  (f) => { const k = cos(f), d = 0.1; return { h: { a: [1.9, 0.5, -1.9, -0.5], b: plie(d), blij: 1 }, y: zak(d), kijk: k < 0 ? min(-0.12, k) : max(0.12, k) }; }
];

// Eén stilstaand plaatje van een feest, voor het fotoalbum.
export function prent(c, breed, hoog, kids, nr) {
  const z = hoog / 420, w = breed / z, P = pen(c); c.save(); c.beginPath(); c.rect(0, 0, breed, hoog); c.clip(); c.scale(z, z); c.translate(0, -170); DECOR[(nr - 1) % DECOR.length](P, c, w, 2.2);
  const s = min(1.45, w / 200); kids.forEach((k, i) => { const d = DANS[(i * 2 + nr) % DANS.length](0.8 + i), x = w * (i + 0.5) / kids.length + (kids.length === 2 ? (i ? -10 : 10) : 0); P.grond(x, 540, 40 * s, 9); figuur(c, x, 540 + d.y * s, s, { look: uiterlijk(k.wereld, k.inrichting), houding: d.h, kijk: d.kijk < 0 ? -1 : 1 }); });
  c.restore();
}

export function feest(kids, nr, geluid = () => {}) {
  if (document.getElementById('feest')) return;
  const el = document.createElement('div'); el.id = 'feest'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', thema(nr));
  el.innerHTML = `<style>#feest{position:fixed;inset:0;z-index:20;background:#22104a;color:#fff;overflow:hidden}#feest canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation}
    #feest header{position:absolute;inset:calc(14px + env(safe-area-inset-top)) 16px auto;text-align:center;pointer-events:none}#feest h1{margin:0 auto;width:fit-content;padding:4px 22px;font-size:32px;line-height:1.2;font-weight:800;color:#34204a;background:#fff;border-radius:26px}#feest p{margin:8px auto 0;width:fit-content;max-width:100%;padding:4px 16px;font-weight:700;background:#34204acc;border-radius:18px}
    #feest footer{position:absolute;inset:auto 16px calc(18px + env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center}#feest button{flex:1;max-width:200px;min-height:60px;padding:4px 10px;font:inherit;font-size:20px;font-weight:800;color:#34204a;background:#fff;border:0;border-radius:30px;cursor:pointer}#feest .geel{background:linear-gradient(#ffdc6e,#ffb91f);box-shadow:0 4px 0 #c98a00}</style>
    <canvas aria-hidden="true"></canvas><header><h1>${thema(nr)}</h1><p>Samen gehaald!</p></header><footer><button class="geel" data-d>Dansje</button><button class="geel" data-c>Confetti</button><button data-s>Stop</button></footer>`;
  document.body.append(el);
  const doek = el.querySelector('canvas'), c = doek.getContext('2d'), P = pen(c), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, terug = document.activeElement;
  const wie = kids.map((k, i) => ({ look: uiterlijk(k.wereld, k.inrichting), dans: i * 2, id: 'feest' + i })), snippers = [];
  let W = 0, H = 0, z = 1, w = 300, lus = 0, start = performance.now(), vorig = start, tel = -1;
  const maat = () => { const d = min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; doek.width = W * d; doek.height = H * d; z = H * d / 640; w = doek.width / z; };
  const strooi = (x, y, n = 40) => { for (let i = 0; i < n && snippers.length < 400; i++) { const a = random() * 2 * PI, v = 60 + random() * 190; snippers.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - 150, r: random() * 6, k: KLEUR[i % 6], t: 0 }); } };
  const plek = (i) => w * (i + 0.5) / wie.length + (wie.length === 2 ? (i ? -1 : 1) * min(12, w * 0.03) : 0);
  const teken = (nu) => {
    const dt = min(0.05, (nu - vorig) / 1000), t = rustig ? 0 : (nu - start) / 1000; vorig = nu;
    c.setTransform(z, 0, 0, z, 0, 0); DECOR[(nr - 1) % DECOR.length](P, c, w, t);
    for (let i = 0; i < 9; i++) { const x = w * i / 8, y = 96 + sin(i / 8 * PI) * 22; P.v(`M ${x - 13} ${y} L ${x + 13} ${y} L ${x} ${y + 24} Z`, KLEUR[i % 6], plat); }
    const s = min(1.45, w / 215);
    wie.forEach((q, i) => { const d = DANS[q.dans % DANS.length](rustig ? 0.8 : t * PI * 2 * 0.95 + i * 0.35), x = plek(i), y = 520; P.grond(x, y, 40 * s, 9); figuur(c, x, y + d.y * s, s, { id: q.id, look: q.look, houding: d.h, kijk: d.kijk }); });
    for (const q of snippers) { q.t += dt; q.vy += 300 * dt; q.vx *= 0.985; q.vy = min(q.vy, 130); q.x += q.vx * dt; q.y += q.vy * dt; c.save(); c.translate(q.x, q.y); c.rotate(q.r + q.t * 5); c.fillStyle = q.k; c.fillRect(-5, -3, 10, 6 * abs(cos(q.t * 6)) + 1); c.restore(); }
    for (let i = snippers.length; i--;) if (snippers[i].y > 660) snippers.splice(i, 1);
    const m = floor((nu - start) / 263); if (m !== tel) { tel = m; const L = [523, 0, 659, 784, 0, 659, 587, 0, 698, 0, 880, 784, 0, 587, 494, 0]; if (L[m % 16]) geluid(L[m % 16], 0.16); if (m % 4 === 0) geluid(131, 0.2); }
    lus = requestAnimationFrame(teken);
  };
  const stop = () => { cancelAnimationFrame(lus); removeEventListener('resize', maat); removeEventListener('keydown', toets); wie.forEach((q) => wisHouding(q.id)); el.remove(); if (terug && terug.isConnected) terug.focus(); };
  const toets = (e) => { if (e.key === 'Escape') stop(); };
  doek.addEventListener('pointerdown', (e) => { const x = e.clientX / W * w, y = e.clientY / H * 640, i = wie.findIndex((_, n) => abs(x - plek(n)) < 55 && y > 300 && y < 540); if (i >= 0) { wie[i].dans++; geluid(784, 0.15); } else strooi(x, y, 24); });
  el.querySelector('[data-d]').onclick = () => { wie.forEach((q) => q.dans++); geluid(784, 0.15); };
  el.querySelector('[data-c]').onclick = () => { strooi(w * 0.25, 220); strooi(w * 0.75, 220); geluid(1047, 0.2); };
  el.querySelector('[data-s]').onclick = stop;
  addEventListener('resize', maat); addEventListener('keydown', toets); maat(); strooi(w / 2, 180, 70); el.querySelector('[data-d]').focus({ preventScroll: true }); lus = requestAnimationFrame(teken);
}
