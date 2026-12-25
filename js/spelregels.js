// Spelregels van de werelden: wat er te kiezen is, wat open gaat en hoeveel stof er ligt. Zonder scherm, dus goed te testen.

export const PER_KEUZE = 50; // punten per keuze in hoofdstuk 1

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
    { id: 'kroon-diamant', slot: 'kroon', naam: 'Diamanten kroon', vanaf: 8 }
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
    { id: 'doel-goud', slot: 'ding', naam: 'Gouden doel', vanaf: 8 }
  ]
};
export const SLOTNAAM = { behang: 'Behang', vloer: 'Vloer', jurk: 'Jurk', kroon: 'Kroon', pak: 'Turnpakje', zaal: 'Turnzaal', ding: 'Spullen', schoen: 'Schoenen', haar: 'Haar', shirt: 'Shirt', nummer: 'Rugnummer', bal: 'Bal', band: 'Haarband', arm: 'Aanvoerder', training: 'Training' };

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
  const over = Math.min(CATALOGUS[wereld].length, Math.floor(stand.top / PER_KEUZE)) - gekozen.length;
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
  if (i > 0 && !gelukt(items[i].id) && gelukt(items[i - 1].id) < nodig) return 'eerst ' + items[i - 1].naam.toLowerCase();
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
export const showMedaille = (gemiddeld) => (gemiddeld >= 9 ? 3 : gemiddeld >= 7.5 ? 2 : 1);

// Toernooi: 4 kansen per wedstrijd, bij gelijk een extra bal. gespeeld = aantal kansen dat voorbij is.
export function wedstrijd(gespeeld, voor, tegen) {
  if (gespeeld < 4) return 'verder';
  if (voor !== tegen) return voor > tegen ? 'winst' : 'verlies';
  return gespeeld === 4 ? 'extra' : 'verlies';
}
