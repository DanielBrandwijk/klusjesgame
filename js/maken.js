// Zelf iets maken: een taart versieren, een schilderij verven en een interview geven.
const TAART = {
  kleur: [['aardbei', 'Aardbei'], ['choco', 'Chocola'], ['room', 'Slagroom'], ['blauw', 'Blauw glazuur']],
  lagen: [['1', 'Eén laag'], ['2', 'Twee lagen'], ['3', 'Drie lagen']],
  top: [['kers', 'Kersen'], ['ster', 'Een ster'], ['bloem', 'Een bloem'], ['kaars', 'Kaarsjes']],
  strooi: [['', 'Zonder'], ['1', 'Met spikkels']]
};
const KLEUREN = [['#e2333f', 'Rood'], ['#ff8a2a', 'Oranje'], ['#ffd23f', 'Geel'], ['#3fb85c', 'Groen'], ['#2f8fe8', 'Blauw'], ['#8a55d6', 'Paars'], ['#ff8fc0', 'Roze'], ['#8a5a36', 'Bruin'], ['#34204a', 'Zwart'], ['#ffffff', 'Wit']];
/* zoveel punten past er in de opslag */
const VOL = 1300;
const VRAGEN = [
  ['Hoe voel je je na de wedstrijd?', [['Moe maar blij', 'Moe maar heel blij'], ['Ik kan nog een uur door!', 'Nooit moe: nog een uur door!'], ['Ik heb vooral honger', 'Topspeler wil pannenkoeken']]],
  ['Wat is jouw geheim?', [['Elke dag oefenen', 'Oefenen is het geheim'], ['Goed samenspelen', 'Samen sta je sterk'], ['Mijn gelukssokken', 'Winnen met gelukssokken']]],
  ['Wie wil je bedanken?', [['Mijn team', 'Bedankt team!'], ['Papa en mama', 'Dank aan het thuisfront'], ['De hond langs de lijn', 'Hond is beste supporter']]],
  ['Wat zei je in de rust tegen het team?', [['Rustig blijven', 'Rust bracht de winst'], ['Allemaal naar voren!', 'Allemaal in de aanval'], ['Wie heeft er een banaan?', 'Banaan redt de wedstrijd']]],
  ['Wat vond je van de tegenstander?', [['Heel sterk, knap gedaan', 'Lof voor de tegenstander'], ['Ze renden heel hard', 'Sneller dan de wind'], ['Hun shirts waren mooi', 'Mooiste shirts van het land']]],
  ['Wat ga je vanavond doen?', [['Vroeg naar bed', 'Kampioen gaat vroeg slapen'], ['Feest vieren', 'Feest in het clubhuis'], ['Nog even voetballen', 'Na de wedstrijd weer spelen']]],
  ['Wat wil je later bereiken?', [['Wereldkampioen worden', 'Straks wereldkampioen?'], ['Met iedereen blijven spelen', 'Plezier is het belangrijkst'], ['Een doelpunt met mijn neus', 'Eerste neusgoal komt eraan']]],
  ['Wat doe je als het even niet lukt?', [['Nog een keer proberen', 'Opgeven? Nooit!'], ['Hulp vragen', 'Knap: hulp durven vragen'], ['Eerst lachen, dan weer verder', 'Lachen helpt altijd']]]
];

export function maken({ $, maak, keuzerij, inr, klaar, toon, juich, beeld }) {
  const v = $('vel'), sluit = (tekst, f) => { const b = maak('button', f ? 'hoofd' : '', tekst); b.onclick = () => { v.close(); if (f) f(); }; return b; };
  const open = () => { if (!v.open) v.showModal(); };

  function taart(k = { kleur: 'aardbei', lagen: '2', top: 'kers', strooi: '', ...(inr().taart || {}) }) {
    const boven = v.scrollTop, e = maak('canvas', 'groot'), kies = (s) => (w) => taart({ ...k, [s]: w });
    e.setAttribute('aria-hidden', 'true');
    v.replaceChildren(maak('h2', '', 'Versier je taart'), e);
    keuzerij(v, 'Welke smaak?', TAART.kleur, k.kleur, kies('kleur')); keuzerij(v, 'Hoe hoog?', TAART.lagen, k.lagen, kies('lagen'));
    keuzerij(v, 'Wat komt erop?', TAART.top, k.top, kies('top')); keuzerij(v, 'Spikkels?', TAART.strooi, k.strooi, kies('strooi'));
    v.append(sluit('Klaar!', () => klaar('taart', k, 'Wat een prachtige taart!')), sluit('Toch niet')); open(); v.scrollTop = boven;
    beeld(e, { taart: k }, 'taart');
  }

  function schilderij() {
    let l = JSON.parse(JSON.stringify(inr().doek || [])), kleur = KLEUREN[0][0], dik = 5, nu = null;
    const e = maak('canvas', 'verf'), c = e.getContext('2d'), vol = maak('p'), punten = () => l.reduce((n, s) => n + s.p.length / 2, 0);
    e.width = 640; e.height = 600; e.setAttribute('aria-label', 'Schildersdoek');
    const teken = () => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, 640, 600); c.lineCap = c.lineJoin = 'round';
      for (const s of l) { c.strokeStyle = s.k; c.lineWidth = s.d * 6.4; c.beginPath(); for (let i = 0; i < s.p.length; i += 2) { const x = s.p[i] * 6.4, y = s.p[i + 1] * 6; i ? c.lineTo(x, y) : c.moveTo(x, y); } if (s.p.length === 2) c.lineTo(s.p[0] * 6.4 + 0.1, s.p[1] * 6); c.stroke(); }
      vol.textContent = punten() >= VOL || l.length >= 90 ? 'Het doek is vol. Haal een streek weg om verder te gaan.' : '';
    };
    const plek = (q) => { const r = e.getBoundingClientRect(), z = (a) => Math.max(0, Math.min(100, Math.round(a))); return [z((q.clientX - r.left) / r.width * 100), z((q.clientY - r.top) / r.height * 100)]; };
    e.onpointerdown = (q) => { if (!q.isPrimary || punten() >= VOL || l.length >= 90) return; q.preventDefault(); try { e.setPointerCapture(q.pointerId); } catch (x) { /* geen echte vinger */ } nu = { k: kleur, d: dik, p: plek(q) }; l.push(nu); teken(); };
    e.onpointermove = (q) => { if (!nu || !q.isPrimary || punten() >= VOL) return; const [x, y] = plek(q), n = nu.p.length; if (Math.hypot(x - nu.p[n - 2], y - nu.p[n - 1]) < 1.8) return; nu.p.push(x, y); teken(); };
    e.onpointerup = e.onpointercancel = () => { nu = null; };
    const rij = maak('div', 'verfrij'), dikte = maak('div', 'verfrij'), kies = (g, b) => { for (const x of g.children) x.setAttribute('aria-pressed', x === b); toon(560); };
    for (const [k, naam] of KLEUREN) { const b = maak('button', 'verfpot'); b.style.background = k; b.setAttribute('aria-label', naam); b.setAttribute('aria-pressed', k === kleur); b.onclick = () => { kleur = k; kies(rij, b); }; rij.append(b); }
    for (const [d, naam] of [[2, 'Dun'], [5, 'Gewoon'], [12, 'Dik']]) { const b = maak('button', 'verfkwast', naam); b.setAttribute('aria-pressed', d === dik); b.onclick = () => { dik = d; kies(dikte, b); }; dikte.append(b); }
    const terug = maak('button', '', 'Laatste streek weg'), leeg = maak('button', '', 'Leeg doek');
    terug.onclick = () => { l.pop(); teken(); toon(300); }; leeg.onclick = () => { l = []; teken(); toon(240); };
    v.replaceChildren(maak('h2', '', 'Jouw schilderij'), e, vol, rij, dikte, terug, leeg, sluit('Klaar!', () => klaar('doek', l, 'Dat hangt nu op de ezel!')), sluit('Toch niet'));
    teken(); open(); v.scrollTop = 0;
  }

  function interview() {
    const vragen = [...VRAGEN].sort(() => Math.random() - 0.5).slice(0, 3), koppen = [];
    const stap = (i) => {
      if (i === 3) {
        const kop = koppen[Math.floor(Math.random() * 3)];
        v.replaceChildren(maak('h2', '', 'Morgen in de krant'), maak('p', 'kop', kop), sluit('Mooi!', () => klaar('krant', kop, 'Jij staat in de krant!'))); juich(); return;
      }
      const [vraag, antwoorden] = vragen[i], g = maak('div', 'antwoorden');
      for (const [a, kop] of antwoorden) { const b = maak('button', '', a); b.onclick = () => { toon(620); koppen.push(kop); stap(i + 1); }; g.append(b); }
      v.replaceChildren(maak('h2', '', vraag), maak('p', '', `Vraag ${i + 1} van 3`), g, sluit('Stoppen'));
    };
    stap(0); open(); v.scrollTop = 0;
  }
  return { taart: () => taart(), schilderij, interview };
}
