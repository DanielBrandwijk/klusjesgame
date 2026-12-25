// Het slaapscherm: de speeltijd is op, dus het poppetje ligt in bed. Hier telt de tijd niet door.
import { K, STIJL, rh, pen, laag, donker, licht, figuur } from './figuur.js';

const { sin, PI } = Math;
const TEKST = { tijd: 'De speeltijd van vandaag is op.', laat: 'Het is al laat.' };

export function slapen({ kid, look, reden, tip, toon, voor, zetKnoppen, klaar }) {
  let t = 0;
  // een eigen, rustig wijsje
  const wijsje = () => [523, 440, 392, 440, 349, 330, 262].forEach((f, i) => toon(f, 0.7, i * 0.42, 'sine'));
  return {
    slaap: true, over: 0, fase: 'slaap',
    begin() { t = 0; tip('Slaap lekker!'); wijsje(); voor('Slaap lekker!', TEKST[reden()], 'Morgen mag je weer spelen.'); zetKnoppen([['Welterusten', klaar, false, innerHeight < 480 ? '' : 'groot']]); },
    upd(dt) { t += dt; },
    down() {}, move() {}, up() {}, toets() {},
    draw(c, W, H) {
      const s = H / 700, vb = W / s, l = -vb / 2, P = pen(c), k = kid(), paleis = k.wereld === 'paleis', L = look();
      const deken = paleis ? L.jurk || K.rood : L.shirt || K.shirt, B = H < 480 ? 548 : 590, RY = 292, S = Math.min(1.5, vb / 232); // B = vloer onder het bed, RY = midden van het raam
      c.save(); c.scale(s, s); c.translate(vb / 2, 0);
      laag(c, 'slaap', [vb.toFixed(0), k.wereld, deken].join(), l, 0, vb, 700, (P) => {
        P.v(rh(l, 0, vb, 560), paleis ? '#3b2f7d' : '#1f3a6e', { plat: 1 });
        for (let x = l; x < -l; x += 46) P.v(rh(x, 0, 23, 560), paleis ? '#43368a' : '#24427b', { plat: 1, egaal: 1 });
        P.v(rh(l, 556, vb, 144), '#5a3f6e', { plat: 1 }); P.v(rh(l, 548, vb, 14), paleis ? '#6a57b8' : '#345a9c', { plat: 1 });
        // raam met maan en sterren
        P.v(rh(-92, RY - 98, 184, 196, 18), paleis ? K.goud : '#c9d3ea'); P.v(rh(-80, RY - 86, 160, 172, 10), '#141a4d', { plat: 1 });
        P.e(38, RY - 40, 25, 25, '#fff3bf', { plat: 1, egaal: 1 }); P.e(28, RY - 48, 22, 22, '#141a4d', { plat: 1, egaal: 1 });
        for (const [x, y, r] of [[-56, -52, 5], [-22, -14, 4], [-50, 34, 4], [18, 48, 5], [56, 20, 4], [-18, -64, 3]]) P.ster(x, RY + y, r, '#ffffff', { plat: 1 });
        P.b([[0, RY - 86], [0, RY + 86]], 6, paleis ? K.goud : '#c9d3ea', { plat: 1 }); P.b([[-80, RY], [80, RY]], 6, paleis ? K.goud : '#c9d3ea', { plat: 1 });
        P.e(0, 632, Math.min(150, vb * 0.44), 30, paleis ? '#8a55d6' : '#2f7d4a', { plat: 1 });
      });
      P.gloed(20, RY, 230, '#cfd8ff', 0.28);
      // sterren in het raam knipperen zacht
      for (const [i, [x, y]] of [[-56, -52], [-50, 34], [56, 20]].entries()) { c.globalAlpha = 0.35 + 0.35 * sin(t * 1.3 + i * 2); P.gloed(x, RY + y, 20, '#ffffff', 0.9); c.globalAlpha = 1; }
      // bed, met het poppetje onder de deken
      const hout = paleis ? K.goud : K.hout;
      P.grond(0, B, 110 * S, 10);
      c.save(); c.translate(0, B); c.scale(S, S);
      P.v('M -104 0 L -104 -100 Q -104 -126 -92 -126 Q -80 -126 -80 -100 L -80 0 Z', hout); P.v(rh(84, -74, 18, 74, 8), hout);
      if (paleis) P.e(-92, -128, 8, 8, K.rood); else P.ster(-92, -128, 9, K.goud);
      P.v(rh(-88, -46, 178, 32, 8), '#ffffff'); P.v(rh(-82, -68, 52, 28, 13), licht(deken, 0.75));
      c.save(); c.beginPath(); c.rect(-120, -170, 100, 200); c.clip(); // de rest ligt onder de deken
      figuur(c, -14, 1 + sin(t * 1.6) * 0.8, 0.95, { look: { ...L, kroon: 0, cape: 0, stok: 0, hoed: 0 }, houding: { rot: -PI / 2, dicht: 1, smal: 1, a: [0.1, 0.1, -0.1, -0.1] } }); c.restore();
      const adem = sin(t * 1.6) * 1.6;
      P.v(`M -30 -62 Q -28 ${-76 - adem} -16 ${-77 - adem} L 70 ${-75 - adem * 0.5} Q 88 -74 88 -58 L 88 -18 Q 74 -10 60 -17 Q 44 -9 30 -17 Q 14 -9 0 -17 Q -16 -9 -30 -17 Z`, deken);
      P.v(rh(-33, -78 - adem, 20, 64 + adem, 9), licht(deken, 0.55)); for (let i = 0; i < 4; i++) P.ster(4 + i * 23, -42 + (i % 2) * 8, 6, licht(deken, 0.35), { plat: 1 });
      c.restore();
      // wat er naast het bed staat
      const x = 104 * S + 26; if (vb / 2 > x + 8) { if (paleis) { P.v(rh(x - 22, B - 46, 44, 46, 6), donker(K.goud, 0.15)); P.v(`M ${x - 14} ${B - 46} L ${x - 17} ${B - 64} L ${x - 8} ${B - 56} L ${x} ${B - 69} L ${x + 8} ${B - 56} L ${x + 17} ${B - 64} L ${x + 14} ${B - 46} Z`, K.goud); } else { P.e(x, B - 14, 15, 15, '#ffffff'); P.e(x, B - 14, 5.5, 5.5, K.ink, { plat: 1 }); } }
      c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '800 28px "Baloo 2",sans-serif';
      for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; c.globalAlpha = (1 - q) * 0.9; c.fillText('z', (-58 + q * 44) * S, B - (92 + q * 52) * S); } c.globalAlpha = 1;
      c.font = '800 25px "Baloo 2",sans-serif'; c.fillText(TEKST[reden()], 0, 142, vb * 0.92); c.font = '700 20px "Baloo 2",sans-serif'; c.fillText('Morgen mag je weer spelen.', 0, 172, vb * 0.92);
      c.restore();
    }
  };
}
