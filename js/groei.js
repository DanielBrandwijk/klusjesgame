// Taken groeien mee: ongeveer elk half jaar een voorstel voor een iets moeilijkere taak. De ouders beslissen.
const HALFJAAR = 182; // dagen

// vanaf = na hoeveel halve jaren; daarna blijft een idee gewoon in de lijst staan.
export const IDEEEN = [
  { vanaf: 1, naam: 'Tas zelf inpakken', soort: 'bonus', plus: 10, min: 0, plaatje: 'tas', uitleg: 'Kijk wat je morgen nodig hebt.\nDoe je broodtrommel en je beker in je tas.\nZet je tas bij de deur.', waarom: 'Bonus, want in het weekend hoeft het niet.' },
  { vanaf: 1, naam: 'Kleren voor morgen klaarleggen', soort: 'dag', plus: 5, min: 2, plaatje: 'kleren', uitleg: 'Vraag wat voor weer het wordt.\nLeg ondergoed en sokken klaar.\nLeg er een shirt en een broek of rok bij.', waarom: 'Dan gaat aankleden in de ochtend sneller.' },
  { vanaf: 1, naam: 'Eigen bord naar het aanrecht brengen', soort: 'dag', plus: 5, min: 2, plaatje: 'afruimen', uitleg: 'Schraap de restjes in de prullenbak.\nZet je bord, beker en bestek bij het aanrecht.', waarom: 'Een klein begin van helemaal zelf afruimen.' },
  { vanaf: 2, naam: 'Vaatwasser uitruimen', soort: 'week', plus: 20, min: 10, plaatje: 'afruimen', uitleg: 'Kijk of alles schoon en droog is.\nLaat scherpe messen liggen voor papa of mama.\nZet de borden, bekers en lepels op hun plek.', waarom: 'Eén keer per week is een goed begin.' },
  { vanaf: 2, naam: 'Zelf haren wassen en douchen', soort: 'week', plus: 20, min: 10, plaatje: 'douche', uitleg: 'Maak je haren goed nat.\nWas ze met een beetje shampoo.\nSpoel tot al het schuim weg is.\nHang je handdoek op.', waarom: 'Eerst nog met papa of mama in de buurt.' },
  { vanaf: 2, naam: 'Prullenbakken legen', soort: 'week', plus: 20, min: 10, plaatje: 'vuilnis', uitleg: 'Haal de zakjes uit de kleine prullenbakken.\nGooi ze in de grote bak.\nDoe er nieuwe zakjes in.', waarom: 'Een klus voor het hele huis.' },
  { vanaf: 3, naam: 'Eigen kamer stofzuigen', soort: 'week', plus: 20, min: 10, plaatje: 'kamer', uitleg: 'Ruim eerst alles van de vloer.\nZuig langzaam van achter naar de deur.\nZuig ook onder je bed.', waarom: 'De volgende stap na kamer opruimen.' },
  { vanaf: 3, naam: 'Eigen bed verschonen', soort: 'week', plus: 20, min: 10, plaatje: 'bed', uitleg: 'Haal het oude beddengoed eraf.\nBreng het naar de was.\nDoe er samen met papa of mama schoon beddengoed om.', waarom: 'Om de week mag ook: zet hem dan op bonus.' },
  { vanaf: 3, naam: 'Planten water geven', soort: 'week', plus: 20, min: 10, plaatje: 'plant', uitleg: 'Voel of de aarde droog is.\nGeef een klein beetje water.\nVeeg op wat je morst.', waarom: 'Iets waar een kind zelf aan moet denken.' },
  { vanaf: 4, naam: 'Zelf je broodtrommel klaarmaken', soort: 'bonus', plus: 10, min: 0, plaatje: 'eten', uitleg: 'Smeer je brood en snijd het door.\nDoe er fruit of groente bij.\nRuim alles weer op.', waarom: 'Bonus, want in het weekend hoeft het niet.' },
  { vanaf: 4, naam: 'Helpen met koken', soort: 'week', plus: 20, min: 10, plaatje: 'eten', uitleg: 'Was eerst je handen.\nHelp met wassen, snijden of roeren.\nRuim samen de keuken op.', waarom: 'Kies samen een vaste dag.' },
  { vanaf: 4, naam: 'De was sorteren', soort: 'week', plus: 20, min: 10, plaatje: 'was', uitleg: 'Maak een stapel licht en een stapel donker.\nKijk of alle zakken leeg zijn.\nDraai sokken en shirts goed.', waarom: 'De volgende stap na kleren opvouwen.' }
];

const dagen = (van, tot) => Math.round((Date.parse(tot + 'T12:00Z') - Date.parse(van + 'T12:00Z')) / 864e5);
const kaal = (s) => s.trim().toLowerCase();
export const stapVan = (begonnen, vandaag) => Math.max(0, Math.floor(dagen(begonnen, vandaag) / HALFJAAR));
export const hoeLang = (stap) => (stap === 1 ? 'een half jaar' : stap === 3 ? 'anderhalf jaar' : stap % 2 ? `${(stap - 1) / 2} en een half jaar` : `${stap / 2} jaar`);

// Ideeën die passen, de moeilijkste eerst. Wat al op de lijst staat (of er ooit op stond) komt niet terug.
export const ideeenVoor = (taken, stap) => IDEEEN.filter((x) => x.vanaf <= stap && !taken.some((t) => kaal(t.naam) === kaal(x.naam))).sort((a, b) => b.vanaf - a.vanaf);

// Is er nu een voorstel? antwoorden = de stappen waar de ouders al ja of nee op zeiden. null = geen voorstel.
export function voorstel(k, vandaag) {
  const stap = k.mee && k.begonnen ? stapVan(k.begonnen, vandaag) : 0;
  if (!stap || (k.groei || []).includes(stap)) return null;
  const ideeen = ideeenVoor(k.taken, stap);
  return ideeen.length ? { stap, ideeen } : null;
}
