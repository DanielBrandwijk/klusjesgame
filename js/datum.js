// Datums als tekst 'jjjj-mm-dd', gerekend op het middaguur zodat zomertijd niet stoort.
const dt = (s) => new Date(s + 'T12:00');
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Altijd de Nederlandse dag, net als de database, ook met de telefoon in een andere tijdzone.
export const vandaag = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());
export const uur = () => Number(new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: 'numeric', hourCycle: 'h23' }).format(new Date()).match(/\d+/)[0]);
// Minuten sinds middernacht, Nederlandse tijd.
export const minuut = () => { const [u, m = 0] = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).format(new Date()).match(/\d+/g).map(Number); return u * 60 + m; };
export const plus = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
export const weekdag = (s) => ((dt(s).getDay() + 6) % 7) + 1; // 1 = maandag
export const maandagVan = (s) => plus(s, 1 - weekdag(s));
export const WEEKDAGEN = ['', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
export const dagNaam = (s) => dt(s).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
