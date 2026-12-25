// Spelregels van de werelden: wat er te kiezen is, wat open gaat en hoeveel stof er ligt. Zonder scherm, dus goed te testen.

import { CATALOGUS3 } from './catalogus3.js';

// Punten die nodig zijn voor keuze nummer nr: per 50 in hoofdstuk 1 (30 keuzes), per 100 in hoofdstuk 2 (30 keuzes),
// daarna 3 keuzes per level van 500 punten. Staat ook in kg_kies.
export const puntenVoor = (nr) => (nr <= 30 ? nr * 50 : nr <= 60 ? 1500 + (nr - 30) * 100 : 4500 + Math.ceil(((nr - 60) * 500) / 3));
export const keuzesBij = (punten) => (punten < 1500 ? Math.floor(punten / 50) : punten < 4500 ? 30 + Math.floor((punten - 1500) / 100) : 60 + Math.floor(((punten - 4500) * 3) / 500));

// slot = er kan er één tegelijk aan; 'ding' staat er gewoon bij; 'training' werkt altijd.
// vanaf = level, na = pas nadat dat andere ding gekozen is.
export const CATALOGUS = {
  paleis: [
    { id: 'kat', slot: 'ding', naam: 'Een kat' },
    { id: 'jurk-roze', slot: 'jurk', naam: 'Roze jurk' },
    { id: 'behang-paars', slot: 'behang', naam: 'Paars behang' },
    { id: 'spiegel', slot: 'ding', naam: 'Gouden spiegel' },
    { id: 'vloer-lila', slot: 'vloer', naam: 'Lila tegels' },
    { id: 'pak-blauw', slot: 'pak', naam: 'Blauw turnpakje' },
    { id: 'troon', slot: 'ding', naam: 'Een troon' },
    { id: 'jurk-groen', slot: 'jurk', naam: 'Groene jurk' },
    { id: 'plant', slot: 'ding', naam: 'Grote plant' },
    { id: 'zaal-roze', slot: 'zaal', naam: 'Roze turnzaal' },
    { id: 'beer', slot: 'ding', naam: 'Knuffelbeer' },
    { id: 'behang-mint', slot: 'behang', naam: 'Mintgroen behang' },
    { id: 'hond', slot: 'ding', naam: 'Een hond', vanaf: 2 },
    { id: 'kroon-bloem', slot: 'kroon', naam: 'Bloemenkroon', vanaf: 2 },
    { id: 'jurk-blauw', slot: 'jurk', naam: 'Blauwe jurk', vanaf: 2 },
    { id: 'bloemen', slot: 'ding', naam: 'Vaas met bloemen', vanaf: 2 },
    { id: 'vloer-paars', slot: 'vloer', naam: 'Paarse vloer', vanaf: 2 },
    { id: 'pak-paars', slot: 'pak', naam: 'Paars turnpakje', vanaf: 2 },
    { id: 'piano', slot: 'ding', naam: 'Een piano', vanaf: 3 },
    { id: 'behang-geel', slot: 'behang', naam: 'Geel behang', vanaf: 3 },
    { id: 'konijn', slot: 'ding', naam: 'Een konijn', vanaf: 3 },
    { id: 'boekenkast', slot: 'ding', naam: 'Boekenkast', vanaf: 4 },
    { id: 'zaal-blauw', slot: 'zaal', naam: 'Blauwe turnzaal', vanaf: 4 },
    { id: 'vloer-mint', slot: 'vloer', naam: 'Mintgroene tegels', vanaf: 4 },
    { id: 'hobbelpaard', slot: 'ding', naam: 'Hobbelpaard', vanaf: 5 },
    { id: 'jurk-goud', slot: 'jurk', naam: 'Gouden jurk', vanaf: 5 },
    { id: 'behang-blauw', slot: 'behang', naam: 'Blauw behang', vanaf: 5 },
    { id: 'lamp', slot: 'ding', naam: 'Sterrenlamp', vanaf: 6 },
    { id: 'pak-goud', slot: 'pak', naam: 'Gouden turnpakje', vanaf: 7 },
    { id: 'kroon-diamant', slot: 'kroon', naam: 'Diamanten kroon', vanaf: 8 },
    /* hoofdstuk 2 */
    { id: 'rozen', slot: 'ding', naam: 'Rozenstruik', vanaf: 11 },
    { id: 'jurk-rood', slot: 'jurk', naam: 'Rode jurk', vanaf: 11 },
    { id: 'fontein', slot: 'ding', naam: 'Een fontein', vanaf: 11 },
    { id: 'haar-blond', slot: 'haar', naam: 'Blond haar', vanaf: 11 },
    { id: 'pak-groen', slot: 'pak', naam: 'Groen turnpakje', vanaf: 11 },
    { id: 'vlinders', slot: 'ding', naam: 'Vlinders', vanaf: 11 },
    { id: 'zonnebloemen', slot: 'ding', naam: 'Zonnebloemen', vanaf: 11 },
    { id: 'egel', slot: 'ding', naam: 'Een egel', vanaf: 11 },
    { id: 'schommel', slot: 'ding', naam: 'Een schommel', vanaf: 12 },
    { id: 'haar-rood', slot: 'haar', naam: 'Rood haar', vanaf: 12 },
    { id: 'behang-koraal', slot: 'behang', naam: 'Koraal behang', vanaf: 12 },
    { id: 'zaal-paars', slot: 'zaal', naam: 'Paarse turnzaal', vanaf: 12 },
    { id: 'zadel-roze', slot: 'zadel', naam: 'Roze zadel', vanaf: 13 },
    { id: 'manen-roze', slot: 'manen', naam: 'Roze manen', vanaf: 13 },
    { id: 'veulen', slot: 'ding', naam: 'Een veulen', vanaf: 13 },
    { id: 'zadel-blauw', slot: 'zadel', naam: 'Blauw zadel', vanaf: 13 },
    { id: 'kroon-ster', slot: 'kroon', naam: 'Sterrenkroon', vanaf: 14 },
    { id: 'vloer-roze', slot: 'vloer', naam: 'Roze tegels', vanaf: 14 },
    { id: 'jurk-nacht', slot: 'jurk', naam: 'Nachtblauwe jurk', vanaf: 14 },
    { id: 'wereldbol', slot: 'ding', naam: 'Een wereldbol', vanaf: 15 },
    { id: 'planeten', slot: 'ding', naam: 'Planeten', vanaf: 15 },
    { id: 'haar-zwart', slot: 'haar', naam: 'Zwart haar', vanaf: 15 },
    { id: 'uil', slot: 'ding', naam: 'Een uil', vanaf: 15 },
    { id: 'zadel-goud', slot: 'zadel', naam: 'Gouden zadel', vanaf: 16 },
    { id: 'zaal-groen', slot: 'zaal', naam: 'Groene turnzaal', vanaf: 16 },
    { id: 'kaptafel', slot: 'ding', naam: 'Kaptafel', vanaf: 17 },
    { id: 'manen-regenboog', slot: 'manen', naam: 'Regenboogmanen', vanaf: 17 },
    { id: 'pak-zilver', slot: 'pak', naam: 'Zilveren turnpakje', vanaf: 17 },
    { id: 'jurk-zilver', slot: 'jurk', naam: 'Zilveren jurk', vanaf: 18 },
    { id: 'kroon-robijn', slot: 'kroon', naam: 'Robijnen kroon', vanaf: 18 }
  ],
  voetbal: [
    { id: 'schoen-rood', slot: 'schoen', naam: 'Rode schoenen' },
    { id: 'vlaggen', slot: 'ding', naam: 'Vlaggetjes' },
    { id: 'schot-1', slot: 'training', naam: 'Harder schieten' },
    { id: 'bal-oranje', slot: 'bal', naam: 'Oranje bal' },
    { id: 'haar-krul', slot: 'haar', naam: 'Krullen' },
    { id: 'controle-1', slot: 'training', naam: 'Beter dribbelen' },
    { id: 'tribune', slot: 'ding', naam: 'Een tribune' },
    { id: 'nummer-7', slot: 'nummer', naam: 'Rugnummer 7' },
    { id: 'schoen-blauw', slot: 'schoen', naam: 'Blauwe schoenen' },
    { id: 'mik-1', slot: 'training', naam: 'Beter mikken' },
    { id: 'hond', slot: 'ding', naam: 'Hond langs de lijn', vanaf: 2 },
    { id: 'haar-hanenkam', slot: 'haar', naam: 'Hanenkam', vanaf: 2 },
    { id: 'reclame', slot: 'ding', naam: 'Reclameborden', vanaf: 2 },
    { id: 'bal-blauw', slot: 'bal', naam: 'Blauwe bal', vanaf: 2 },
    { id: 'haarband', slot: 'band', naam: 'Haarband', vanaf: 2 },
    { id: 'schot-2', slot: 'training', naam: 'Nog harder schieten', vanaf: 3, na: 'schot-1' },
    { id: 'lichtmasten', slot: 'ding', naam: 'Lichtmasten', vanaf: 3 },
    { id: 'schoen-groen', slot: 'schoen', naam: 'Groene schoenen', vanaf: 3 },
    { id: 'nummer-11', slot: 'nummer', naam: 'Rugnummer 11', vanaf: 3 },
    { id: 'haar-blond', slot: 'haar', naam: 'Blond haar', vanaf: 3 },
    { id: 'tribune-groot', slot: 'ding', naam: 'Grote tribune', vanaf: 4, na: 'tribune' },
    { id: 'controle-2', slot: 'training', naam: 'Nog beter dribbelen', vanaf: 4, na: 'controle-1' },
    { id: 'shirt-blauw', slot: 'shirt', naam: 'Blauw shirt', vanaf: 5 },
    { id: 'shirt-rood', slot: 'shirt', naam: 'Rood shirt', vanaf: 5 },
    { id: 'aanvoerder', slot: 'arm', naam: 'Aanvoerdersband', vanaf: 5 },
    { id: 'shirt-paars', slot: 'shirt', naam: 'Paars shirt', vanaf: 5 },
    { id: 'shirt-groen', slot: 'shirt', naam: 'Groen shirt', vanaf: 6 },
    { id: 'schoen-goud', slot: 'schoen', naam: 'Gouden schoenen', vanaf: 7 },
    { id: 'bal-goud', slot: 'bal', naam: 'Gouden bal', vanaf: 8 },
    { id: 'doel-goud', slot: 'ding', naam: 'Gouden doel', vanaf: 8 },
    /* hoofdstuk 2 */
    { id: 'tactiek', slot: 'ding', naam: 'Tactiekbord', vanaf: 11 },
    { id: 'juich-vlieg', slot: 'juich', naam: 'Juichen als vliegtuig', vanaf: 11 },
    { id: 'broek-zwart', slot: 'broek', naam: 'Zwarte broek', vanaf: 11 },
    { id: 'muziek', slot: 'ding', naam: 'Muziekbox', vanaf: 11 },
    { id: 'trui-geel', slot: 'trui', naam: 'Gele keeperstrui', vanaf: 11 },
    { id: 'nummer-9', slot: 'nummer', naam: 'Rugnummer 9', vanaf: 11 },
    { id: 'schoen-wit', slot: 'schoen', naam: 'Witte schoenen', vanaf: 11 },
    { id: 'bal-rood', slot: 'bal', naam: 'Rode bal', vanaf: 11 },
    { id: 'mascotte', slot: 'ding', naam: 'Leeuw als mascotte', vanaf: 12 },
    { id: 'schot-3', slot: 'training', naam: 'Keihard schieten', vanaf: 12, na: 'schot-2' },
    { id: 'broek-blauw', slot: 'broek', naam: 'Blauwe broek', vanaf: 12 },
    { id: 'shirt-geel', slot: 'shirt', naam: 'Geel shirt', vanaf: 12 },
    { id: 'tafelvoetbal', slot: 'ding', naam: 'Tafelvoetbal', vanaf: 13 },
    { id: 'juich-robot', slot: 'juich', naam: 'Juichen als robot', vanaf: 13 },
    { id: 'popcorn', slot: 'ding', naam: 'Popcornkar', vanaf: 13 },
    { id: 'trui-groen', slot: 'trui', naam: 'Groene keeperstrui', vanaf: 13 },
    { id: 'tv', slot: 'ding', naam: 'Grote tv', vanaf: 14 },
    { id: 'mik-2', slot: 'training', naam: 'Nog beter mikken', vanaf: 14, na: 'mik-1' },
    { id: 'schoen-roze', slot: 'schoen', naam: 'Roze schoenen', vanaf: 14 },
    { id: 'shirt-wit', slot: 'shirt', naam: 'Wit shirt', vanaf: 15 },
    { id: 'juich-draai', slot: 'juich', naam: 'Rondje draaien', vanaf: 15 },
    { id: 'bal-groen', slot: 'bal', naam: 'Groene bal', vanaf: 15 },
    { id: 'controle-3', slot: 'training', naam: 'Topdribbelaar', vanaf: 15, na: 'controle-2' },
    { id: 'broek-rood', slot: 'broek', naam: 'Rode broek', vanaf: 16 },
    { id: 'trui-roze', slot: 'trui', naam: 'Roze keeperstrui', vanaf: 16 },
    { id: 'beeld', slot: 'ding', naam: 'Gouden standbeeld', vanaf: 17 },
    { id: 'teamfoto', slot: 'ding', naam: 'Foto van het team', vanaf: 17 },
    { id: 'nummer-99', slot: 'nummer', naam: 'Rugnummer 99', vanaf: 17 },
    { id: 'juich-golf', slot: 'juich', naam: 'Juichen met een golf', vanaf: 18 },
    { id: 'shirt-zwart', slot: 'shirt', naam: 'Zwart shirt', vanaf: 18 }
  ]
};
for (const w of ['paleis', 'voetbal']) CATALOGUS[w].push(...CATALOGUS3[w]);
export const SLOTNAAM = { behang: 'Behang', vloer: 'Vloer', jurk: 'Jurk', kroon: 'Kroon', pak: 'Turnpakje', zaal: 'Turnzaal', ding: 'Spullen', schoen: 'Schoenen', haar: 'Haar', shirt: 'Shirt', nummer: 'Rugnummer', bal: 'Bal', band: 'Haarband', arm: 'Aanvoerder', broek: 'Broek', juich: 'Juichen', trui: 'Trui van de keeper', cape: 'Mantel en vleugels', stok: 'In je hand', sok: 'Sokken', hand: 'Handschoenen', veld: 'Gras', zadel: 'Zadel van de pony', manen: 'Manen van de pony', training: 'Training' };

// Drie dingen om uit te kiezen. Wat niet gekozen is, komt later terug. Op beide telefoons hetzelfde.
export function opties(wereld, gekozen, level) {
  const rest = CATALOGUS[wereld].filter((x) => !gekozen.includes(x.id) && (x.vanaf || 1) <= level && (!x.na || gekozen.includes(x.na)));
  const van = rest.length ? (gekozen.length * 3) % rest.length : 0;
  const rij = [...rest.slice(van), ...rest.slice(0, van)], uit = [];
  for (const x of rij) if (uit.length < 3 && !uit.some((y) => y.slot === x.slot)) uit.push(x);
  for (const x of rij) if (uit.length < 3 && !uit.includes(x)) uit.push(x);
  return uit;
}
// top = hoogste puntenstand ooit, dus punten opnieuw verdienen geeft geen extra keuze.
export function teKiezen(wereld, gekozen, stand) {
  const over = Math.min(CATALOGUS[wereld].length, keuzesBij(stand.top)) - gekozen.length;
  return over > 0 && opties(wereld, gekozen, stand.level).length ? over : 0;
}

// Een gemiste taak geeft een vlek, een gedane taak poetst er een weg. Hoogstens 5.
export function vlekken(regels) {
  const taken = regels.filter((r) => r.soort === 'taak' && r.uitkomst !== 'hersteld');
  const ja = (r) => r.uitkomst === 'ja';
  taken.sort((a, b) => (a.datum !== b.datum ? (a.datum < b.datum ? -1 : 1) : ja(b) - ja(a))); // per dag eerst poetsen, dan de gemiste taken
  return taken.reduce((n, r) => Math.max(0, Math.min(5, n + (ja(r) ? -1 : 1))), 0);
}

// Kan een oefening open? null = open, anders de reden.
export function opSlot(items, i, level, gelukt, nodig) {
  const x = items[i];
  if (x.hoofdstuk) return 'hoofdstuk ' + x.hoofdstuk;
  if ((x.vanaf || 1) > level) return 'vanaf level ' + x.vanaf;
  let v = i - 1; // een show of toernooi hoeft niet gewonnen te zijn om verder te mogen
  while (v > 0 && items[v].show) v--;
  if (i > 0 && !gelukt(x.id) && gelukt(items[v].id) < nodig) return 'eerst ' + items[v].naam.toLowerCase();
  return null;
}

// Turnshow: drie juryleden geven elk een cijfer voor een deel van de oefening. punten = 1, 2 of 3 per tik.
export function juryCijfers(punten) {
  const n = punten.length;
  return [0, 1, 2].map((j) => {
    const deel = punten.slice(Math.floor((j * n) / 3), Math.floor(((j + 1) * n) / 3));
    return Math.round(4 + (2 * deel.reduce((a, b) => a + b, 0)) / deel.length);
  });
}
// Eén losse sprong met twee of drie tikken, voor de turnwedstrijd met z'n tweeën.
export const sprongCijfers = (punten) => juryCijfers(punten.length < 3 ? [punten[0], (punten[0] + punten.at(-1)) / 2, punten.at(-1)] : punten);
// Strafschoppen met z'n tweeën: ieder 5 ballen, bij gelijk hoogstens 3 erbij. null = verder, 0 of 1 = wie er wint, 2 = gelijk.
export function strafStand(a, b, n = 5, extra = 3) {
  if (a.length !== b.length || a.length < n) return null;
  const som = (l) => l.reduce((x, y) => x + y, 0), d = som(a) - som(b);
  return d ? (d > 0 ? 0 : 1) : a.length >= n + extra ? 2 : null;
}
export const showMedaille = (gemiddeld) => (gemiddeld >= 9 ? 3 : gemiddeld >= 7.5 ? 2 : 1);

/* ---- hoe moeilijk het spel is; ouders kiezen dat per kind ---- */
// Hoeveel speling een kind krijgt bij tikken, mikken en ontwijken. 1 = gewoon.
export const ruimteVan = (k) => ({ makkelijk: 1.4, moeilijk: 0.75 })[k && k.moeilijk] || 1;
// Een grens tussen 0 en 1 (hoger is moeilijker) met die speling.
export const grensMet = (grens, ruimte) => 1 - (1 - grens) * ruimte;

/* ---- samenwerken: één uitslag voor allebei, dus niemand verliest ---- */
// Tik of vangst: 3 = precies, 2 = goed, 1 = net te vroeg of te laat, 0 = mis. ruim = hoeveel speling er is.
export const tikWaarde = (verschil, ruim = 1) => { const a = Math.abs(verschil) / ruim; return a < 0.09 ? 3 : a < 0.17 ? 2 : a < 0.27 ? 1 : 0; };
export const vangMedaille = (aantal) => (aantal >= 40 ? 3 : aantal >= 20 ? 2 : 1);
// Turnshow met z'n tweeën: per sprong de tikken van beide kinderen en hoe gelijk ze waren (0-3). Geeft drie cijfers van 6 tot en met 10.
export function samenCijfers(sprongen) {
  const n = sprongen.length, waarde = ({ a, b, gelijk }) => (a + b + 2 * gelijk) / 12; // gelijk springen telt het zwaarst
  return [0, 1, 2].map((j) => {
    const deel = sprongen.slice(Math.floor((j * n) / 3), Math.max(Math.floor((j * n) / 3) + 1, Math.floor(((j + 1) * n) / 3)));
    return Math.round(6 + 4 * (deel.reduce((s, x) => s + waarde(x), 0) / deel.length));
  });
}

// Toernooi: 4 kansen per wedstrijd, bij gelijk een extra bal. gespeeld = aantal kansen dat voorbij is.
export function wedstrijd(gespeeld, voor, tegen) {
  if (gespeeld < 4) return 'verder';
  if (voor !== tegen) return voor > tegen ? 'winst' : 'verlies';
  return gespeeld === 4 ? 'extra' : 'verlies';
}

// Bekertoernooi: na een gelijkspel strafschoppen. Wie er als eerste 2 raak schiet wint, bij 2 keer mis is het verloren.
export const strafserie = (serie) => (serie.filter(Boolean).length >= 2 ? 'winst' : serie.filter((x) => !x).length >= 2 ? 'verlies' : 'verder');

// Regiokampioenschap: drie verzonnen turnsters turnen mee. eigen = gemiddeld cijfer per onderdeel dat al geweest is.
const RIVALEN = [['Mila', 8.9], ['Jasmijn', 8.2], ['Fenna', 7.4]], WISSEL = [0.2, -0.3, 0.1, 0.3, -0.2, -0.1];
export function tussenstand(naam, eigen, rivalen = RIVALEN) {
  const gem = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  const rij = [{ naam, ik: true, cijfer: gem(eigen) }, ...rivalen.map(([n, sterk], k) => ({ naam: n, cijfer: gem(eigen.map((_, i) => sterk + WISSEL[(i + k * 2) % 6])) }))];
  return rij.map((x) => ({ ...x, cijfer: Math.round(x.cijfer * 10) / 10 })).sort((a, b) => b.cijfer - a.cijfer || (b.ik ? 1 : 0) - (a.ik ? 1 : 0));
}
