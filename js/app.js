// Klusjesgame: schermen en bediening.
import * as api from './api.js';
import { esc, meld, lees, bewaar } from './hulp.js';
import { weekdag, dagNaam, maandagVan, plus, minuut, WEEKDAGEN } from './datum.js';
import { takenVan, goedTeMaken, luisteren, weekVan, rondjeVan, nogInTeVullen, opPauze, nieuweStickers, speelruimte } from './regels.js';
import { haalAlles, afdruk, volg } from './gegevens.js';
import { figuur, uiterlijk } from './figuur.js';
import { plaatje, teken, raad, sticker, KEUZES } from './plaatjes.js';
import { kanMelden, meldStand, meldAan, meldTijd, meldAf } from './melding.js';
import { feest, thema } from './feest.js';
import { kanLezen, vanzelf, zetVanzelf, zeg, zwijg, LUID } from './stem.js';
import { houdBij } from './versie.js';
import { voorstel, ideeenVoor, hoeLang } from './groei.js';
import { race } from './race.js';
import { ouderLook, STARTTAKEN, HAAR, KAPSEL, HUID, TRUI, EXTRA } from './ouders.js';
import { verzamel, bewaarBestand } from './kopie.js';

const scherm = document.getElementById('scherm');
const vel = document.getElementById('vel');
const rustig = matchMedia('(prefers-reduced-motion: reduce)');
let D = null;          // alle gegevens
let rondje = null;     // lopend ochtend- of avondrondje
let bezig = false;
let keer = 0;          // telt elke handeling, zodat een oude stand nooit een nieuwe overschrijft
let ouder = false;     // pincode (of rekensom) goed ingevuld
let pin = lees('pin');  // is er een pincode? null = nog niet bekend
let code = null;       // de pincode die net is ingevuld, nodig om hem te wijzigen
let pad = null;        // cijfertoetsen die nu in beeld zijn
let wegSinds = 0;      // wanneer de app uit beeld ging
let melding = null;    // avondmelding op deze telefoon: null = uit
let vorigeWeek = false; // weekoverzicht: deze of vorige week
const gekozenDag = {}; // per kind: vandaag of gisteren bekijken
const welkIdee = {};   // per kind: hoeveel ideeën voor een nieuwe taak er al zijn overgeslagen

const WERELD = { paleis: 'Paleis en turnzaal', voetbal: 'Voetbal' };
const SOORT = { dag: 'Elke dag', week: 'Eén keer per week', bonus: 'Bonus' };
const pt = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0');

/* ---- gegevens ---- */
async function laad() { D = await haalAlles(); }
const kind = (id) => D.kids.find((k) => k.id === id && k.mee);
const groot = (id) => D.ouders.find((o) => o.id === id);
const puntenOp = (k, dag) => k.regels.filter((r) => r.datum === dag).reduce((s, r) => s + r.punten, 0);
const gisterenOpen = (k) => nogInTeVullen(k, D.g);
const ochtendOpen = (k) => D.ochtend && !k.pauze && !k.klaar.has(D.v) && rondjeVan('ochtend', D.v, k.taken, k.regels).vragen.length > 0;
// Met een pincode vullen alleen ouders in, tenzij dat op deze telefoon is uitgezet.
const mag = () => !pin || ouder || !!lees('pinouders');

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
        <div class="twee"><a class="knop" href="#/kind/${k.id}">Taken</a>${k.pauze ? '' : k.klaar.has(D.v) ? '<span class="gedaan">Avondrondje klaar</span>' : ochtendOpen(k) ? `<a class="knop hoofd" href="#/rondje/${k.id}/${D.v}/ochtend">Ochtendrondje</a>` : `<a class="knop hoofd" href="#/rondje/${k.id}/${D.v}">Avondrondje</a>`}</div>
        ${speelKnop(k)}
      </div></section>`;
  };
  scherm.innerHTML = `<header class="boven"><h1>${esc(dagNaam(D.v))}</h1><a class="terug" href="#/ouders">Ouders</a></header>${postKaart()}${pinKaart() || meldKaart() || groeiKaart()}<div class="kinderen">${D.kids.map(kaart).join('')}</div>${samenKaart()}${grotenKaart()}`;
}

// Vraagt één keer per telefoon om een pincode te kiezen, zolang er nog geen is.
function pinKaart() {
  if (pin !== false || lees('pinvraag') || !D.kids.some((k) => k.mee)) return '';
  return `<section class="kaart"><h2>Pincode voor ouders kiezen?</h2><p>Dan kunnen alleen jullie taken invullen. De pincode geldt op alle telefoons.</p>
    <div class="twee"><button data-doe="pinlater">Niet nu</button><button class="hoofd" data-doe="pinkies">Pincode kiezen</button></div></section>`;
}
// Vraagt één keer per telefoon of de avondmelding aan mag.
function meldKaart() {
  if (melding || lees('meldvraag') || !kanMelden() || Notification.permission !== 'default' || !D.kids.some((k) => k.mee)) return '';
  return `<section class="kaart"><h2>Avondmelding op deze telefoon?</h2><p>Je krijgt om 19.00 uur een melding, alleen als het avondrondje nog niet is ingevuld.</p>
    <div class="twee"><button data-doe="meldnee">Niet nu</button><button class="hoofd" data-doe="meldja">Aanzetten</button></div></section>`;
}
// Elk half jaar een idee voor een iets moeilijkere taak. De ouders beslissen.
function groeiKaart() {
  const k = D.kids.find((x) => voorstel(x, D.v));
  if (!k) return '';
  const { stap, ideeen } = voorstel(k, D.v), x = ideeen[(welkIdee[k.id] || 0) % ideeen.length];
  return `<section class="kaart groei"><h2>${esc(k.naam)} doet al ${hoeLang(stap)} mee</h2><p>Klaar voor iets moeilijkers? Een idee:</p>${ideeRij(x)}
    <div class="twee"><button data-doe="idee" data-kind="${k.id}">Ander idee</button><button class="hoofd" data-doe="groeija" data-kind="${k.id}" data-naam="${esc(x.naam)}" data-stap="${stap}">Toevoegen</button></div>
    <button data-doe="groeinee" data-kind="${k.id}" data-stap="${stap}">Nu niet nodig</button></section>`;
}
const ideeRij = (x) => `<div class="idee">${teken(x.plaatje)}<span><b>${esc(x.naam)}</b><small>${SOORT[x.soort]}, +${x.plus}${x.min ? ` / −${x.min}` : ''}. ${esc(x.waarom)}</small></span></div>`;
function ideeenVel(k) {
  const l = ideeenVoor(k.taken, 99).reverse(), kop = { 1: 'Een klein stapje', 2: 'Iets moeilijker', 3: 'Al best groot', 4: 'Voor grote kinderen' };
  vel.innerHTML = `<h2 id="velKop">Ideeën voor ${esc(k.naam)}</h2><p>Elk half jaar stelt de app er vanzelf één voor. Je mag er ook nu al een kiezen.</p>
    ${[1, 2, 3, 4].map((n) => { const q = l.filter((x) => x.vanaf === n); return q.length ? `<h3>${kop[n]}</h3>${q.map((x) => `<button class="ideeknop" data-doe="groeija" data-kind="${k.id}" data-naam="${esc(x.naam)}">${ideeRij(x)}</button>`).join('')}` : ''; }).join('')}
    <button class="groot" data-doe="sluit">Sluiten</button>`;
  vel.showModal(); vel.scrollTop = 0;
}
/* ---- briefje van papa of mama ---- */
const briefPlek = (k) => (k.wereld === 'paleis' ? 'in het paleis' : k.stand.level >= 11 ? 'in de kleedkamer' : 'in het spel');
function briefVel(k) {
  vel.innerHTML = `<form data-form="brief" data-kind="${k.id}"><h2 id="velKop">Briefje voor ${esc(k.naam)}</h2><p>Schrijf wat er goed ging. Punten horen er niet bij.</p>
    <label class="veld">Wat ging er goed?<textarea name="tekst" maxlength="300" rows="4" required></textarea></label>
    <label class="veld">Van<input name="van" maxlength="20" required value="${esc(lees('van') || '')}"></label>
    <div class="twee"><button type="button" data-doe="van">Papa</button><button type="button" data-doe="van">Mama</button></div>
    <p class="fout" role="alert"></p><button class="groot">Briefje bezorgen</button><button type="button" class="breed" data-doe="sluit">Annuleren</button>
    ${k.briefjes.length ? `<h3>Nog niet gelezen</h3><ul class="log">${k.briefjes.map((b) => `<li><span>${esc(b.tekst)}<small>Van ${esc(b.van)}</small></span><button type="button" data-doe="briefweg" data-id="${b.id}">Weghalen</button></li>`).join('')}</ul>` : ''}</form>`;
  if (!vel.open) vel.showModal(); vel.scrollTop = 0;
}
/* ---- post van de kinderen ---- */
function postKaart() {
  const l = D.kids.filter((k) => k.mee && k.post.length);
  return l.length ? `<section class="kaart post"><h2>Post!</h2>${l.map((k) => `<p>${esc(k.naam)} heeft iets voor jullie gemaakt.</p><button class="hoofd breed" data-doe="post" data-kind="${k.id}">Post van ${esc(k.naam)} openen</button>`).join('')}</section>` : '';
}
// Openen: eerst wat nieuw is. Alles laten zien kan ook, dan met een knop om iets weg te doen.
let postLijst = [];
async function postVel(k, alles) {
  await doe(async () => {
    postLijst = await api.haal('kg_post', `select=id,beeld,aan,gemaakt_op&kind_id=eq.${k.id}${alles ? '&order=gemaakt_op.desc&limit=20' : '&gelezen_op=is.null&order=gemaakt_op'}`);
    if (!alles) for (const p of postLijst) await api.wijzig('kg_post', 'id=eq.' + p.id, { gelezen_op: new Date().toISOString() });
  }) && toonPost(k, alles);
}
function toonPost(k, alles) {
  const wanneer = (p) => dagNaam(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date(p.gemaakt_op)));
  vel.innerHTML = `<h2 id="velKop">Post van ${esc(k.naam)}</h2>${postLijst.length ? postLijst.map((p) => `<figure class="postkaart"><img src="${esc(p.beeld)}" alt="Tekening van ${esc(k.naam)}"><figcaption>${p.aan ? `Voor ${esc(p.aan)}, ` : ''}${esc(wanneer(p))}</figcaption>${alles ? `<button data-doe="postweg" data-kind="${k.id}" data-id="${p.id}">Weggooien</button>` : ''}</figure>`).join('') : '<p>Er is geen post.</p>'}
    <div class="twee"><button data-doe="brief" data-kind="${k.id}">Briefje terug</button><button class="hoofd" data-doe="sluit">Sluiten</button></div>`;
  if (!vel.open) vel.showModal(); vel.scrollTop = 0;
}

/* ---- papa en mama doen mee ---- */
function grotenKaart() {
  const l = D.ouders.filter((o) => o.mee && o.taken.length);
  return l.length ? `<section class="kaart groten"><h2>Jullie taken</h2><p class="klein">De kinderen vinken dit af in het spel. Alles van vandaag klaar? Dan zit je op de tribune.</p>${l.map((o) => `<h3>${esc(o.naam)}<b>${o.klaar ? 'Op de tribune' : ''}</b></h3><ul class="log">${o.taken.map((t) => `<li>${plaatje(t)}<span>${esc(t.naam)}${t.soort === 'week' ? '<small>Deze week</small>' : ''}</span><b>${t.gedaan ? 'Gedaan' : 'Nog open'}</b></li>`).join('')}</ul>`).join('')}</section>` : '';
}
function grotenInstelling() {
  if (!D.ouders.length) return '';
  return `<section class="kaart"><h2>Papa en mama doen mee</h2><p>Geef jezelf een paar taken. De kinderen vinken ze af in het spel. Is alles van vandaag klaar, dan zit jouw poppetje op de tribune bij de turnshow of het toernooi. Punten zijn er alleen voor de kinderen.</p>
    ${D.ouders.map((o) => (!o.mee ? `<button class="breed" data-doe="groot" data-ouder="${o.id}">${esc(o.eigen)} doet mee</button>` : `<div class="mens"><canvas class="pop" data-groot="${o.id}" aria-hidden="true"></canvas><h3>${esc(o.naam)}</h3><button data-doe="groot" data-ouder="${o.id}">Poppetje en naam</button></div>
      <ul class="log beheer">${o.taken.map((t) => `<li><button data-doe="groottaak" data-ouder="${o.id}" data-taak="${t.id}">${plaatje(t)}<span>${esc(t.naam)}<small>${SOORT[t.soort]}</small></span></button></li>`).join('')}</ul><button class="breed" data-doe="groottaak" data-ouder="${o.id}">Taak toevoegen</button>`)).join('')}</section>`;
}
// Naam en uiterlijk van papa of mama, met een voorbeeld dat meteen meeverandert.
function grootVel(o) {
  const u = { haar: 'bruin', kapsel: 'kort', huid: 'licht', trui: 'blauw', extra: '', ...o.uiterlijk };
  const kies = (naam, kop, l) => `<label class="veld">${kop}<select name="${naam}">${l.map(([w, t]) => `<option value="${w}" ${w === u[naam] ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  vel.innerHTML = `<form data-form="groot" data-ouder="${o.id}"><h2 id="velKop">${o.gekozen ? 'Poppetje en naam' : esc(o.eigen) + ' doet mee'}</h2>
    <canvas class="voorbeeld" width="360" height="300" aria-hidden="true"></canvas>
    <label class="veld">Hoe noemen de kinderen je?<input name="van" maxlength="20" required value="${o.gekozen ? esc(o.naam) : ''}"></label>
    <div class="twee"><button type="button" data-doe="van">Papa</button><button type="button" data-doe="van">Mama</button></div>
    <div class="twee keuzes">${kies('haar', 'Haarkleur', HAAR)}${kies('kapsel', 'Kapsel', KAPSEL)}${kies('huid', 'Huidskleur', HUID)}${kies('trui', 'Trui', TRUI)}</div>${kies('extra', 'Verder', EXTRA)}
    ${o.gekozen ? '' : `<p class="klein">Je begint met: ${STARTTAKEN.map((t) => t.naam.toLowerCase()).join(', ')}. Dat pas je daarna aan.</p>`}
    <p class="fout" role="alert"></p><button class="groot">Opslaan</button><div class="twee"><button type="button" data-doe="sluit">Annuleren</button>${o.mee ? `<button type="button" class="min" data-doe="grootstop" data-ouder="${o.id}">Niet meer meedoen</button>` : ''}</div></form>`;
  tekenGroot(); if (!vel.open) vel.showModal(); vel.scrollTop = 0;
}
const grootKeuze = (v) => ({ haar: v.haar, kapsel: v.kapsel, huid: v.huid, trui: v.trui, extra: v.extra });
function tekenGroot() {
  const e = vel.querySelector('canvas.voorbeeld'), c = e.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 180, 150);
  figuur(c, 90, 143, 1.08, { look: ouderLook(grootKeuze(Object.fromEntries(new FormData(e.closest('form'))))), houding: { blij: 1, a: [0.3, 0.3, -0.3, -0.3] } });
}
function grootTaakVel(o, t) {
  const n = t || { naam: '', soort: 'dag' };
  vel.innerHTML = `<form data-form="groottaak" data-ouder="${o.id}" data-taak="${t ? t.id : ''}"><h2 id="velKop">${t ? 'Taak wijzigen' : 'Nieuwe taak'} voor ${esc(o.naam)}</h2>
    <label class="veld">Naam<input name="naam" maxlength="60" required value="${esc(n.naam)}"></label>${beeldKeuze(n)}
    <label class="veld">Soort<select name="hoevaak"><option value="dag" ${n.soort === 'dag' ? 'selected' : ''}>Elke dag</option><option value="week" ${n.soort === 'week' ? 'selected' : ''}>Eén keer per week</option></select></label>
    <p class="fout" role="alert"></p><button class="groot">Opslaan</button><div class="twee"><button type="button" data-doe="sluit">Annuleren</button>${t ? `<button type="button" class="min" data-doe="groottaakweg" data-taak="${t.id}">Taak stoppen</button>` : ''}</div></form>`;
  if (!vel.open) vel.showModal(); vel.scrollTop = 0;
}

/* ---- speeltijd en moeilijkheid ---- */
const MOEILIJK = { makkelijk: 'Makkelijk', gewoon: 'Gewoon', moeilijk: 'Moeilijk' };
const MINUTEN = [10, 15, 20, 30, 45, 60, 90];
const klokTekst = (t) => `${String(t).slice(0, 5).replace(':', '.')} uur`;
const speelInstelling = (k) => `<label class="veld">Hoe moeilijk is het spel?<select data-doe="moeilijk" data-kind="${k.id}">${Object.entries(MOEILIJK).map(([w, n]) => `<option value="${w}" ${w === k.moeilijk ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="twee keuzes"><label class="veld">Speeltijd per dag<select data-doe="speeltijd" data-kind="${k.id}"><option value="">Onbeperkt</option>${[...new Set([...MINUTEN, ...(k.speeltijd ? [k.speeltijd] : [])])].sort((a, b) => a - b).map((m) => `<option value="${m}" ${m === k.speeltijd ? 'selected' : ''}>${m} minuten</option>`).join('')}</select></label>
    <label class="veld">Niet meer na<select data-doe="speeltot" data-kind="${k.id}"><option value="">Geen grens</option>${[...new Set([...TIJDEN, ...(k.speel_tot ? [k.speel_tot.slice(0, 5)] : [])])].sort().map((t) => `<option value="${t}" ${k.speel_tot && t === k.speel_tot.slice(0, 5) ? 'selected' : ''}>${klokTekst(t)}</option>`).join('')}</select></label></div>`;
function speelKaart(k) {
  const n = Math.round(k.gespeeld / 60), r = speelruimte(k, minuut()), grens = k.speeltijd || k.speel_tot, extra = k.extra_tot && new Date(k.extra_tot) > Date.now();
  const regels = [k.speeltijd ? `${k.speeltijd} minuten per dag` : '', k.speel_tot ? `niet meer na ${klokTekst(k.speel_tot)}` : ''].filter(Boolean).join(', ');
  return `<section class="kaart"><h2>Speeltijd</h2><p>Vandaag ${n === 1 ? '1 minuut' : n + ' minuten'} gespeeld.${grens ? ` Afgesproken: ${regels}.` : ''}</p>
    ${grens ? `<p><b>${!r.open ? 'Het poppetje slaapt.' : extra ? `Er mag extra gespeeld worden tot ${klokTekst(new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' }).format(new Date(k.extra_tot)))}.` : `Nog ${Math.ceil(r.over / 60)} minuten.`}</b></p><button data-doe="langer" data-kind="${k.id}">15 minuten extra</button>` : '<p class="klein">Een grens instellen kan bij Ouders.</p>'}</section>`;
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
  const punten = status === 'open' || status === 'eerder' ? '+' + t.plus : pt(x.rij.punten), reeks = (k.reeksen.find((r) => r.taak === t.id) || {}).nu || 0;
  const vast = status === 'eerder' || status === 'hersteld';
  return `<li class="metuitleg"><button class="taak ${status}" data-doe="zet" data-kind="${k.id}" data-taak="${t.id}" data-dag="${dag}" data-aan="${status !== 'ja'}" aria-pressed="${status === 'ja' || status === 'eerder'}" ${vast ? 'disabled' : ''}>
    <i class="vink" aria-hidden="true"></i>${plaatje(t)}<span><b>${esc(t.naam)}</b><small>${uitleg}${klaar && status === 'open' && x.moet ? ' (nieuw)' : ''}</small>${reeks > 1 ? `<small class="reeks">${reeks} dagen op rij</small>` : ''}</span><em>${punten}</em></button>${uitlegKnop(t, k)}</li>`;
}
// Uitleg bekijken of laten voorlezen. Dat mag ook zonder pincode.
const uitlegKnop = (t, k, tekst = '') => (t.uitleg || kanLezen() ? `<button class="uitlegknop" data-doe="uitleg" data-kind="${k.id}" data-taak="${t.id}" ${tekst ? '' : `aria-label="Uitleg bij ${esc(t.naam)}"`}>${LUID}${tekst}</button>` : '');
function uitlegVel(t) {
  const stappen = (t.uitleg || '').split('\n').map((s) => s.trim()).filter(Boolean);
  vel.innerHTML = `<div class="zomoet">${plaatje(t)}<h2 id="velKop">${esc(t.naam)}</h2>${stappen.length ? `<ol>${stappen.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : '<p>Hier staat nog geen uitleg. Die kun je bij Ouders toevoegen.</p>'}
    ${OPRUIM.includes(t.plaatje || raad(t.naam)) ? `<button data-doe="race" data-kind="${t.kind_id}">Opruimrace op muziek</button>` : ''}
    <div class="twee">${kanLezen() ? `<button data-doe="nogeens" data-taak="${t.id}">${LUID}Nog een keer</button>` : ''}<button class="hoofd" data-doe="sluit">Sluiten</button></div></div>`;
  vel.showModal(); zeg(t.naam, t.uitleg);
}
// Opruimrace: vijf minuten op muziek. Daarna kun je de opruimtaken van vandaag die nog open staan meteen afvinken.
const OPRUIM = ['kamer', 'was', 'vouwen', 'afruimen', 'bed'];
function beginRace(k) {
  const open = k.pauze ? [] : takenVan(D.v, k.taken, k.regels).filter((x) => x.status === 'open' && OPRUIM.includes(x.taak.plaatje || raad(x.taak.naam))).map((x) => x.taak);
  const volgorde = (t) => OPRUIM.indexOf(t.plaatje || raad(t.naam));
  race({
    naam: k.naam, wereld: k.wereld, look: uiterlijkVan(k.id), taken: open.sort((a, b) => volgorde(a) - volgorde(b)), stil: () => !!lees('stil'), zetStil: (s) => bewaar('stil', s ? 1 : null), naAfloop: () => tekenPoppen(),
    afvinken: (taak) => { const werk = () => DOEN.zet({ taak, dag: D.v, aan: 'true' }); if (mag()) werk(); else vraagPin(werk); }
  });
}
const taakBij = (id) => D.kids.flatMap((k) => k.taken).find((t) => t.id === id);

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
  const s = k.stand, vrij = !k.pauze && opPauze(k, dag);
  scherm.innerHTML = `<header class="boven">${knopTerug('#/')}</header>
    <section class="held ${k.wereld}">${poppetje(k)}<div><h1>${esc(k.naam)}</h1><p class="level">Level ${Math.min(80, s.level)}</p>${balk(s)}${s.vast >= 5 ? `<p class="klein">Level ${s.vast} is gehaald en raak je niet meer kwijt.</p>` : ''}</div></section>
    ${k.pauze ? '<p class="pauze">Op pauze. Er gaan geen punten af.</p>' : vrij ? '<p class="pauze">Deze dag stond op pauze. Er gaan geen punten af.</p>' : ''}
    ${D.g >= k.begonnen ? `<div class="kies" role="group" aria-label="Dag"><button data-doe="dag" data-kind="${k.id}" data-dag="${D.g}" aria-pressed="${dag === D.g}">Gisteren</button><button data-doe="dag" data-kind="${k.id}" data-dag="${D.v}" aria-pressed="${dag === D.v}">Vandaag</button></div>` : ''}
    ${goed.length && dag === D.v ? `<section class="kaart goedmaken"><h2>Nog goed te maken</h2><p>Doe het vandaag alsnog, dan vervallen de minpunten.</p><ul class="taken">${goed.map((r) => `<li><button class="taak" data-doe="herstel" data-id="${r.id}"><i class="vink" aria-hidden="true"></i><span><b>${esc(naamVan(r))}</b><small>${r.datum === D.g ? 'Van gisteren' : 'Van vandaag'}</small></span><em>${pt(r.punten)} vervalt</em></button></li>`).join('')}</ul></section>` : ''}
    ${deel('Elke dag', lijst.filter((x) => x.taak.soort === 'dag'))}
    ${deel('Deze week', lijst.filter((x) => x.taak.soort === 'week'))}
    ${deel('Bonus', lijst.filter((x) => x.taak.soort === 'bonus'))}
    ${dag === D.v && ochtendOpen(k) ? `<a class="knop hoofd groot" href="#/rondje/${k.id}/${dag}/ochtend">Ochtendrondje</a>` : ''}
    ${k.pauze || vrij ? '' : k.klaar.has(dag) ? '<p class="gedaan">Avondrondje klaar. Verbeteren kan door op een taak te tikken.</p>' : `<a class="knop groot ${dag === D.v && ochtendOpen(k) ? '' : 'hoofd'}" href="#/rondje/${k.id}/${dag}">Avondrondje${dag === D.g ? ' van gisteren' : ''}</a>`}
    ${dag === D.v && !k.pauze ? `<section class="kaart luister"><h2>Luisteren</h2>
      <div class="drie"><button class="plus" data-doe="luister" data-kind="${k.id}" data-soort="meteen" ${lu.meteen ? '' : 'disabled'}>Meteen geluisterd<em>+5</em></button>
      <button data-doe="luister" data-kind="${k.id}" data-soort="waarschuwing" ${lu.waarschuwing ? '' : 'disabled'}>Waarschuwing<em>0</em></button>
      <button class="min" data-doe="luister" data-kind="${k.id}" data-soort="niet" ${lu.niet ? '' : 'disabled'}>Niet geluisterd<em>−5</em></button></div>
      <p class="klein">${lu.aantalNiet >= 3 ? 'Vandaag gaan hier geen punten meer af.' : lu.niet ? 'Er is gewaarschuwd.' : 'Eerst een waarschuwing, daarna pas minpunten.'}</p>
      ${vandaagLuister.length ? `<ul class="log">${vandaagLuister.map((r) => `<li><span>${uitslagNaam(r)}</span><b>${pt(r.punten)}</b><button data-doe="weg" data-id="${r.id}" aria-label="${naamVan(r)} weghalen">Weghalen</button></li>`).join('')}</ul>` : ''}</section>` : ''}
    <section class="kaart"><h2>Opruimrace</h2><p>Vijf minuten opruimen op muziek. ${esc(k.naam)} loopt mee naar de speelgoedkist.</p><button data-doe="race" data-kind="${k.id}">Naar de race</button></section>
    <section class="kaart"><h2>Briefje schrijven</h2><p>Wat ging er goed? ${esc(k.naam)} vindt je briefje ${briefPlek(k)}.</p>${k.briefjes.length ? `<p class="klein">${k.briefjes.length === 1 ? 'Eén briefje is' : k.briefjes.length + ' briefjes zijn'} nog niet gelezen.</p>` : ''}<button data-doe="brief" data-kind="${k.id}">Briefje schrijven</button><button data-doe="postalles" data-kind="${k.id}">Post van ${esc(k.naam)}</button></section>
    ${speelKaart(k)}
    ${logboek.length ? `<details class="kaart"><summary>Punten van de laatste dagen</summary>${logboek.map((d) => `<h3>${esc(dagNaam(d))}<b>${pt(puntenOp(k, d))}</b></h3><ul class="log">${k.regels.filter((r) => r.datum === d && r.punten).map((r) => `<li><span>${esc(uitslagNaam(r))}</span><b>${pt(r.punten)}</b></li>`).join('')}</ul>`).join('')}</details>` : ''}`;
}

/* ---- ochtend- en avondrondje: één vraag per scherm ---- */
// antw per taak: 'ja', 'nee' of 'later'. Bij 'later' blijft de taak open en is het rondje nog niet klaar.
function beginRondje(k, dag, deel) {
  rondje = { id: k.id, dag, deel, ...rondjeVan(deel, dag, k.taken, k.regels), stap: 0, antw: {}, uitslag: null, gelezen: -1 };
}
function rondjeScherm(k) {
  const r = rondje, n = r.vragen.length + (r.extra.length ? 1 : 0), ochtend = r.deel === 'ochtend', vandaag = r.dag === D.v;
  if (r.uitslag) return uitslagScherm(k);
  const stappen = `<div class="stappen" aria-label="Vraag ${Math.min(r.stap + 1, n)} van ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < r.stap ? 'klaar' : i === r.stap ? 'nu' : ''}"></i>`).join('')}</div>`;
  const kop = `<header class="boven">${r.stap ? '<button class="terug" data-doe="vorige">Vorige</button>' : knopTerug('#/')}<span>${esc(k.naam)}, ${r.dag === D.v ? 'vandaag' : 'gisteren'}</span></header>${stappen}`;
  if (r.stap < r.vragen.length) {
    const t = r.vragen[r.stap];
    scherm.innerHTML = `${kop}<section class="vraag ${k.wereld}"><div class="samenbeeld">${poppetje(k)}${plaatje(t)}</div><h1 tabindex="-1">${esc(t.naam)}</h1>${uitlegKnop(t, k, t.uitleg ? 'Uitleg' : 'Voorlezen')}<p>Gedaan?</p>
      <button class="ja" data-doe="antwoord" data-antw="ja">Ja, gedaan</button>${ochtend ? '<button class="nee" data-doe="antwoord" data-antw="later">Nog niet</button>' : vandaag ? '<div class="twee"><button class="nee" data-doe="antwoord" data-antw="later">Komt nog</button><button class="nee" data-doe="antwoord" data-antw="nee">Niet gedaan</button></div>' : '<button class="nee" data-doe="antwoord" data-antw="nee">Nee, niet gedaan</button>'}</section>`;
    if (vanzelf() && r.gelezen !== r.stap) zeg(t.naam, 'Gedaan?');
    r.gelezen = r.stap;
  } else if (r.extra.length) {
    scherm.innerHTML = `${kop}<section class="vraag ${k.wereld}">${poppetje(k)}<h1 tabindex="-1">Nog meer gedaan?</h1><p>Tik aan wat gelukt is. Niet gedaan kost ${r.dag === D.v ? 'vandaag ' : ''}niets.</p>
      <div class="extra">${r.extra.map((t) => `<button data-doe="extra" data-taak="${t.id}" aria-pressed="${r.antw[t.id] === 'ja'}">${plaatje(t)}<span>${esc(t.naam)}</span><em>+${t.plus}</em></button>`).join('')}</div>
      <button class="ja" data-doe="rondklaar">Klaar</button></section>`;
  } else {
    scherm.innerHTML = `${kop}<section class="vraag ${k.wereld}">${poppetje(k)}<h1 tabindex="-1">${n ? 'Alles is ingevuld' : 'Er staat niets meer open'}</h1><button class="ja" data-doe="rondklaar">Klaar</button></section>`;
  }
}
async function rondjeKlaar() {
  const r = rondje, oud = kind(r.id).stand, reeksen = kind(r.id).reeksen, wasKlaar = D.samen.klaar;
  const met = (a) => [...r.vragen, ...r.extra].filter((t) => r.antw[t.id] === a).map((t) => t.id), klaar = r.deel === 'avond' && !met('later').length;
  return doe(async () => {
    if (klaar || met('ja').length || met('nee').length) await api.rpc('kg_rondje', { p_kind: r.id, p_datum: r.dag, p_gedaan: met('ja'), p_niet: met('nee'), p_klaar: klaar });
    r.uitslag = { oud, later: r.vragen.filter((t) => r.antw[t.id] === 'later') };
    await laad();
    r.uitslag.samen = D.samen.klaar && !wasKlaar;
    r.uitslag.stickers = nieuweStickers(reeksen, kind(r.id).reeksen).map((s) => ({ ...s, taak: kind(r.id).taken.find((t) => t.id === s.taak) })).filter((s) => s.taak);
  });
}
function uitslagScherm(k) {
  const { oud, later, stickers = [] } = rondje.uitslag, s = k.stand, som = puntenOp(k, rondje.dag), ochtend = rondje.deel === 'ochtend';
  const mis = k.regels.filter((x) => x.datum === rondje.dag && x.uitkomst === 'nee' && x.soort === 'taak').length;
  const kop = s.level > 80 && oud.level <= 80 ? 'Alle 80 levels gehaald!' : s.level > oud.level ? `Level ${s.level} gehaald!` : s.level < oud.level ? `Terug naar level ${s.level}` : later.length ? (ochtend && som > 0 ? 'Goed begin!' : 'Bijna klaar') : som > 0 ? (ochtend ? 'Goed begin van de dag!' : 'Goed gedaan!') : 'Morgen weer een kans';
  scherm.innerHTML = `<section class="vraag uitslag ${k.wereld}">${poppetje(k, som > 0 ? 'data-blij' : '')}<h1 tabindex="-1">${kop}</h1><p class="som">${pt(som)}</p><p>punten ${rondje.dag === D.v ? 'vandaag' : 'gisteren'}</p>${balk(s)}${k.kiezen ? `<p><b>${esc(k.naam)} mag iets nieuws kiezen!</b></p>` : ''}${stickers.length ? `<div class="stickers">${stickers.map((s) => `<p>${sticker(s.taak, s.n)}<span><b>Nieuwe sticker!</b> ${s.n} dagen op rij: ${esc(s.taak.naam)}</span></p>`).join('')}</div>` : ''}${rondje.uitslag.samen ? `<p><b>Samen het weekdoel gehaald!</b></p><button class="ja" data-doe="feest">Naar het feest</button>` : ''}
    ${later.length ? `<p><b>Komt nog:</b> ${later.map((t) => esc(t.naam)).join('; ')}.</p><p class="klein">${ochtend ? 'Dat vraagt het avondrondje nog een keer.' : 'Doe daarna het avondrondje nog een keer. Vergeten? Dan kan het morgen ook nog.'}</p>` : ''}
    ${mis && !ochtend ? `<p class="klein">${mis === 1 ? 'Eén taak is' : mis + ' taken zijn'} niet gedaan. ${rondje.dag === D.v ? 'Morgen' : 'Vandaag'} kan ${esc(k.naam)} dat nog goedmaken.</p>` : ''}
    ${speelKnop(k)}<a class="knop ja" href="#/">Klaar</a></section>`;
  if (vanzelf() && !rondje.uitslag.getoond) zeg(kop, k.kiezen ? `${k.naam} mag iets nieuws kiezen!` : '', ...stickers.map((s) => `Nieuwe sticker! ${s.n} dagen op rij: ${s.taak.naam}`));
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
// Cijfertoetsen voor de pincode. klaar(cijfers) geeft een fouttekst terug, of niets als het goed is.
function toonPad(waar, kop, tekst, klaar, vergeten = true) {
  pad = { waar, klaar, cijfers: '' };
  waar.innerHTML = `${waar === scherm ? `<header class="boven">${knopTerug('#/')}</header>` : ''}<div class="pincode ${waar === scherm ? 'kaart welkom' : ''}"><h2${waar === vel ? ' id="velKop"' : ''}>${kop}</h2><p>${tekst}</p>
    <div class="stippen" role="img" aria-label="0 van 4 cijfers"><i></i><i></i><i></i><i></i></div><p class="fout" role="alert"></p>
    <div class="cijfers">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => `<button type="button" data-cijfer="${c}">${c}</button>`).join('')}<span></span><button type="button" data-cijfer="0">0</button><button type="button" data-cijfer="wis" aria-label="Laatste cijfer wissen">Wis</button></div>
    ${vergeten ? '<button type="button" data-doe="pinvergeten">Pincode vergeten?</button>' : ''}${waar === vel ? '<button type="button" data-doe="sluit">Annuleren</button>' : ''}</div>`;
  if (waar === vel && !vel.open) vel.showModal();
}
async function cijfer(c) {
  const p = pad, zeker = () => pad === p && p.waar.querySelector('.stippen');
  if (!p || p.bezig || !zeker()) return;
  const stip = () => { const e = zeker(); if (!e) return; e.setAttribute('aria-label', p.cijfers.length + ' van 4 cijfers'); [...e.children].forEach((i, n) => i.classList.toggle('vol', n < p.cijfers.length)); };
  p.cijfers = c === 'wis' ? p.cijfers.slice(0, -1) : p.cijfers + c; stip();
  p.waar.querySelector('.fout').textContent = '';
  if (p.cijfers.length < 4) return;
  p.bezig = true;
  let mis;
  try { mis = await p.klaar(p.cijfers); } catch (e) { if (e.uitgelogd) { if (vel.open) vel.close(); return fout(e); } mis = e.message; }
  p.bezig = false; p.cijfers = ''; stip();
  if (mis && zeker()) p.waar.querySelector('.fout').textContent = mis;
}
async function pinGoed(c) {
  const r = await api.rpc('kg_pin_klopt', { p_pin: c });
  if (r === 'nee') return 'Dat klopt niet.';
  if (r === 'wacht') return 'Te vaak fout. Wacht een minuut.';
  ouder = true; code = c; bewaar('speelstand', null);
}
// Vraagt eerst de pincode en doet daarna het werk.
const vraagPin = (werk) => toonPad(vel, 'Voor ouders', 'Vul de pincode in.', async (c) => { const mis = await pinGoed(c); if (mis) return mis; vel.close(); toon(); werk(); });
const pinScherm = () => toonPad(scherm, 'Voor ouders', 'Vul de pincode in.', async (c) => { const mis = await pinGoed(c); if (mis) return mis; toon(); });
function kiesPin() {
  let eerste = null;
  const vraag = (kop, tekst) => { vel.querySelector('#velKop').textContent = kop; vel.querySelector('#velKop + p').textContent = tekst; };
  const begin = ['Kies een pincode', 'Kies vier cijfers. De pincode geldt op alle telefoons.'];
  toonPad(vel, ...begin, async (c) => {
    if (eerste === null) { eerste = c; vraag('Nog een keer', 'Vul dezelfde pincode nog een keer in.'); return; }
    if (c !== eerste) { eerste = null; vraag(...begin); return 'Dat was niet hetzelfde. Kies opnieuw.'; }
    const r = await api.rpc('kg_pin_zet', { p_nieuw: c, p_oud: code });
    if (r !== 'ja') { vel.close(); code = null; return meld('Dat lukte niet. Vul eerst de oude pincode in.', true); }
    pin = true; bewaar('pin', true); ouder = true; code = c; bewaar('speelstand', null);
    vel.close(); toon(); meld('De pincode is ingesteld.');
  }, false);
}
function pinVergeten() {
  pad = null;
  vel.innerHTML = `<form data-form="vergeten"><h2 id="velKop">Pincode vergeten</h2><p>Log in met het wachtwoord van de Gezinsplanner. Daarna kies je een nieuwe pincode.</p>
    <label class="veld">E-mailadres<input name="mail" type="email" autocomplete="username" required value="${esc(api.mijnMail())}"></label>
    <label class="veld">Wachtwoord<input name="wachtwoord" type="password" autocomplete="current-password" required></label>
    <p class="fout" role="alert"></p><button class="groot">Verder</button><button type="button" data-doe="sluit">Annuleren</button></form>`;
  if (!vel.open) vel.showModal();
}
// Staat de telefoon op spelen, dan komt een kind niet bij de taken zonder pincode (of rekensom, als er nog geen pincode is).
function slot(k) {
  if (pin) pinScherm(); else rekensom();
  scherm.querySelector('.boven').innerHTML = `<button class="hoofd" data-doe="speel" data-kind="${k.id}">Verder spelen</button>`;
}
function rekensom() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  scherm.innerHTML = `<header class="boven">${knopTerug('#/')}</header><form class="kaart welkom" data-form="som" data-goed="${a * b}"><h1>Voor ouders</h1>
    <label class="veld">Hoeveel is ${a} × ${b}?<input name="som" inputmode="numeric" autocomplete="off" required></label><p class="fout" role="alert"></p><button class="groot">Verder</button></form>`;
}
function ouders() {
  scherm.innerHTML = `<header class="boven">${knopTerug('#/')}<h1>Ouders</h1></header><a class="knop hoofd groot" href="#/week">Weekoverzicht</a>${pinInstelling()}${meldInstelling()}${leesInstelling()}${D.kids.filter((k) => k.mee).map((k) => `<section class="kaart"><h2>${esc(k.naam)}</h2>
    <label class="schakel"><input type="checkbox" data-doe="pauze" data-kind="${k.id}" ${k.pauze ? 'checked' : ''}><span><b>Pauze</b><small>Bij ziekte, vakantie of logeren. Er gaan geen punten af. Zet hem uit op de dag dat alles weer meetelt.</small></span></label>
    <label class="veld">Wereld<select data-doe="wereld" data-kind="${k.id}">${Object.entries(WERELD).map(([w, n]) => `<option value="${w}" ${w === k.wereld ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    ${speelInstelling(k)}
    <h3>Taken</h3><ul class="log beheer">${k.taken.filter((t) => t.actief).map((t) => `<li><button data-doe="taak" data-kind="${k.id}" data-taak="${t.id}">${plaatje(t)}<span>${esc(t.naam)}<small>${SOORT[t.soort]}${t.soort === 'week' ? ', uiterlijk ' + WEEKDAGEN[t.uiterlijk] : ''}${t.ochtend ? ', ochtendrondje' : ''}</small></span><b>+${t.plus}${t.soort === 'bonus' ? '' : ' / −' + t.min}</b></button></li>`).join('')}</ul>
    <div class="twee"><button data-doe="taak" data-kind="${k.id}">Taak toevoegen</button>${ideeenVoor(k.taken, 99).length ? `<button data-doe="ideeen" data-kind="${k.id}">Ideeën</button>` : ''}</div></section>`).join('')}${grotenInstelling()}${kopieInstelling()}
    <section class="kaart"><h2>Zo werken de punten</h2><ul class="uitleg">
      <li>Minpunten komen er alleen bij als jullie het avondrondje invullen. Vergeten? Dan kan het de volgende dag nog.</li>
      <li>Het ochtendrondje geeft alleen pluspunten. Wat dan nog niet gedaan is, vraagt het avondrondje nog een keer.</li><li>Bij ‘Komt nog’ blijft een taak open. Vul hem later die avond in, of de volgende dag.</li>
      <li>Een gemiste taak is de volgende dag goed te maken.</li><li>Een kind zakt hoogstens één level per week.</li><li>Level 5, 10, 15 enzovoort raak je niet meer kwijt.</li><li>Elke gedane taak is een oefenbeurt in het spel, hoogstens 10 gespaard. Per 50 punten mag een kind iets kiezen, vanaf level 11 per 100 punten. Vanaf level 21 zijn dat drie keuzes per level.</li><li>Samen deze week: halen de kinderen samen drie kwart van alle klusjes, dan is er een feest in het spel. Tafel dekken en afruimen tellen extra mee. Dagen op pauze tellen niet mee.</li><li>Reeksen: bij 7, 14, 30 en meer dagen achter elkaar komt er een sticker in het album. Een dag gemist kost niets extra: de reeks begint gewoon opnieuw. Goedgemaakt, pauze en niet ingevuld breken de reeks niet.</li><li>Moeilijkheid: bij makkelijk krijgt een kind meer speling bij tikken en mikken, bij moeilijk minder. De punten blijven gelijk.</li><li>Speeltijd: is de tijd op, dan gaat het poppetje slapen. Een oefening die al bezig is, mag eerst af. De opruimrace, het album en post sturen kan altijd. Extra tijd geef je op het scherm van het kind.</li><li>Een ongelukje in de broek kost nooit punten.</li></ul></section>
    <button data-doe="uitloggen">Uitloggen</button>`;
}
const TIJDEN = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
function meldInstelling() {
  if (!kanMelden()) return '<section class="kaart"><h2>Avondmelding</h2><p>Dat kan hier niet. Zet de app op je startscherm en open hem daar.</p></section>';
  return `<section class="kaart"><h2>Avondmelding</h2><label class="schakel"><input type="checkbox" data-doe="melding" ${melding ? 'checked' : ''}><span><b>Melding op deze telefoon</b><small>Alleen als het avondrondje nog niet is ingevuld.</small></span></label>
    ${melding ? `<label class="veld">Hoe laat<select data-doe="meldtijd">${TIJDEN.map((t) => `<option value="${t}" ${t === melding.tijd ? 'selected' : ''}>${t.replace(':', '.')} uur</option>`).join('')}</select></label>` : ''}</section>`;
}
function kopieInstelling() {
  const laatst = lees('kopie');
  return `<section class="kaart"><h2>Reservekopie</h2><p>Bewaar alle punten, spullen, briefjes, tekeningen en foto's in één bestand. Zet dat bestand op een veilige plek. De namen en foto's van jullie gezin staan erin.</p>${laatst ? `<p class="klein">Laatste keer op deze telefoon: ${esc(dagNaam(laatst))}.</p>` : ''}<button data-doe="kopie">Reservekopie maken</button></section>`;
}
function pinInstelling() {
  if (!pin) return '<section class="kaart"><h2>Pincode</h2><p>Kies een pincode, dan kunnen alleen jullie taken invullen.</p><button class="hoofd" data-doe="pinkies">Pincode kiezen</button></section>';
  return `<section class="kaart"><h2>Pincode</h2><label class="schakel"><input type="checkbox" data-doe="pinouders" ${lees('pinouders') ? '' : 'checked'}><span><b>Ook bij taken en rondjes</b><small>Op deze telefoon. Uit: alleen bij Ouders en na het spelen.</small></span></label>
    <button data-doe="pinkies">Pincode wijzigen</button></section>`;
}
function leesInstelling() {
  if (!kanLezen()) return '<section class="kaart"><h2>Voorlezen</h2><p>Deze telefoon heeft geen Nederlandse stem. Die kun je toevoegen bij de instellingen voor tekst-naar-spraak.</p></section>';
  return `<section class="kaart"><h2>Voorlezen</h2><label class="schakel"><input type="checkbox" data-doe="voorlezen" ${vanzelf() ? 'checked' : ''}><span><b>Vanzelf voorlezen</b><small>De vragen in de rondjes en de teksten in het spel, op deze telefoon.</small></span></label></section>`;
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
const beeldKeuze = (n) => `<fieldset class="beelden"><legend>Plaatje</legend><label><input type="radio" name="plaatje" value="" ${n.plaatje ? '' : 'checked'}><span id="vanzelf">${teken(raad(n.naam))}</span><small>Vanzelf</small></label>${KEUZES.map((p) => `<label><input type="radio" name="plaatje" value="${p.id}" ${p.id === n.plaatje ? 'checked' : ''}><span>${teken(p.id)}</span><small>${p.naam}</small></label>`).join('')}</fieldset>`;
function taakVel(k, t, idee, stap) {
  const n = t || idee || { naam: '', soort: 'dag', plus: 10, min: 5, uiterlijk: 7, uitleg: '', ochtend: false };
  vel.innerHTML = `<form data-form="taak" data-kind="${k.id}" data-taak="${t ? t.id : ''}" data-stap="${stap || ''}"><h2 id="velKop">${t ? 'Taak wijzigen' : 'Nieuwe taak'} voor ${esc(k.naam)}</h2>
    <label class="veld">Naam<input name="naam" maxlength="60" required value="${esc(n.naam)}"></label>
    ${beeldKeuze(n)}
    <label class="veld">Soort<select name="soort">${Object.entries(SOORT).map(([w, s]) => `<option value="${w}" ${w === n.soort ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label class="veld" data-bij="week">Uiterlijk op<select name="uiterlijk">${WEEKDAGEN.slice(1).map((d, i) => `<option value="${i + 1}" ${i + 1 === (n.uiterlijk || 7) ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
    <div class="twee"><label class="veld">Gedaan<input name="plus" type="number" min="0" max="100" required value="${n.plus}"></label><label class="veld" data-bij="dag week">Niet gedaan, eraf<input name="min" type="number" min="0" max="100" required value="${n.min}"></label></div>
    <label class="veld">Uitleg, elke regel is een stap<textarea name="uitleg" maxlength="400" rows="4">${esc(n.uitleg)}</textarea></label>
    <label class="schakel"><input type="checkbox" name="ochtend" ${n.ochtend ? 'checked' : ''}><span><b>In het ochtendrondje</b><small>Voor taken die 's ochtends al klaar kunnen zijn.</small></span></label>
    <p class="klein">Punten die al verdiend zijn, veranderen niet.</p><p class="fout" role="alert"></p>
    <button class="groot">Opslaan</button><div class="twee"><button type="button" data-doe="sluit">Annuleren</button>${t ? `<button type="button" class="min" data-doe="taakweg" data-taak="${t.id}">Taak stoppen</button>` : ''}</div></form>`;
  velSoort(); if (!vel.open) vel.showModal(); vel.scrollTop = 0;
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
  const [, waar, id, dag, deel = 'avond'] = location.hash.split('/');
  const k = id && kind(id), nieuw = vorigeHash !== location.hash;
  vorigeHash = location.hash;
  document.body.dataset.sfeer = k ? k.wereld : '';
  if (waar !== 'rondje') { if (rondje) zwijg(); rondje = null; }
  if (pad && pad.waar === scherm) pad = null;
  if (waar === 'kind' && k) kindScherm(k);
  else if (waar === 'rondje' && k && [D.v, D.g].includes(dag) && dag >= k.begonnen && !k.pauze) {
    if (!mag()) pinScherm();
    else {
      if (!rondje || rondje.id !== id || rondje.dag !== dag || rondje.deel !== deel) beginRondje(k, dag, deel === 'ochtend' ? 'ochtend' : 'avond');
      rondjeScherm(k);
    }
  } else if (waar === 'ouders' || waar === 'week') (!ouder ? (pin ? pinScherm() : rekensom()) : waar === 'week' ? weekScherm() : ouders());
  else thuis();
  if (nieuw) { scrollTo(0, 0); scherm.focus({ preventScroll: true }); }
  tekenPoppen();
}
async function ververs() {
  try { await laad(); toon(); } catch (e) { fout(e); return; }
  api.rpc('kg_pin_stand', {}).then((p) => { const anders = p !== pin; pin = p; bewaar('pin', p); if (anders && !stoort()) toon(); }).catch(() => { /* dan blijft de oude stand staan */ });
  meldStand().then((m) => { if (JSON.stringify(m) !== JSON.stringify(melding)) { melding = m; if (!stoort() && !invoer()) toon(); } }).catch(() => { /* dan blijft de oude stand staan */ });
}
const zetMelding = (werk, klaar) => doe(async () => { try { await werk(); } finally { melding = await meldStand(); } }, klaar);
// Vanzelf bijwerken. Niet terwijl iemand iets invult of het avondrondje doet.
const invoer = () => scherm.querySelector('form, .cijfers'); // rekensom of pincode blijft staan
const stoort = () => bezig || !D || !api.ingelogd() || vel.open || document.getElementById('race') || (rondje && !rondje.uitslag) || document.activeElement.matches('select');
async function kijk() {
  if (stoort()) return;
  const n = keer;
  try {
    const nieuw = await haalAlles();
    if (n !== keer || stoort() || afdruk(nieuw) === afdruk(D)) return;
    D = nieuw;
    if (!invoer()) toon();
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
  poppen = [...document.querySelectorAll('canvas[data-pop], canvas[data-groot]')].map((e, i) => {
    const r = e.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1);
    e.width = r.width * d; e.height = r.height * d;
    return { c: e.getContext('2d'), w: r.width, h: r.height, d, look: e.dataset.groot ? ouderLook(groot(e.dataset.groot).uiterlijk) : uiterlijkVan(e.dataset.pop), blij: 'blij' in e.dataset, i };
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
const OUDERWERK = ['begin', 'zet', 'herstel', 'luister', 'weg', 'brief', 'groeija', 'groeinee', 'langer', 'post', 'postalles']; // hiervoor is de pincode nodig
const DOEN = {
  opnieuw: () => ververs(),
  begin: (e) => doe(() => api.rpc('kg_begin', { p_kind: e.kind, p_wereld: e.wereld })),
  zet: (e) => doe(() => api.rpc('kg_zet', { p_taak: e.taak, p_datum: e.dag, p_gedaan: e.aan === 'true' })),
  herstel: (e) => doe(() => api.rpc('kg_herstel', { p_regel: e.id }), 'Goedgemaakt. De minpunten zijn weg.'),
  luister: (e) => doe(() => api.rpc('kg_luister', { p_kind: e.kind, p_soort: e.soort })),
  weg: (e) => doe(() => api.verwijder('kg_regels', 'id=eq.' + e.id), 'Weggehaald.'),
  dag: (e) => { gekozenDag[e.kind] = e.dag; toon(); },
  vorige: () => { rondje.stap--; toon(); },
  antwoord: (e) => {
    const r = rondje; r.antw[r.vragen[r.stap].id] = e.antw; r.stap++; zwijg();
    if (r.deel === 'ochtend' && r.stap >= r.vragen.length) return rondjeKlaar().then((ok) => { if (!ok) { r.stap = r.vragen.length - 1; toon(); } });
    toon();
  },
  extra: (e) => { rondje.antw[e.taak] = rondje.antw[e.taak] === 'ja' ? null : 'ja'; toon(); },
  uitleg: (e) => { const t = taakBij(e.taak); if (t.uitleg || !rondje) uitlegVel(t); else zeg(t.naam); },
  nogeens: (e) => { const t = taakBij(e.taak); zeg(t.naam, t.uitleg); },
  pinlater: () => { bewaar('pinvraag', 1); toon(); meld('Een pincode kiezen kan later nog bij Ouders.'); },
  pinkies: () => (pin && !code ? vraagPin(kiesPin) : kiesPin()),
  pinvergeten: () => pinVergeten(),
  rondklaar: () => rondjeKlaar(),
  taak: (e) => { const k = kind(e.kind); taakVel(k, k.taken.find((t) => t.id === e.taak)); },
  taakweg: async (e) => { if (await doe(() => api.wijzig('kg_taken', 'id=eq.' + e.taak, { actief: false }), 'Taak gestopt.')) vel.close(); },
  sluit: () => vel.close(),
  speel: (e) => { ouder = false; code = null; bewaar('speelstand', e.kind); location.href = 'spel.html'; },
  feest: () => feest(D.kids.filter((k) => k.mee), D.samen.feest),
  week: (e) => { vorigeWeek = !!e.vorige; toon(); },
  race: (e) => { if (vel.open) vel.close(); beginRace(kind(e.kind)); },
  brief: (e) => briefVel(kind(e.kind)),
  briefweg: async (e) => { if (await doe(() => api.verwijder('kg_briefjes', 'id=eq.' + e.id), 'Het briefje is weggehaald.')) vel.close(); },
  van: (e, el) => { vel.querySelector('[name=van]').value = el.textContent; },
  idee: (e) => { welkIdee[e.kind] = (welkIdee[e.kind] || 0) + 1; toon(); },
  ideeen: (e) => ideeenVel(kind(e.kind)),
  groeija: (e) => { const k = kind(e.kind); taakVel(k, null, ideeenVoor(k.taken, 99).find((x) => x.naam === e.naam), e.stap); },
  groeinee: (e) => doe(() => api.voegToe('kg_groei', { kind_id: e.kind, stap: Number(e.stap), antwoord: 'nee' }, 'merge-duplicates'), 'Goed. Over een half jaar komt er een nieuw idee.'),
  langer: (e) => doe(() => api.rpc('kg_speel_extra', { p_kind: e.kind, p_minuten: 15 }), 'Er zijn 15 minuten bij.'),
  post: (e) => postVel(kind(e.kind)),
  postalles: (e) => postVel(kind(e.kind), true),
  postweg: async (e, el) => { // eerst nog een keer vragen: weg is weg
    if (!el.dataset.zeker) { el.dataset.zeker = 1; el.textContent = 'Echt weggooien?'; el.classList.add('min'); return; }
    if (await doe(() => api.verwijder('kg_post', 'id=eq.' + e.id), 'Weggegooid.')) { postLijst = postLijst.filter((p) => p.id !== e.id); toonPost(kind(e.kind), true); }
  },
  groot: (e) => grootVel(groot(e.ouder)),
  grootstop: async (e) => { if (await doe(() => api.wijzig('kg_ouders', 'ouder_id=eq.' + e.ouder, { mee: false }), 'Je doet niet meer mee. De taken blijven bewaard.')) vel.close(); },
  groottaak: (e) => { const o = groot(e.ouder); grootTaakVel(o, o.taken.find((t) => t.id === e.taak)); },
  groottaakweg: async (e) => { if (await doe(() => api.wijzig('kg_oudertaken', 'id=eq.' + e.taak, { actief: false }), 'Taak gestopt.')) vel.close(); },
  kopie: (e, el) => { el.textContent = 'Bezig...'; doe(async () => { bewaarBestand(await verzamel(api.haal, (n) => { el.textContent = `Bezig, ${Math.round(n * 100)}%`; }), D.v); bewaar('kopie', D.v); }, 'De reservekopie staat bij je downloads.').then((ok) => { if (!ok && el.isConnected) el.textContent = 'Reservekopie maken'; }); },
  meldnee: () => { bewaar('meldvraag', 1); toon(); meld('Aanzetten kan later nog bij Ouders.'); },
  meldja: () => zetMelding(() => meldAan('19:00'), 'De avondmelding staat aan.'),
  uitloggen: async () => { try { await meldAf(); } catch (e) { /* uitloggen gaat voor */ } melding = null; await api.uitloggen(); D = null; ouder = false; code = null; pin = null; bewaar('pin', null); location.hash = '#/'; toon(); }
};
document.addEventListener('click', (ev) => {
  const toets = ev.target.closest('button[data-cijfer]');
  if (toets) return cijfer(toets.dataset.cijfer);
  const el = ev.target.closest('button[data-doe]');
  if (!el || bezig) return;
  const werk = () => DOEN[el.dataset.doe](el.dataset, el);
  if (OUDERWERK.includes(el.dataset.doe) && !mag()) vraagPin(werk); else werk();
});
document.addEventListener('keydown', (ev) => {
  if (!pad || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.matches('input, textarea, select')) return;
  if (/^[0-9]$/.test(ev.key)) cijfer(ev.key); else if (ev.key === 'Backspace') cijfer('wis');
});
vel.addEventListener('close', () => { if (vel.open) return; zwijg(); if (pad && pad.waar === vel) pad = null; }); // kan alweer open zijn met iets nieuws
document.addEventListener('change', (ev) => {
  const el = ev.target, d = el.dataset;
  if (el.name === 'soort') return velSoort();
  if (el.closest('[data-form=groot]')) return tekenGroot();
  const instel = (velden, klaar) => doe(() => api.wijzig('kg_kinderen', 'kind_id=eq.' + d.kind, velden), klaar);
  if (d.doe === 'moeilijk') instel({ moeilijk: el.value }, `Het spel staat op ${el.value}.`);
  if (d.doe === 'speeltijd') instel({ speeltijd: el.value ? Number(el.value) : null }, el.value ? `${el.value} minuten per dag.` : 'Geen grens per dag.');
  if (d.doe === 'speeltot') instel({ speel_tot: el.value || null }, el.value ? `Niet meer spelen na ${klokTekst(el.value)}.` : 'Geen eindtijd.');
  if (d.doe === 'pauze') doe(() => api.wijzig('kg_kinderen', 'kind_id=eq.' + d.kind, { pauze: el.checked }), el.checked ? 'Op pauze gezet.' : 'Pauze is voorbij.');
  if (d.doe === 'pinouders') bewaar('pinouders', el.checked ? null : 1);
  if (d.doe === 'voorlezen') { zetVanzelf(el.checked); if (el.checked) zeg('Ik lees vanaf nu voor.'); }
  if (d.doe === 'melding') zetMelding(() => (el.checked ? meldAan('19:00') : meldAf()), el.checked ? 'De avondmelding staat aan.' : 'De avondmelding staat uit.');
  if (d.doe === 'meldtijd') zetMelding(() => meldTijd(el.value), 'De tijd is aangepast.');
  if (d.doe === 'wereld') doe(() => api.wijzig('kg_kinderen', 'kind_id=eq.' + d.kind, { wereld: el.value }));
});
document.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const f = ev.target, v = Object.fromEntries(new FormData(f)), zeg = (t) => { f.querySelector('.fout').textContent = t; }; // tekst in het formulier, niet voorlezen
  if (f.dataset.form === 'login') {
    const b = f.querySelector('button'); b.disabled = true; zeg('');
    try { await api.inloggen(v.mail.trim(), v.wachtwoord); await ververs(); } catch (e) { zeg(e.message); b.disabled = false; }
  } else if (f.dataset.form === 'vergeten') {
    const b = f.querySelector('button'); b.disabled = true; zeg('');
    try { await api.inloggen(v.mail.trim(), v.wachtwoord); code = null; kiesPin(); } catch (e) { zeg(e.message); b.disabled = false; }
  } else if (f.dataset.form === 'som') {
    if (v.som.trim() === f.dataset.goed) { if (kind(lees('speelstand'))) bewaar('speelstand', null); else ouder = true; toon(); } else { zeg('Dat klopt niet.'); f.som.select(); }
  } else if (f.dataset.form === 'taak') {
    const k = kind(f.dataset.kind);
    const rij = { naam: v.naam.trim(), soort: v.soort, uiterlijk: Number(v.uiterlijk), plus: Number(v.plus), min: v.soort === 'bonus' ? 0 : Number(v.min), plaatje: v.plaatje || null, uitleg: v.uitleg.trim() || null, ochtend: !!v.ochtend };
    if (!rij.naam) return zeg('Vul een naam in.');
    const id = f.dataset.taak, stap = Number(f.dataset.stap);
    if (await doe(async () => {
      if (id) return api.wijzig('kg_taken', 'id=eq.' + id, rij);
      await api.voegToe('kg_taken', { ...rij, kind_id: k.id, volgorde: Math.max(0, ...k.taken.map((t) => t.volgorde)) + 1 });
      if (stap) await api.voegToe('kg_groei', { kind_id: k.id, stap, antwoord: 'ja' }, 'merge-duplicates');
    }, 'Opgeslagen.')) vel.close();
  } else if (f.dataset.form === 'groot') {
    const o = groot(f.dataset.ouder), roepnaam = v.van.trim();
    if (!roepnaam) return zeg('Vul in hoe de kinderen je noemen.');
    if (await doe(async () => {
      await api.voegToe('kg_ouders', { ouder_id: o.id, roepnaam, uiterlijk: grootKeuze(v), mee: true }, 'merge-duplicates');
      if (!o.gekozen) for (const [i, t] of STARTTAKEN.entries()) await api.voegToe('kg_oudertaken', { ouder_id: o.id, volgorde: i + 1, ...t });
    }, o.gekozen ? 'Opgeslagen.' : `${roepnaam} doet mee!`)) vel.close();
  } else if (f.dataset.form === 'groottaak') {
    const o = groot(f.dataset.ouder), rij = { naam: v.naam.trim(), plaatje: v.plaatje || null, soort: v.hoevaak };
    if (!rij.naam) return zeg('Vul een naam in.');
    if (await doe(() => (f.dataset.taak ? api.wijzig('kg_oudertaken', 'id=eq.' + f.dataset.taak, rij) : api.voegToe('kg_oudertaken', { ...rij, ouder_id: o.id, volgorde: Math.max(0, ...o.taken.map((t) => t.volgorde)) + 1 })), 'Opgeslagen.')) vel.close();
  } else if (f.dataset.form === 'brief') {
    const tekst = v.tekst.trim(), van = v.van.trim(), k = kind(f.dataset.kind);
    if (!tekst || !van) return zeg(tekst ? 'Vul in van wie het briefje is.' : 'Schrijf eerst iets op.');
    if (await doe(() => api.voegToe('kg_briefjes', { kind_id: k.id, tekst, van }), `Bezorgd! ${k.naam} vindt het briefje ${briefPlek(k)}.`)) { bewaar('van', van); vel.close(); }
  }
});
document.addEventListener('input', (ev) => { if (ev.target.name === 'naam') vel.querySelector('#vanzelf').innerHTML = teken(raad(ev.target.value)); });
addEventListener('hashchange', toon);
addEventListener('pageshow', (e) => { if (e.persisted) { toon(); if (api.ingelogd()) ververs(); } }); // terug uit het spel
addEventListener('resize', tekenPoppen);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { wegSinds = Date.now(); return; }
  if (ouder && pin && Date.now() - wegSinds > 300000) { ouder = false; code = null; if (vel.open) vel.close(); toon(); } // na 5 minuten weer op slot
  tekenPoppen();
  if (api.ingelogd() && !bezig && !vel.open && !(rondje && !rondje.uitslag)) ververs();
});
volg(kijk);
houdBij(() => !api.ingelogd() ? !scherm.querySelector('input:focus') : !stoort() && !invoer());

if (api.ingelogd()) ververs(); else login();
