// Klusjesgame: schermen en bediening.
import * as api from './api.js';
import { esc, meld, lees, bewaar } from './hulp.js';
import { weekdag, dagNaam, maandagVan, plus, WEEKDAGEN } from './datum.js';
import { takenVan, goedTeMaken, luisteren, weekVan } from './regels.js';
import { haalAlles, afdruk, volg } from './gegevens.js';
import { figuur, uiterlijk } from './figuur.js';
import { plaatje, teken, raad, KEUZES } from './plaatjes.js';
import { kanMelden, meldStand, meldAan, meldTijd, meldAf } from './melding.js';
import { feest, thema } from './feest.js';

const scherm = document.getElementById('scherm');
const vel = document.getElementById('vel');
const rustig = matchMedia('(prefers-reduced-motion: reduce)');
let D = null;          // alle gegevens
let rondje = null;     // lopend avondrondje
let bezig = false;
let keer = 0;          // telt elke handeling, zodat een oude stand nooit een nieuwe overschrijft
let ouder = false;     // rekensom goed beantwoord
let melding = null;    // avondmelding op deze telefoon: null = uit
let vorigeWeek = false; // weekoverzicht: deze of vorige week
const gekozenDag = {}; // per kind: vandaag of gisteren bekijken

const WERELD = { paleis: 'Paleis en turnzaal', voetbal: 'Voetbal' };
const SOORT = { dag: 'Elke dag', week: 'Eén keer per week', bonus: 'Bonus' };
const pt = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0');

/* ---- gegevens ---- */
async function laad() { D = await haalAlles(); }
const kind = (id) => D.kids.find((k) => k.id === id && k.mee);
const puntenOp = (k, dag) => k.regels.filter((r) => r.datum === dag).reduce((s, r) => s + r.punten, 0);
const gisterenOpen = (k) => !k.pauze && D.g >= k.begonnen && !k.klaar.has(D.g);

/* ---- onderdelen ---- */
const poppetje = (k, extra = '') => `<canvas class="pop ${k.wereld}" data-pop="${k.id}" ${extra} aria-hidden="true"></canvas>`;
function balk(s) {
  const p = Math.round((s.in / s.nodig) * 100);
  return `<div class="voortgang" role="progressbar" aria-valuemin="0" aria-valuemax="${s.nodig}" aria-valuenow="${s.in}" aria-label="Punten in level ${s.level}"><i style="width:${p}%"></i></div>
    <p class="onderbalk"><span>${s.in} van ${s.nodig} punten</span><span>${s.level > 80 ? 'Alle levels gehaald' : 'Level ' + (s.level + 1)}</span></p>`;
}
const speelKnop = (k) => {
  const extra = [k.kiezen ? `${k.kiezen} te kiezen` : '', k.beurten ? `${k.beurten} ${k.beurten === 1 ? 'beurt' : 'beurten'}` : ''].filter(Boolean).join(', ');
  return `<button class="speel" data-doe="speel" data-kind="${k.id}">Spelen${extra ? `<em>${extra}</em>` : ''}</button>`;
};
const knopTerug = (naar) => `<a class="terug" href="${naar}">Terug</a>`;

/* ---- schermen ---- */
function login() {
  document.body.dataset.sfeer = '';
  scherm.innerHTML = `<div class="welkom">
    <h1>Klusjesgame</h1><p>Log in met jullie account van de Gezinsplanner.</p>
    <form class="kaart" data-form="login">
      <label class="veld">E-mailadres<input name="mail" type="email" autocomplete="username" required></label>
      <label class="veld">Wachtwoord<input name="wachtwoord" type="password" autocomplete="current-password" required></label>
      <p class="fout" role="alert"></p><button class="groot">Inloggen</button>
    </form></div>`;
}

function thuis() {
  if (!D.kids.length) { scherm.innerHTML = '<h1>Klusjesgame</h1><p class="kaart">Er staan nog geen kinderen in de Gezinsplanner.</p>'; return; }
  const kaart = (k) => {
    if (!k.mee) return `<section class="kaart nieuw"><h2>${esc(k.naam)}</h2><p>Welke wereld hoort bij ${esc(k.naam)}?</p>
      <div class="twee"><button data-doe="begin" data-kind="${k.id}" data-wereld="paleis">Paleis en turnzaal</button><button data-doe="begin" data-kind="${k.id}" data-wereld="voetbal">Voetbal</button></div>
      <p class="klein">De punten tellen vanaf vandaag.</p></section>`;
    const rij = takenVan(D.v, k.taken, k.regels).filter((x) => x.taak.soort !== 'bonus');
    const klaar = rij.filter((x) => ['ja', 'eerder', 'hersteld'].includes(x.status)).length;
    return `<section class="kaart kind">
      <a class="kop ${k.wereld}" href="#/kind/${k.id}">${poppetje(k)}<span><b>${esc(k.naam)}</b><em>Level ${Math.min(80, k.stand.level)}</em></span></a>
      <div class="binnen">${balk(k.stand)}
        ${k.pauze ? '<p class="pauze">Op pauze. Er gaan geen punten af.</p>' : `<p>Vandaag ${klaar} van ${rij.length} taken gedaan, ${pt(puntenOp(k, D.v))} punten.</p>`}
        ${gisterenOpen(k) ? `<a class="knop let" href="#/rondje/${k.id}/${D.g}">Gisteren nog invullen</a>` : ''}
        <div class="twee"><a class="knop" href="#/kind/${k.id}">Taken</a>${k.pauze ? '' : k.klaar.has(D.v) ? '<span class="gedaan">Avondrondje klaar</span>' : `<a class="knop hoofd" href="#/rondje/${k.id}/${D.v}">Avondrondje</a>`}</div>
        ${speelKnop(k)}
      </div></section>`;
  };
  scherm.innerHTML = `<header class="boven"><h1>${esc(dagNaam(D.v))}</h1><a class="terug" href="#/ouders">Ouders</a></header>${meldKaart()}<div class="kinderen">${D.kids.map(kaart).join('')}</div>${samenKaart()}`;
}

// Vraagt één keer per telefoon of de avondmelding aan mag.
function meldKaart() {
  if (melding || lees('meldvraag') || !kanMelden() || Notification.permission !== 'default' || !D.kids.some((k) => k.mee)) return '';
  return `<section class="kaart"><h2>Avondmelding op deze telefoon?</h2><p>Je krijgt om 19.00 uur een melding, alleen als het avondrondje nog niet is ingevuld.</p>
    <div class="twee"><button data-doe="meldnee">Niet nu</button><button class="hoofd" data-doe="meldja">Aanzetten</button></div></section>`;
}
function samenKaart() {
  const { nu, klaar, feest: nr } = D.samen;
  if (!nu && !nr) return '';
  return `<section class="kaart samen"><h2>Samen deze week</h2>${nu ? `<div class="voortgang" role="progressbar" aria-valuemin="0" aria-valuemax="${nu.doel}" aria-valuenow="${Math.min(nu.aantal, nu.doel)}" aria-label="Klusjes samen"><i style="width:${Math.min(100, Math.round((nu.aantal / nu.doel) * 100))}%"></i></div>
    <p><b>${nu.aantal} van ${nu.doel} klusjes</b>${klaar ? '. Gehaald!' : `, nog ${Math.max(1, nu.doel - nu.aantal)} tot het feest.`}</p>` : ''}
    ${nr ? `<button class="hoofd" data-doe="feest">Naar het ${thema(nr).toLowerCase()}</button>` : ''}</section>`;
}

function taakKnop(k, x, dag) {
  const { taak: t, status } = x;
  const klaar = k.klaar.has(dag);
  const uitleg = {
    open: t.soort === 'week' ? `Uiterlijk ${WEEKDAGEN[t.uiterlijk]}` : t.soort === 'bonus' ? 'Mag, hoeft niet' : 'Nog niet gedaan',
    ja: 'Gedaan', nee: 'Niet gedaan. Toch wel? Tik hier', hersteld: 'Goedgemaakt', eerder: x.rij ? 'Al gedaan op ' + WEEKDAGEN[weekdag(x.rij.datum)] : ''
  }[status];
  const punten = status === 'open' || status === 'eerder' ? '+' + t.plus : pt(x.rij.punten);
  const vast = status === 'eerder' || status === 'hersteld';
  return `<li><button class="taak ${status}" data-doe="zet" data-kind="${k.id}" data-taak="${t.id}" data-dag="${dag}" data-aan="${status !== 'ja'}" aria-pressed="${status === 'ja' || status === 'eerder'}" ${vast ? 'disabled' : ''}>
    <i class="vink" aria-hidden="true"></i>${plaatje(t)}<span><b>${esc(t.naam)}</b><small>${uitleg}${klaar && status === 'open' && x.moet ? ' (nieuw)' : ''}</small></span><em>${punten}</em></button></li>`;
}

function kindScherm(k) {
  const dag = gekozenDag[k.id] === D.g && D.g >= k.begonnen ? D.g : D.v;
  const lijst = takenVan(dag, k.taken, k.regels);
  const deel = (kop, l) => (l.length ? `<h2>${kop}</h2><ul class="taken">${l.map((x) => taakKnop(k, x, dag)).join('')}</ul>` : '');
  const goed = goedTeMaken(D.v, D.g, k.regels);
  const lu = luisteren(k.regels, D.v);
  const vandaagLuister = k.regels.filter((r) => r.datum === D.v && r.soort !== 'taak');
  const naamVan = (r) => (r.soort === 'taak' ? (k.taken.find((t) => t.id === r.taak_id) || {}).naam || 'Taak' : { waarschuwing: 'Waarschuwing', niet: 'Niet geluisterd', meteen: 'Meteen geluisterd' }[r.soort]);
  const uitslagNaam = (r) => naamVan(r) + (r.uitkomst === 'hersteld' ? ', goedgemaakt' : r.soort === 'taak' && r.uitkomst === 'nee' ? ', niet gedaan' : '');
  const logboek = [...new Set(k.regels.map((r) => r.datum))].sort().reverse().slice(0, 7);
  const s = k.stand;
  scherm.innerHTML = `<header class="boven">${knopTerug('#/')}</header>
    <section class="held ${k.wereld}">${poppetje(k)}<div><h1>${esc(k.naam)}</h1><p class="level">Level ${Math.min(80, s.level)}</p>${balk(s)}${s.vast >= 5 ? `<p class="klein">Level ${s.vast} is gehaald en raak je niet meer kwijt.</p>` : ''}</div></section>
    ${k.pauze ? '<p class="pauze">Op pauze. Er gaan geen punten af.</p>' : ''}
    ${D.g >= k.begonnen ? `<div class="kies" role="group" aria-label="Dag"><button data-doe="dag" data-kind="${k.id}" data-dag="${D.g}" aria-pressed="${dag === D.g}">Gisteren</button><button data-doe="dag" data-kind="${k.id}" data-dag="${D.v}" aria-pressed="${dag === D.v}">Vandaag</button></div>` : ''}
    ${goed.length && dag === D.v ? `<section class="kaart goedmaken"><h2>Nog goed te maken</h2><p>Doe het vandaag alsnog, dan vervallen de minpunten.</p><ul class="taken">${goed.map((r) => `<li><button class="taak" data-doe="herstel" data-id="${r.id}"><i class="vink" aria-hidden="true"></i><span><b>${esc(naamVan(r))}</b><small>${r.datum === D.g ? 'Van gisteren' : 'Van vandaag'}</small></span><em>${pt(r.punten)} vervalt</em></button></li>`).join('')}</ul></section>` : ''}
    ${deel('Elke dag', lijst.filter((x) => x.taak.soort === 'dag'))}
    ${deel('Deze week', lijst.filter((x) => x.taak.soort === 'week'))}
    ${deel('Bonus', lijst.filter((x) => x.taak.soort === 'bonus'))}
    ${k.pauze ? '' : k.klaar.has(dag) ? '<p class="gedaan">Avondrondje klaar. Verbeteren kan door op een taak te tikken.</p>' : `<a class="knop hoofd groot" href="#/rondje/${k.id}/${dag}">Avondrondje${dag === D.g ? ' van gisteren' : ''}</a>`}
    ${dag === D.v && !k.pauze ? `<section class="kaart luister"><h2>Luisteren</h2>
      <div class="drie"><button class="plus" data-doe="luister" data-kind="${k.id}" data-soort="meteen" ${lu.meteen ? '' : 'disabled'}>Meteen geluisterd<em>+5</em></button>
      <button data-doe="luister" data-kind="${k.id}" data-soort="waarschuwing" ${lu.waarschuwing ? '' : 'disabled'}>Waarschuwing<em>0</em></button>
      <button class="min" data-doe="luister" data-kind="${k.id}" data-soort="niet" ${lu.niet ? '' : 'disabled'}>Niet geluisterd<em>−5</em></button></div>
      <p class="klein">${lu.aantalNiet >= 3 ? 'Vandaag gaan hier geen punten meer af.' : lu.niet ? 'Er is gewaarschuwd.' : 'Eerst een waarschuwing, daarna pas minpunten.'}</p>
      ${vandaagLuister.length ? `<ul class="log">${vandaagLuister.map((r) => `<li><span>${uitslagNaam(r)}</span><b>${pt(r.punten)}</b><button data-doe="weg" data-id="${r.id}" aria-label="${naamVan(r)} weghalen">Weghalen</button></li>`).join('')}</ul>` : ''}</section>` : ''}
    ${logboek.length ? `<details class="kaart"><summary>Punten van de laatste dagen</summary>${logboek.map((d) => `<h3>${esc(dagNaam(d))}<b>${pt(puntenOp(k, d))}</b></h3><ul class="log">${k.regels.filter((r) => r.datum === d && r.punten).map((r) => `<li><span>${esc(uitslagNaam(r))}</span><b>${pt(r.punten)}</b></li>`).join('')}</ul>`).join('')}</details>` : ''}`;
}

/* ---- avondrondje: één vraag per scherm ---- */
function beginRondje(k, dag) {
  const open = takenVan(dag, k.taken, k.regels).filter((x) => x.status === 'open');
  rondje = { id: k.id, dag, vragen: open.filter((x) => x.moet).map((x) => x.taak), extra: open.filter((x) => !x.moet).map((x) => x.taak), stap: 0, antw: {}, uitslag: null };
}
function rondjeScherm(k) {
  const r = rondje, n = r.vragen.length + (r.extra.length ? 1 : 0);
  if (r.uitslag) return uitslagScherm(k);
  const stappen = `<div class="stappen" aria-label="Vraag ${Math.min(r.stap + 1, n)} van ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < r.stap ? 'klaar' : i === r.stap ? 'nu' : ''}"></i>`).join('')}</div>`;
  const kop = `<header class="boven">${r.stap ? '<button class="terug" data-doe="vorige">Vorige</button>' : knopTerug('#/')}<span>${esc(k.naam)}, ${r.dag === D.v ? 'vandaag' : 'gisteren'}</span></header>${stappen}`;
  if (r.stap < r.vragen.length) {
    const t = r.vragen[r.stap];
    scherm.innerHTML = `${kop}<section class="vraag ${k.wereld}"><div class="samenbeeld">${poppetje(k)}${plaatje(t)}</div><h1 tabindex="-1">${esc(t.naam)}</h1><p>Gedaan?</p>
      <button class="ja" data-doe="antwoord" data-ja="1">Ja, gedaan</button><button class="nee" data-doe="antwoord" data-ja="0">Nee, niet gedaan</button></section>`;
  } else if (r.extra.length) {
    scherm.innerHTML = `${kop}<section class="vraag ${k.wereld}">${poppetje(k)}<h1 tabindex="-1">Nog meer gedaan?</h1><p>Tik aan wat gelukt is. Niet gedaan kost ${r.dag === D.v ? 'vandaag ' : ''}niets.</p>
      <div class="extra">${r.extra.map((t) => `<button data-doe="extra" data-taak="${t.id}" aria-pressed="${!!r.antw[t.id]}">${plaatje(t)}<span>${esc(t.naam)}</span><em>+${t.plus}</em></button>`).join('')}</div>
      <button class="ja" data-doe="rondklaar">Klaar</button></section>`;
  } else {
    scherm.innerHTML = `${kop}<section class="vraag ${k.wereld}">${poppetje(k)}<h1 tabindex="-1">Alles is ingevuld</h1><button class="ja" data-doe="rondklaar">Klaar</button></section>`;
  }
}
async function rondjeKlaar() {
  const r = rondje, oud = kind(r.id).stand, wasKlaar = D.samen.klaar;
  const alle = [...r.vragen, ...r.extra].map((t) => t.id);
  await doe(async () => {
    await api.rpc('kg_rondje', { p_kind: r.id, p_datum: r.dag, p_gedaan: alle.filter((id) => r.antw[id]), p_niet: alle.filter((id) => !r.antw[id]) });
    r.uitslag = { oud };
    await laad();
    r.uitslag.samen = D.samen.klaar && !wasKlaar;
  });
}
function uitslagScherm(k) {
  const { oud } = rondje.uitslag, s = k.stand, som = puntenOp(k, rondje.dag);
  const mis = k.regels.filter((x) => x.datum === rondje.dag && x.uitkomst === 'nee' && x.soort === 'taak').length;
  const kop = s.level > 80 && oud.level <= 80 ? 'Alle 80 levels gehaald!' : s.level > oud.level ? `Level ${s.level} gehaald!` : s.level < oud.level ? `Terug naar level ${s.level}` : som > 0 ? 'Goed gedaan!' : 'Morgen weer een kans';
  scherm.innerHTML = `<section class="vraag uitslag ${k.wereld}">${poppetje(k, som > 0 ? 'data-blij' : '')}<h1 tabindex="-1">${kop}</h1><p class="som">${pt(som)}</p><p>punten ${rondje.dag === D.v ? 'vandaag' : 'gisteren'}</p>${balk(s)}${k.kiezen ? `<p><b>${esc(k.naam)} mag iets nieuws kiezen!</b></p>` : ''}${rondje.uitslag.samen ? `<p><b>Samen het weekdoel gehaald!</b></p><button class="ja" data-doe="feest">Naar het feest</button>` : ''}
    ${mis ? `<p class="klein">${mis === 1 ? 'Eén taak is' : mis + ' taken zijn'} niet gedaan. ${rondje.dag === D.v ? 'Morgen' : 'Vandaag'} kan ${esc(k.naam)} dat nog goedmaken.</p>` : ''}
    ${speelKnop(k)}<a class="knop ja" href="#/">Klaar</a></section>`;
  const i = scherm.querySelector('.voortgang i');
  if (!rondje.uitslag.getoond && !rustig.matches && i) {
    const naar = i.style.width;
    i.style.width = (s.level === oud.level ? (oud.in / oud.nodig) * 100 : 0) + '%';
    i.getBoundingClientRect(); // eerst de oude stand tekenen, dan laten groeien
    i.style.width = naar;
    if (som > 0) confetti();
  }
  rondje.uitslag.getoond = true;
}
function confetti() {
  const e = document.createElement('div');
  e.className = 'confetti'; e.setAttribute('aria-hidden', 'true');
  e.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ffc533', '#e23a78', '#2f9be8', '#55c96b'][i % 4]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s"></i>`).join('');
  document.body.append(e); setTimeout(() => e.remove(), 3500);
}

/* ---- ouderdeel ---- */
// Staat de telefoon op spelen, dan komt een kind niet bij de taken zonder rekensom.
function slot(k) {
  rekensom();
  scherm.querySelector('.boven').innerHTML = `<button class="hoofd" data-doe="speel" data-kind="${k.id}">Verder spelen</button>`;
}
function rekensom() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  scherm.innerHTML = `<header class="boven">${knopTerug('#/')}</header><form class="kaart welkom" data-form="som" data-goed="${a * b}"><h1>Voor ouders</h1>
    <label class="veld">Hoeveel is ${a} × ${b}?<input name="som" inputmode="numeric" autocomplete="off" required></label><p class="fout" role="alert"></p><button class="groot">Verder</button></form>`;
}
function ouders() {
  scherm.innerHTML = `<header class="boven">${knopTerug('#/')}<h1>Ouders</h1></header><a class="knop hoofd groot" href="#/week">Weekoverzicht</a>${meldInstelling()}${D.kids.filter((k) => k.mee).map((k) => `<section class="kaart"><h2>${esc(k.naam)}</h2>
    <label class="schakel"><input type="checkbox" data-doe="pauze" data-kind="${k.id}" ${k.pauze ? 'checked' : ''}><span><b>Pauze</b><small>Bij ziekte, vakantie of logeren. Er gaan geen punten af.</small></span></label>
    <label class="veld">Wereld<select data-doe="wereld" data-kind="${k.id}">${Object.entries(WERELD).map(([w, n]) => `<option value="${w}" ${w === k.wereld ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <h3>Taken</h3><ul class="log beheer">${k.taken.filter((t) => t.actief).map((t) => `<li><button data-doe="taak" data-kind="${k.id}" data-taak="${t.id}">${plaatje(t)}<span>${esc(t.naam)}<small>${SOORT[t.soort]}${t.soort === 'week' ? ', uiterlijk ' + WEEKDAGEN[t.uiterlijk] : ''}</small></span><b>+${t.plus}${t.soort === 'bonus' ? '' : ' / −' + t.min}</b></button></li>`).join('')}</ul>
    <button data-doe="taak" data-kind="${k.id}">Taak toevoegen</button></section>`).join('')}
    <section class="kaart"><h2>Zo werken de punten</h2><ul class="uitleg">
      <li>Minpunten komen er alleen bij als jullie het avondrondje invullen. Vergeten? Dan kan het de volgende dag nog.</li>
      <li>Een gemiste taak is de volgende dag goed te maken.</li><li>Een kind zakt hoogstens één level per week.</li><li>Level 5, 10, 15 enzovoort raak je niet meer kwijt.</li><li>Elke gedane taak is een oefenbeurt in het spel, hoogstens 10 gespaard. Per 50 punten mag een kind iets kiezen, vanaf level 11 per 100 punten.</li><li>Samen deze week: halen de kinderen samen drie kwart van alle klusjes, dan is er een feest in het spel. Tafel dekken en afruimen tellen extra mee. Wie op pauze staat, telt niet mee.</li><li>Een ongelukje in de broek kost nooit punten.</li></ul></section>
    <button data-doe="uitloggen">Uitloggen</button>`;
}
const TIJDEN = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
function meldInstelling() {
  if (!kanMelden()) return '<section class="kaart"><h2>Avondmelding</h2><p>Dat kan hier niet. Zet de app op je startscherm en open hem daar.</p></section>';
  return `<section class="kaart"><h2>Avondmelding</h2><label class="schakel"><input type="checkbox" data-doe="melding" ${melding ? 'checked' : ''}><span><b>Melding op deze telefoon</b><small>Alleen als het avondrondje nog niet is ingevuld.</small></span></label>
    ${melding ? `<label class="veld">Hoe laat<select data-doe="meldtijd">${TIJDEN.map((t) => `<option value="${t}" ${t === melding.tijd ? 'selected' : ''}>${t.replace(':', '.')} uur</option>`).join('')}</select></label>` : ''}</section>`;
}
function weekScherm() {
  const deze = maandagVan(D.v), ma = vorigeWeek ? plus(deze, -7) : deze, NAAM = { ja: 'gedaan', nee: 'niet gedaan', hersteld: 'later goedgemaakt', leeg: 'niet ingevuld', buiten: '' };
  const kort = (d) => dagNaam(d).split(' ').slice(1).join(' ');
  const deel = (k) => {
    const w = weekVan(k, ma, D.v), namen = (l) => l.map((t) => esc(t.naam)).join('; ');
    if (k.begonnen > w.dagen[6]) return `<section class="kaart"><h2>${esc(k.naam)}</h2><p>Deed toen nog niet mee.</p></section>`;
    const rij = (x) => {
      const dag = x.taak.soort === 'dag', st = x.dagen.find((d) => NAAM[d] && d !== 'leeg');
      return `<li><div>${plaatje(x.taak)}<span>${esc(x.taak.naam)}</span><b>${dag ? `${x.ja} van ${x.ja + x.mis}` : x.taak.soort === 'bonus' ? x.ja + ' keer' : st ? NAAM[st] : 'nog open'}</b></div>
        ${dag ? `<ol>${x.dagen.map((s, i) => `<li class="${s}"><i aria-hidden="true">${{ ja: '✓', nee: '✕', hersteld: '↺' }[s] || ''}</i><span aria-hidden="true">${WEEKDAGEN[i + 1].slice(0, 2)}</span><span class="alleen-voorlezen">${WEEKDAGEN[i + 1]} ${NAAM[s]}</span></li>`).join('')}</ol>` : ''}</li>`;
    };
    return `<section class="kaart"><h2>${esc(k.naam)}</h2><p><b>${pt(w.punten)} punten</b>${w.meteen ? `, ${w.meteen} keer meteen geluisterd` : ''}${w.niet ? `, ${w.niet} keer niet geluisterd` : ''}</p>
      ${w.goed.length ? `<p class="goedzo"><b>Gaat goed:</b> ${namen(w.goed)}</p>` : ''}
      ${w.lastig.map((x) => `<div class="lastig"><p><b>Nog lastig:</b> ${esc(x.taak.naam)}, ${x.mis} keer gemist.</p>${x.taak.actief ? `<button data-doe="taak" data-kind="${k.id}" data-taak="${x.taak.id}">Taak aanpassen</button>` : ''}</div>`).join('')}
      <ul class="week">${w.taken.map(rij).join('')}</ul></section>`;
  };
  scherm.innerHTML = `<header class="boven">${knopTerug('#/ouders')}<h1>Weekoverzicht</h1></header>
    <div class="kies" role="group" aria-label="Week"><button data-doe="week" data-vorige="1" aria-pressed="${vorigeWeek}">Vorige week</button><button data-doe="week" data-vorige="" aria-pressed="${!vorigeWeek}">Deze week</button></div>
    <p class="klein weekdata">${kort(ma)} tot en met ${kort(plus(ma, 6))}</p>
    ${D.kids.filter((k) => k.mee).map(deel).join('')}
    <p class="klein">✓ gedaan, ✕ niet gedaan, ↺ de volgende dag goedgemaakt. Leeg is niet ingevuld.</p>`;
}
function taakVel(k, t) {
  const n = t || { naam: '', soort: 'dag', plus: 10, min: 5, uiterlijk: 7 };
  vel.innerHTML = `<form data-form="taak" data-kind="${k.id}" data-taak="${t ? t.id : ''}"><h2 id="velKop">${t ? 'Taak wijzigen' : 'Nieuwe taak'} voor ${esc(k.naam)}</h2>
    <label class="veld">Naam<input name="naam" maxlength="60" required value="${esc(n.naam)}"></label>
    <fieldset class="beelden"><legend>Plaatje</legend><label><input type="radio" name="plaatje" value="" ${n.plaatje ? '' : 'checked'}><span id="vanzelf">${teken(raad(n.naam))}</span><small>Vanzelf</small></label>${KEUZES.map((p) => `<label><input type="radio" name="plaatje" value="${p.id}" ${p.id === n.plaatje ? 'checked' : ''}><span>${teken(p.id)}</span><small>${p.naam}</small></label>`).join('')}</fieldset>
    <label class="veld">Soort<select name="soort">${Object.entries(SOORT).map(([w, s]) => `<option value="${w}" ${w === n.soort ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label class="veld" data-bij="week">Uiterlijk op<select name="uiterlijk">${WEEKDAGEN.slice(1).map((d, i) => `<option value="${i + 1}" ${i + 1 === n.uiterlijk ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
    <div class="twee"><label class="veld">Gedaan<input name="plus" type="number" min="0" max="100" required value="${n.plus}"></label><label class="veld" data-bij="dag week">Niet gedaan, eraf<input name="min" type="number" min="0" max="100" required value="${n.min}"></label></div>
    <p class="klein">Punten die al verdiend zijn, veranderen niet.</p><p class="fout" role="alert"></p>
    <button class="groot">Opslaan</button><div class="twee"><button type="button" data-doe="sluit">Annuleren</button>${t ? `<button type="button" class="min" data-doe="taakweg" data-taak="${t.id}">Taak stoppen</button>` : ''}</div></form>`;
  velSoort(); vel.showModal();
}
function velSoort() {
  const s = vel.querySelector('[name=soort]').value;
  vel.querySelectorAll('[data-bij]').forEach((e) => { e.hidden = !e.dataset.bij.split(' ').includes(s); });
}

/* ---- tonen ---- */
let vorigeHash = null;
function toon() {
  if (!api.ingelogd()) return login();
  if (!D) return;
  const speler = kind(lees('speelstand'));
  if (speler) { document.body.dataset.sfeer = speler.wereld; return slot(speler); }
  const [, waar, id, dag] = location.hash.split('/');
  const k = id && kind(id), nieuw = vorigeHash !== location.hash;
  vorigeHash = location.hash;
  document.body.dataset.sfeer = k ? k.wereld : '';
  if (waar !== 'rondje') rondje = null;
  if (waar === 'kind' && k) kindScherm(k);
  else if (waar === 'rondje' && k && [D.v, D.g].includes(dag) && dag >= k.begonnen && !k.pauze) {
    if (!rondje || rondje.id !== id || rondje.dag !== dag) beginRondje(k, dag);
    rondjeScherm(k);
  } else if (waar === 'ouders' || waar === 'week') (!ouder ? rekensom() : waar === 'week' ? weekScherm() : ouders());
  else thuis();
  if (nieuw) { scrollTo(0, 0); scherm.focus({ preventScroll: true }); }
  tekenPoppen();
}
async function ververs() {
  try { await laad(); toon(); } catch (e) { fout(e); return; }
  meldStand().then((m) => { if (JSON.stringify(m) !== JSON.stringify(melding)) { melding = m; if (!stoort() && !scherm.querySelector('form')) toon(); } }).catch(() => { /* dan blijft de oude stand staan */ });
}
const zetMelding = (werk, klaar) => doe(async () => { try { await werk(); } finally { melding = await meldStand(); } }, klaar);
// Vanzelf bijwerken. Niet terwijl iemand iets invult of het avondrondje doet.
const stoort = () => bezig || !D || !api.ingelogd() || vel.open || (rondje && !rondje.uitslag) || document.activeElement.matches('select');
async function kijk() {
  if (stoort()) return;
  const n = keer;
  try {
    const nieuw = await haalAlles();
    if (n !== keer || stoort() || afdruk(nieuw) === afdruk(D)) return;
    D = nieuw;
    if (!scherm.querySelector('form')) toon(); // de rekensom blijft staan
  } catch (e) { if (e.uitgelogd) fout(e); }
}
function fout(e) {
  if (e.uitgelogd || !api.ingelogd()) { D = null; login(); return; }
  if (!D) scherm.innerHTML = `<section class="kaart welkom"><h1>Dat lukte niet</h1><p>${esc(e.message)}</p><button class="groot" data-doe="opnieuw">Opnieuw proberen</button></section>`;
  else meld(e.message, true);
}
// Eén handeling tegelijk: opslaan, verversen, tonen.
async function doe(werk, klaar) {
  if (bezig) return false;
  bezig = true; keer++; document.body.classList.add('bezig');
  try { await werk(); await laad(); toon(); if (klaar) meld(klaar); return true; } catch (e) {
    fout(e);
    if (D && !e.offline) { try { await laad(); toon(); } catch (x) { /* oude stand blijft staan */ } }
    return false;
  } finally { bezig = false; document.body.classList.remove('bezig'); }
}

/* ---- poppetjes ---- */
const uiterlijkVan = (id) => { const k = kind(id) || {}; return uiterlijk(k.wereld, k.inrichting); };
let poppen = [], lus = 0;
function tekenPoppen() {
  poppen = [...document.querySelectorAll('canvas[data-pop]')].map((e, i) => {
    const r = e.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1);
    e.width = r.width * d; e.height = r.height * d;
    return { c: e.getContext('2d'), w: r.width, h: r.height, d, look: uiterlijkVan(e.dataset.pop), blij: 'blij' in e.dataset, i };
  });
  cancelAnimationFrame(lus); beeld(performance.now());
}
function beeld(t) {
  for (const p of poppen) {
    const s = rustig.matches ? 0 : Math.sin(t / 700 + p.i), schaal = p.h / 150, spring = p.blij && !rustig.matches ? Math.abs(Math.sin(t / 260)) * 14 : 0;
    p.c.setTransform(p.d, 0, 0, p.d, 0, 0); p.c.clearRect(0, 0, p.w, p.h);
    const arm = p.blij ? [2.5, 0.3, -2.5, -0.3] : [0.3 + s * 0.06, 0.3, -0.3 - s * 0.06, -0.3];
    figuur(p.c, p.w / 2, p.h - 10 - spring * schaal, schaal, { look: p.look, houding: { a: arm, blij: 1, zwaai: s * 0.04 } });
  }
  if (poppen.length && !rustig.matches && !document.hidden) lus = requestAnimationFrame(beeld);
}
if (document.fonts) document.fonts.ready.then(() => tekenPoppen());

/* ---- bediening ---- */
const DOEN = {
  opnieuw: () => ververs(),
  begin: (e) => doe(() => api.rpc('kg_begin', { p_kind: e.kind, p_wereld: e.wereld })),
  zet: (e) => doe(() => api.rpc('kg_zet', { p_taak: e.taak, p_datum: e.dag, p_gedaan: e.aan === 'true' })),
  herstel: (e) => doe(() => api.rpc('kg_herstel', { p_regel: e.id }), 'Goedgemaakt. De minpunten zijn weg.'),
  luister: (e) => doe(() => api.rpc('kg_luister', { p_kind: e.kind, p_soort: e.soort })),
  weg: (e) => doe(() => api.verwijder('kg_regels', 'id=eq.' + e.id), 'Weggehaald.'),
  dag: (e) => { gekozenDag[e.kind] = e.dag; toon(); },
  vorige: () => { rondje.stap--; toon(); },
  antwoord: (e) => { rondje.antw[rondje.vragen[rondje.stap].id] = e.ja === '1'; rondje.stap++; if (rondje.stap >= rondje.vragen.length && !rondje.extra.length) { rondje.stap = rondje.vragen.length; } toon(); },
  extra: (e) => { rondje.antw[e.taak] = !rondje.antw[e.taak]; toon(); },
  rondklaar: () => rondjeKlaar(),
  taak: (e) => { const k = kind(e.kind); taakVel(k, k.taken.find((t) => t.id === e.taak)); },
  taakweg: async (e) => { if (await doe(() => api.wijzig('kg_taken', 'id=eq.' + e.taak, { actief: false }), 'Taak gestopt.')) vel.close(); },
  sluit: () => vel.close(),
  speel: (e) => { bewaar('speelstand', e.kind); location.href = 'spel.html'; },
  feest: () => feest(D.kids.filter((k) => k.mee), D.samen.feest),
  week: (e) => { vorigeWeek = !!e.vorige; toon(); },
  meldnee: () => { bewaar('meldvraag', 1); toon(); meld('Aanzetten kan later nog bij Ouders.'); },
  meldja: () => zetMelding(() => meldAan('19:00'), 'De avondmelding staat aan.'),
  uitloggen: async () => { try { await meldAf(); } catch (e) { /* uitloggen gaat voor */ } melding = null; await api.uitloggen(); D = null; ouder = false; location.hash = '#/'; toon(); }
};
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('button[data-doe]');
  if (el && !bezig) DOEN[el.dataset.doe](el.dataset);
});
document.addEventListener('change', (ev) => {
  const el = ev.target, d = el.dataset;
  if (el.name === 'soort') return velSoort();
  if (d.doe === 'pauze') doe(() => api.wijzig('kg_kinderen', 'kind_id=eq.' + d.kind, { pauze: el.checked }), el.checked ? 'Op pauze gezet.' : 'Pauze is voorbij.');
  if (d.doe === 'melding') zetMelding(() => (el.checked ? meldAan('19:00') : meldAf()), el.checked ? 'De avondmelding staat aan.' : 'De avondmelding staat uit.');
  if (d.doe === 'meldtijd') zetMelding(() => meldTijd(el.value), 'De tijd is aangepast.');
  if (d.doe === 'wereld') doe(() => api.wijzig('kg_kinderen', 'kind_id=eq.' + d.kind, { wereld: el.value }));
});
document.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const f = ev.target, v = Object.fromEntries(new FormData(f)), zeg = (t) => { f.querySelector('.fout').textContent = t; };
  if (f.dataset.form === 'login') {
    const b = f.querySelector('button'); b.disabled = true; zeg('');
    try { await api.inloggen(v.mail.trim(), v.wachtwoord); await ververs(); } catch (e) { zeg(e.message); b.disabled = false; }
  } else if (f.dataset.form === 'som') {
    if (v.som.trim() === f.dataset.goed) { if (kind(lees('speelstand'))) bewaar('speelstand', null); else ouder = true; toon(); } else { zeg('Dat klopt niet.'); f.som.select(); }
  } else if (f.dataset.form === 'taak') {
    const k = kind(f.dataset.kind);
    const rij = { naam: v.naam.trim(), soort: v.soort, uiterlijk: Number(v.uiterlijk), plus: Number(v.plus), min: v.soort === 'bonus' ? 0 : Number(v.min), plaatje: v.plaatje || null };
    if (!rij.naam) return zeg('Vul een naam in.');
    const id = f.dataset.taak;
    if (await doe(() => (id ? api.wijzig('kg_taken', 'id=eq.' + id, rij) : api.voegToe('kg_taken', { ...rij, kind_id: k.id, volgorde: Math.max(0, ...k.taken.map((t) => t.volgorde)) + 1 })), 'Opgeslagen.')) vel.close();
  }
});
document.addEventListener('input', (ev) => { if (ev.target.name === 'naam') vel.querySelector('#vanzelf').innerHTML = teken(raad(ev.target.value)); });
addEventListener('hashchange', toon);
addEventListener('pageshow', (e) => { if (e.persisted) { toon(); if (api.ingelogd()) ververs(); } }); // terug uit het spel
addEventListener('resize', tekenPoppen);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  tekenPoppen();
  if (api.ingelogd() && !bezig && !vel.open && !(rondje && !rondje.uitslag)) ververs();
});
volg(kijk);
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => { /* werkt ook zonder */ });

if (api.ingelogd()) ververs(); else login();
