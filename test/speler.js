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
    for (let i = 0; i < 6000 && g('uitslag').hidden; i++) {
      if (S === T) {
        if (T.fase === 'warm' && !T.rij && !T.vlucht && T.t >= 0.11) T.down();
        if (T.fase === 'groot') { const p = T.t / 2.5; if (T.p1 === null && p >= 0.25) T.down(); else if (T.p1 >= 0 && T.p2 === null && p >= T.doel()) T.down(); }
      } else if (V.les.soort === 'dribbel') { const q = V.poorten.find((x) => x.z > V.d), m = V.maat(W, H); if (q) V.doelx = q.x * V.baan(m) - 14; }
      else if (V.fase === 'mik') {
        const m = V.maat(W, H), d = V.les.soort === 'pass' ? V.maatje(m) : V.ring(m), naar = (x, y) => [(x + m.vb / 2) * m.s, y * m.s, W, H];
        V.down(...naar(m.bx, m.by)); V.veeg.t -= 120; for (const u of [0.3, 0.6, 1]) V.move(...naar(m.bx + (d.x - m.bx) * u, m.by + (d.y - m.by) * u)); V.up(...naar(d.x, d.y));
      }
      S.upd(D, W, H); if (i % 40 === 0) S.draw(cx, W, H);
    }
    S.draw(cx, W, H); await wacht(30);
    log.push([g('ut').textContent, g('up').textContent, g('ub').textContent, g('verder').hidden ? '' : g('verder').textContent]);
  }
  return log;
};
