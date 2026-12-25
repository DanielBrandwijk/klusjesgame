// Alleen voor testen: speelt sprongen en voetbaloefeningen vanzelf, met proef.html. Wordt niet door de app geladen.
window.speelAlles = async (nrs) => {
  window.requestAnimationFrame = () => 0;
  const g = (i) => document.getElementById(i), wacht = (ms) => new Promise((r) => setTimeout(r, ms)), log = [], W = innerWidth, H = innerHeight;
  const cx = g('doek').getContext('2d'), kid = () => __proef.kid;
  for (const nr of nrs) {
    if (g('keuze').hidden) g('kies').click();
    const k = g('sprongen').children[nr];
    if (k.disabled) { log.push([k.innerText.replace(/\n/g, ' '), 'dicht', g('ku').textContent]); continue; }
    k.click(); await wacht(60);
    if (g('vel').open) { const l = g('vel').querySelectorAll('.ding'); (window.kiesTwee || [0, 4]).forEach((q) => l[q].click()); g('vel').querySelector('.hoofd').click(); await wacht(60); }
    const T = __proef.S.turn, V = __proef.S.voetbal, S = kid().wereld === 'paleis' ? T : V, D = 1 / 60;
    for (let i = 0; i < 12000 && g('uitslag').hidden; i++) {
      const door = document.querySelector('#onder button:not(#tikknop)');
      if (door) { S.draw(cx, W, H); if (window.foto) window.foto(S); door.click(); continue; }
      if (S === T && T.truc.toestel) {
        const wacht = T.truc.id === 'balk' ? [0.8, 0.8, 1.25, 0.8, 1.05] : ({ koprol: [1.5, 2.7, 3.8], handstand: [1.5, 2.8, 4.1], arabier: [1.5, 2.85, 4], brug: [1.5, 3.4, 5.661], paard: [1.5, 2.55, 3.75] })[T.truc.id] || [1.5, 2.85, 4.08];
        if (T.fase === 'warm' && !T.raak && T.deel < wacht.length && T.t >= wacht[T.deel] - 0.01) T.down();
      } else if (S === T) {
        if (T.fase === 'warm' && !T.rij && !T.vlucht && T.t >= 0.11) T.down();
        if (T.fase === 'groot') { const p = T.t / 2.5; if (T.p1 === null && p >= 0.25) T.down(); else if (T.p1 >= 0 && T.p2 === null && p >= T.doel()) T.down(); }
      } else if (V.les.soort === 'dribbel') { const q = V.poorten.find((x) => x.z > V.d), m = V.maat(W, H); if (q) V.doelx = q.x * V.baan(m) - 14; }
      else if (V.les.soort === 'schaar') { if (!V.tk && (V.sz - 0.95) / V.sv < 0.02) V.tikSchaar(V.sdir); }
      else if (V.les.soort === 'hoog') { const z = V.hz; if (!z.tik && !z.los && z.T - z.t < 0.03) V.tikHoog(); }
      else if (V.les.soort === 'panna') { if (!V.pz.uit && V.pz.z < 0.8 && V.pz.open > 0.9) V.tikPanna(); }
      else if (V.fase === 'aan') { if (!V.tik && V.D - V.t < 0.03) V.tikActie(-V.hint); }
      else if (V.fase === 'mik') {
        const m = V.maat(W, H), d = V.les.soort === 'pass' ? V.maatje(m) : V.les.straf ? { x: -V.hint * m.gb * 0.3, y: m.top + m.gh * 0.5 } : V.ring(m), naar = (x, y) => [(x + m.vb / 2) * m.s, y * m.s, W, H];
        V.down(...naar(m.bx, m.by)); V.veeg.t -= 120; for (const u of [0.3, 0.6, 1]) V.move(...naar(m.bx + (d.x - m.bx) * u + (V.les.muur && !V.muur(m).hoog && u === 0.6 ? 45 : 0), m.by + (d.y - m.by) * u)); V.up(...naar(d.x, d.y));
      }
      S.upd(D, W, H); if (i % 40 === 0) S.draw(cx, W, H);
    }
    S.draw(cx, W, H); await wacht(30);
    log.push([g('ut').textContent, g('up').textContent, g('ub').textContent, g('verder').hidden ? '' : g('verder').textContent]);
  }
  return log;
};

// Beeldreeks van een oefening: tekent elke stap naast elkaar op een groot doek.
window.reeks = async (nr, tijden, soort = 'turn', per = 6) => {
  window.requestAnimationFrame = () => 0;
  let klok = performance.now(); performance.now = () => (klok += 500); // houdingen niet laten naijlen
  const S = __proef.S[soort], g = (i) => document.getElementById(i); document.querySelector(`[data-ga=${soort}]`).click(); S.over = 1; S.zet(nr);
  const w = 330, h = 620, sch = 0.62, e = document.createElement('canvas'); e.width = w * sch * per; e.height = h * sch * Math.ceil(tijden.length / per) * 0.62;
  e.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff'; const c = e.getContext('2d'); let t = 0, i = 0;
  for (const doel of tijden) {
    while (t < doel) { S.nep && S.nep(); S.upd(1 / 60, w, h); t += 1 / 60; }
    const k = document.createElement('canvas'); k.width = w; k.height = h; S.draw(k.getContext('2d'), w, h);
    const hh = h * 0.62; c.drawImage(k, 0, h * 0.33, w, hh, (i % per) * w * sch, Math.floor(i / per) * hh * sch, w * sch - 4, hh * sch - 4); i++;
  }
  document.body.append(e); S.nep = null; return [e.width, e.height];
};

// Kamers naast elkaar: [kamer, waar het kind mee bezig is, hoe lang al, nacht?, x van het kind]
window.kamers = (l, h = 380, per = 2) => {
  window.requestAnimationFrame = () => 0; let klok = performance.now(); performance.now = () => (klok += 500);
  const S = __proef.S.paleis, oud = document.querySelector('canvas[style*=fixed]'); if (oud) oud.remove(); if (!document.getElementById('menu').hidden) document.querySelector('[data-ga=paleis]').click();
  const e = document.createElement('canvas'), w = innerWidth / per; e.width = innerWidth; e.height = h * Math.ceil(l.length / per); e.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff';
  l.forEach(([kamer, doet, dt = 1, nacht, x], i) => {
    S.naar(kamer); S.licht = !nacht; const d = doet && S.dingen.find((q) => q.id === doet), p = S.p, k = document.createElement('canvas'), sch = Math.min(w / S.B, h / 640); k.width = S.B * sch; k.height = 640 * sch;
    if (d) { p.x = d.x + (d.sta || [0, 26])[0]; p.y = d.y + (d.sta || [0, 26])[1]; S.gebruik(d); for (let t = 0; t < dt; t += 1 / 60) S.upd(1 / 60, k.width, k.height); } else { if (x) p.x = x; S.upd(1 / 60, k.width, k.height); }
    S.hart = []; S.volg = false; S.draw(k.getContext('2d'), k.width, k.height); e.getContext('2d').drawImage(k, (i % per) * w, Math.floor(i / per) * h);
  });
  document.body.append(e);
};

// Beeldreeks van een turnoefening met vanzelf tikken; mis = nummer van de tik die gemist wordt.
window.turnreeks = (nr, van, tot, n = 12, mis = -1, per = 6) => {
  const S = __proef.S.turn, l = Array.from({ length: n }, (_, i) => van + (tot - van) * i / (n - 1)), oud = document.querySelector('canvas[style*=fixed]'); if (oud) oud.remove();
  S.nep = () => { const d = S.truc.toestel === 'Reeks' && S.R().tikken[S.deel]; if (d && S.fase === 'warm' && S.t >= d[0] - 0.01 + (S.deel === mis ? 9 : 0)) S.down(); };
  return window.reeks(nr, l, 'turn', per);
};
// Meer oefeningen onder elkaar: [[nummer, van, tot, gemiste tik], ...]
window.turnblad = (rijen, kol = 12, soort = 'turn') => {
  window.requestAnimationFrame = () => 0; let klok = performance.now(); performance.now = () => (klok += 500);
  const S = __proef.S[soort], oud = document.querySelector('canvas[style*=fixed]'); if (oud) oud.remove(); if (!document.getElementById('menu').hidden) document.querySelector(`[data-ga=${soort}]`).click();
  const e = document.createElement('canvas'), w = innerWidth / kol, sch = w / 330, hh = 250 * sch; e.width = innerWidth; e.height = hh * rijen.length; e.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#fff'; const c = e.getContext('2d');
  rijen.forEach(([nr, van, tot, mis = -1], r) => {
    S.over = 1; S.eigen = []; S.zet(nr); let t = 0;
    for (let i = 0; i < kol; i++) {
      const doel = van + (tot - van) * i / (kol - 1);
      while (t < doel) { const R = S.R && ['Reeks', 'Vloer'].includes(S.truc.toestel) && S.R(), d = R && R.tikken[S.deel]; if (d && S.fase === "warm" && S.t >= d[0] - 0.01 + (S.deel === mis ? 9 : 0)) S.down(); if (S.R && !S.truc.toestel) springtik(S); S.upd(1 / 60, 330, 700); t += 1 / 60; }
      const k = document.createElement('canvas'); k.width = 330 * sch; k.height = 700 * sch; const q = k.getContext('2d'); q.scale(sch, sch); S.oordT = 0; const dl = S.deel; if (S.R && S.truc.toestel === 'Reeks') S.deel = 99; S.draw(q, 330, 700); S.deel = dl;
      c.drawImage(k, 0, (window.boven || 360) * sch, 330 * sch, hh, i * w, r * hh, w - 2, hh - 2);
    }
  });
  document.body.append(e);
};
window.springtik = (T) => { if (T.fase === 'warm' && !T.rij && !T.vlucht && T.t >= 0.11) T.down(); if (T.fase === 'groot') { const p = T.t / 2.5; if (T.p1 === null && p >= 0.25) T.down(); else if (T.p1 >= 0 && T.p2 === null && p >= T.doel()) T.down(); } };
// Alle plaatjes van 'Mijn spullen' op één blad, per soort.
window.plaatjesblad = async (van = 0, tot = 99, maat = 84) => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms)), uit = document.createElement('div'); uit.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff;display:flex;flex-wrap:wrap;align-content:flex-start;gap:2px;font:10px sans-serif;overflow:auto';
  const oud = document.querySelector('#blad'); if (oud) oud.remove(); uit.id = 'blad'; document.getElementById('spullen').click();
  const n = document.querySelectorAll('.soorten button').length;
  for (let i = van; i < Math.min(n, tot); i++) {
    document.querySelectorAll('.soorten button')[i].click(); await w(60);
    for (const d of document.querySelectorAll('#vel .ding')) { const e = d.querySelector('canvas'); if (!e) continue; d.scrollIntoView(); for (let k = 0; k < 20 && e.width === 300; k++) await w(20); const q = document.createElement('div'); q.style.cssText = `width:${maat}px;line-height:1;text-align:center`; const p = document.createElement('img'); p.src = e.toDataURL(); p.style.cssText = `width:${maat}px;height:${maat}px`; q.append(p, d.textContent); uit.append(q); }
  }
  document.getElementById('vel').close(); document.body.append(uit); return uit.children.length;
};
// Speelt een turnshow door met overal dezelfde beoordeling (1-3) en maakt plaatjes van de standen en het podium.
window.showtest = (nr, cijfer, eigen = []) => {
  window.requestAnimationFrame = () => 0; if (!document.getElementById('menu').hidden) document.querySelector('[data-ga=turn]').click();
  const T = __proef.S.turn, log = [], shots = []; T.eigen = eigen; T.over = 1; T.zet(nr); const w = T.show, knop = () => document.querySelector('#onder button').click();
  const teken = () => { const k = document.createElement('canvas'); k.width = 248; k.height = 525; const q = k.getContext('2d'); q.scale(0.75, 0.75); T.draw(q, 330, 700); shots.push(k); };
  for (let g = 0; T.fase !== 'prijs' && g < 30; g++) { log.push(T.truc.id); T.sc3 = [cijfer, cijfer, cijfer]; T.jury(); T.klok += 3; if (w.nr + 1 === w.rij.length) teken(); knop(); }
  for (let i = 0; i < 60; i++) T.upd(1 / 60, 330, 700);
  if (!w.uit) { teken(); knop(); }
  return [[...log, document.getElementById('ut').textContent, document.getElementById('up').textContent].join(' | '), shots];
};
window.showblad = (l, laatste) => { let e = document.getElementById('shots'); if (e) e.remove(); e = document.createElement('div'); e.id = 'shots'; e.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff;display:flex;flex-wrap:wrap;align-content:flex-start;gap:3px'; document.body.append(e); return l.map((q) => { const [t, s] = showtest(...q); e.append(...(laatste ? s.slice(-1) : s)); return t; }); };
// Eigen klok: tijd(ms) laat het spel zoveel tijd verder lopen, los van hoe snel het venster tekent.
window.eigenKlok = () => {
  let nu = performance.now(), rij = []; const b = Date.now() - nu; performance.now = () => nu; Date.now = () => b + nu; window.requestAnimationFrame = (g) => rij.push(g);
  window.tijd = (ms) => { for (const eind = nu + ms; nu < eind;) { nu += 1000 / 60; const l = rij; rij = []; l.forEach((g) => g(nu)); } };
};
// Speelt 'Samen spelen' met echte tikken en veegbewegingen. Eerst eigenKlok() en een spel starten.
// elk(naam) wordt op vaste momenten aangeroepen, bijvoorbeeld om een plaatje te maken.
window.samenbot = (stappen = 99, elk = () => {}, richting = (i) => (i % 3 ? 1 : -1)) => {
  const d = document.getElementById('doek'), g = (i) => document.getElementById(i), log = [];
  const stuur = (soort, x, y) => d.dispatchEvent(new PointerEvent(soort, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, bubbles: true, cancelable: true }));
  for (let i = 0, schot = 0; i < stappen; i++) {
    const b = [...document.querySelectorAll('#onder button')], klaar = b.find((x) => /klaar!|Verder/.test(x.textContent));
    if (b.some((x) => x.textContent === 'Nog een keer')) { elk('einde'); break; }
    if (klaar) { tijd(60); elk(klaar.textContent); klaar.click(); tijd(30); continue; }
    if (g('tikknop')) {
      const tik = () => g('tikknop') && g('tikknop').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })), naast = [0, 60, 150][i % 3] * (window.slordig || 1);
      tijd(1050 + naast); tik(); let vorige = 'Spring!', lucht = 0;
      for (let k = 0; k < 900 && g('tikknop'); k++) { tijd(17); lucht += 17; if (!g('tikknop')) break; const t = g('tikknop').textContent; if (t !== vorige) { if (vorige === 'Spring!') lucht = 0; if (t !== 'Hoera!') { const doel = t === 'Landen!' ? (vorige === 'Spring!' ? 2100 : 2000) : 625; tijd(Math.max(0, doel + naast - lucht)); lucht = Math.max(lucht, doel + naast); tik(); elk(t); } vorige = t; } }
      tijd(1500); log.push(g('tip').textContent); elk('jury'); continue;
    }
    const s = innerHeight / 700, mx = innerWidth / 2, by = 572 * s, k = richting(schot++), x = mx + k * innerWidth * 0.3, y = 290 * s;
    tijd(900); stuur('pointerdown', mx, by); for (const u of [0.3, 0.6, 1]) { tijd(25); stuur('pointermove', mx + (x - mx) * u, by + (y - by) * u); } stuur('pointerup', x, y);
    tijd(750); elk('schot'); tijd(400); log.push(g('tip').textContent); elk('na'); tijd(1300);
  }
  return log;
};
// Verzamelt plaatjes van het doek op één blad: const b = fotoblad(4); samenbot(99, b); b.toon()
window.fotoblad = (per = 4, w = innerWidth / 4) => {
  const l = [], b = () => { const d = document.getElementById('doek'), k = document.createElement('canvas'); k.width = w; k.height = w * d.height / d.width; k.getContext('2d').drawImage(d, 0, 0, k.width, k.height); l.push(k); };
  b.toon = (van = 0, tot = 99) => { let e = document.getElementById('shots'); if (e) e.remove(); e = document.createElement('div'); e.id = 'shots'; e.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff;display:flex;flex-wrap:wrap;align-content:flex-start'; e.append(...l.slice(van, tot)); document.body.append(e); return l.length; };
  return b;
};
// Beeldreeks van een los doek (bijvoorbeeld de opruimrace): elke stap ms verder, uitgesneden vak [x, y, b, h] in schermpunten.
window.strook = (kies, n, stap, vak, per = 4) => {
  const d = document.querySelector(kies), z = d.width / innerWidth, [x, y, b, h] = vak, e = document.createElement('canvas'), w = innerWidth / per, hh = h * w / b; e.width = innerWidth * 2; e.height = hh * Math.ceil(n / per) * 2; e.id = 'shots';
  const oud = document.getElementById('shots'); if (oud) oud.remove(); e.style.cssText = `position:fixed;left:0;top:0;width:${innerWidth}px;z-index:99;background:#fff`; const c = e.getContext('2d'); c.scale(2, 2);
  for (let i = 0; i < n; i++) { if (typeof stap === 'function') stap(i); else tijd(stap); c.drawImage(d, x * z, y * z, b * z, h * z, i % per * w, Math.floor(i / per) * hh, w - 2, hh - 2); }
  document.body.append(e); return n;
};
// Laat twee kinderen samenwerken met echte tikken. naast(nr, kind) = hoeveel seconden naast het goede moment, of null = niet tikken.
window.teambot = (naast = () => 0) => {
  const d = document.getElementById('doek'), al = new Set();
  const tik = (i) => { const o = { clientX: innerWidth * (i ? 0.75 : 0.25), clientY: innerHeight * 0.9, pointerId: 5 + i, isPrimary: !i, bubbles: true, cancelable: true }; d.dispatchEvent(new PointerEvent('pointerdown', o)); d.dispatchEvent(new PointerEvent('pointerup', o)); };
  return (ms) => {
    for (let q = 0; q < ms; q += 1000 / 60) {
      const s = __proef.nu; tijd(1000 / 60); if (!s) continue;
      if (s.id === 'duoG' && s.fase === 'vlucht') { const nr = s.n + ':' + s.ballen, n = naast(s.n, 1 - s.h); if (n !== null && !al.has(nr) && s.t >= s.T.vlucht + n) { al.add(nr); tik(1 - s.h); } }
      if (s.id === 'duoS' && s.fase === 'spring') for (const i of [0, 1]) for (let k = 1; k < 6; k++) { const nr = [s.nr, i, k].join(), n = naast(s.nr * 5 + k, i); if (n !== null && !al.has(nr) && s.t >= k * 1.78 + n) { al.add(nr); tik(i); } }
    }
  };
};
