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
    const T = __proef.S.turn, V = __proef.S.voetbal, S = kid().wereld === 'paleis' ? T : V, D = 1 / 60;
    for (let i = 0; i < 12000 && g('uitslag').hidden; i++) {
      const door = document.querySelector('#onder button:not(#tikknop)');
      if (door) { S.draw(cx, W, H); if (window.foto) window.foto(S); door.click(); continue; }
      if (S === T && T.truc.toestel) {
        const wacht = T.truc.id === 'balk' ? [0.8, 0.8, 1.25, 0.8, 1.05] : [1.5, 2.85, 4.08];
        if (T.fase === 'warm' && !T.raak && T.deel < wacht.length && T.t >= wacht[T.deel] - 0.01) T.down();
      } else if (S === T) {
        if (T.fase === 'warm' && !T.rij && !T.vlucht && T.t >= 0.11) T.down();
        if (T.fase === 'groot') { const p = T.t / 2.5; if (T.p1 === null && p >= 0.25) T.down(); else if (T.p1 >= 0 && T.p2 === null && p >= T.doel()) T.down(); }
      } else if (V.les.soort === 'dribbel') { const q = V.poorten.find((x) => x.z > V.d), m = V.maat(W, H); if (q) V.doelx = q.x * V.baan(m) - 14; }
      else if (V.les.soort === 'schaar') { if (!V.tk && (V.sz - 0.95) / V.sv < 0.02) V.tikSchaar(V.sdir); }
      else if (V.fase === 'mik') {
        const m = V.maat(W, H), d = V.les.soort === 'pass' ? V.maatje(m) : V.ring(m), naar = (x, y) => [(x + m.vb / 2) * m.s, y * m.s, W, H];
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
