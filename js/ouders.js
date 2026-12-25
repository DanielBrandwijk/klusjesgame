// Papa en mama doen mee: hun poppetje, hun eerste taken en hun plek op de tribune.
import { K, rh, figuur, donker } from './figuur.js';

const { sin, abs } = Math;
export const HAAR = [['bruin', 'Bruin', '#80441f'], ['donker', 'Donker', '#34204a'], ['blond', 'Blond', '#e2b04a'], ['rood', 'Rood', '#c4522a'], ['grijs', 'Grijs', '#a9a4b5']];
export const KAPSEL = [['kort', 'Kort'], ['krul', 'Krullen'], ['lang', 'Lang'], ['staart', 'Staart'], ['knot', 'Knot'], ['kaal', 'Kaal']];
export const HUID = [['licht', 'Licht', K.huid], ['bruin', 'Bruin', K.huid2], ['donker', 'Donkerbruin', '#8a5a3c']];
export const TRUI = [['blauw', 'Blauw', '#2f6fd0'], ['rood', 'Rood', '#d3273e'], ['groen', 'Groen', '#14806a'], ['paars', 'Paars', '#7a45e6'], ['geel', 'Geel', '#f7c81e'], ['roze', 'Roze', '#e8336f']];
export const EXTRA = [['', 'Niets'], ['bril', 'Bril'], ['baard', 'Baard'], ['brilbaard', 'Bril en baard']];
const kleur = (l, id) => (l.find((x) => x[0] === id) || l[0])[2];

export function ouderLook(u = {}) {
  const k = u.kapsel || 'kort', e = u.extra || '';
  return { huid: kleur(HUID, u.huid), haar: kleur(HAAR, u.haar), kapsel: k === 'krul' ? 'kort' : k, krul: k === 'krul', shirt: kleur(TRUI, u.trui), lang: 1, broek: '#24407c', schoen: '#34204a', bril: e.startsWith('bril'), baard: e.endsWith('baard') };
}

// De eerste taken. Ouders passen ze daarna zelf aan.
export const STARTTAKEN = [
  { naam: 'Bed opmaken', plaatje: 'bed', soort: 'dag' },
  { naam: 'Telefoon weg tijdens het eten', plaatje: 'telefoon', soort: 'dag' },
  { naam: 'Voorlezen voor het slapen', plaatje: 'huiswerk', soort: 'dag' },
  { naam: 'Samen een spelletje doen', plaatje: 'dobbel', soort: 'week' }
];

// Wie de eigen taken van vandaag af heeft, zit op de tribune. Anders staat er een lege stoel met de naam erop.
// y = bovenkant van het hek; alles eronder blijft verborgen. x = afstand tot het midden.
export function tribune(c, P, ouders, { vb, y, x: xx = vb / 2 - 48, maat = 1, t = 0, blij = false }) {
  ouders.filter((o) => o.mee).slice(0, 2).forEach((o, i) => {
    const x = 0, z = sin(t * (blij ? 9 : 3) + i * 1.7);
    c.save(); c.translate((i ? 1 : -1) * xx, y * (1 - maat)); c.scale(maat, maat);
    c.save(); c.beginPath(); c.rect(x - 70, y - 190, 140, 190); c.clip();
    P.v(`M ${x - 27} ${y + 10} L ${x - 27} ${y - 38} Q ${x - 27} ${y - 60} ${x} ${y - 60} Q ${x + 27} ${y - 60} ${x + 27} ${y - 38} L ${x + 27} ${y + 10} Z`, '#8f1746'); P.v(rh(x - 20, y - 48, 40, 60, 10), K.rood, { plat: 1 });
    if (o.klaar) figuur(c, x, y + 38 - (blij ? abs(z) * 9 : 0), 1.12, { id: 'ouder' + o.id, look: ouderLook(o.uiterlijk), kijk: i ? -1 : 1, houding: { blij: 1, a: blij ? [2.5 + z * 0.15, 0.25, -2.5 + z * 0.15, -0.25] : [0.75 + z * 0.1, 1.15 + z * 0.12, -0.35, -0.3] } });
    else P.ster(x, y - 24, 9, K.goud, { plat: 1 });
    c.restore();
    P.v(rh(x - 40, y - 1, 80, 22, 8), o.klaar ? K.goud : '#ffffff'); c.fillStyle = donker(K.ink, 0.1); c.textAlign = 'center'; c.font = '800 16px "Baloo 2",sans-serif'; c.fillText(o.naam, x, y + 15, 72); c.restore();
  });
}
