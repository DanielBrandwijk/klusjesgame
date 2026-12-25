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
    if (d) { p.x = d.x + (d.sta || [0, 26])[0]; p.y = d.y + (d.sta || [0, 26])[1]; S.gebruik(d); for (let t = 0; t < dt; t += 1 / 60) S.upd(1 / 60, k.width, k.height); } else if (x) p.x = x;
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
      while (t < doel) { const R = S.R && S.truc.toestel === 'Reeks' && S.R(), d = R && R.tikken[S.deel]; if (d && S.fase === "warm" && S.t >= d[0] - 0.01 + (S.deel === mis ? 9 : 0)) S.down(); if (S.R && !S.truc.toestel) springtik(S); S.upd(1 / 60, 330, 700); t += 1 / 60; }
      const k = document.createElement('canvas'); k.width = 330 * sch; k.height = 700 * sch; const q = k.getContext('2d'); q.scale(sch, sch); S.oordT = 0; const dl = S.deel; if (S.R && S.truc.toestel === 'Reeks') S.deel = 99; S.draw(q, 330, 700); S.deel = dl;
      c.drawImage(k, 0, (window.boven || 360) * sch, 330 * sch, hh, i * w, r * hh, w - 2, hh - 2);
    }
  });
  document.body.append(e);
};
window.springtik = (T) => { if (T.fase === 'warm' && !T.rij && !T.vlucht && T.t >= 0.11) T.down(); if (T.fase === 'groot') { const p = T.t / 2.5; if (T.p1 === null && p >= 0.25) T.down(); else if (T.p1 >= 0 && T.p2 === null && p >= T.doel()) T.down(); } };
