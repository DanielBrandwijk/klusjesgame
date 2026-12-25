// Speelt vanzelf elke voetbaloefening, om te zien of alles werkt. Alleen voor de proefpagina.
(() => {
  let nep = 0, echt = performance.now.bind(performance);
  const W0 = 330, H0 = 700;
  window.nepklok = () => { window.requestAnimationFrame = () => 0; performance.now = () => nep * 1000 };
  const boog = (V, m, s, X, Y, bocht) => { for (let i = 1; i <= 8; i++) { const u = i / 8; nep += .015; V.move(s(m.bx + (X - m.bx) * u + 4 * bocht * u * (1 - u)), (m.by + (Y - m.by) * u) * m.s, W0, H0) } };
  /* een veeg van de bal naar X,Y met een bocht */
  const veeg = (V, X, Y, bocht = 0) => { const m = V.maat(W0, H0), s = x => (x + m.vb / 2) * m.s; V.down(s(m.bx), m.by * m.s, W0, H0); boog(V, m, s, X, Y, bocht); V.up(s(X), Y * m.s, W0, H0) };
  window.bot = (V, slecht = 0) => {
    if (V.ban > 0 || V.klaar) return; const m = V.maat(W0, H0), L = V.les, b = V.baan(m), so = L.soort;
    if (slecht && Math.random() < slecht) return;
    if (so === 'dribbel') { const q = V.poorten.find(q => q.z > V.d); if (q) V.doelx = q.x * b - 14; return }
    if (so === 'schaar') { if (!V.tk && (V.sz - .95) / V.sv < .05) V.tikSchaar(V.sdir); return }
    if (so === 'panna') { if (!V.pz.uit && V.pz.z <= .8 && V.pz.open > .85) V.tikPanna(); return }
    if (so === 'hoog') { if (V.hz.T - V.hz.t < .04) V.tikHoog(); return }
    if (so === 'pak') { if (!V.pk.uit && V.pk.z <= .8 && V.openPak() > .92) V.tikPak(); return }
    if (so === 'rondo') { const q = V.ro; if (q.fase === 'kies' && q.t > .4) { const i = [0, 1, 2, 3].find(i => !q.dek.includes(i) && i !== q.laatst) ?? [0, 1, 2, 3].find(i => !q.dek.includes(i)), p = V.plekRondo(i, m); V.tikRondo(p[0], p[1] - 45, m) } return }
    if (so === 'tennis') { V.doelx = V.te.naar * Math.min(m.vb * .4, 200); return }
    if (so === 'simon') { const q = V.si; if (q.fase === 'doe' && q.t > .6) V.tikSimon(q.rij[q.i]); return }
    if (V.fase === 'keep') { const q = V.kp; if (q.t > q.wacht + .2 && !q.tik) V.tikKeep(q.u * m.gb, m.top + q.v * m.gh); return }
    if (V.fase === 'aan') { if (L.actie === 'stift') { if (V.t > V.wachtS + .25 && !V.tik) V.tikActie(1) } else if (V.D - V.t < .04) V.tikActie(-V.hint); return }
    if (V.fase !== 'mik') return;
    if (L.knal && !V.veeg) { const s = x => (x + m.vb / 2) * m.s; V.down(s(m.bx), m.by * m.s, W0, H0); return }
    if (L.knal && !(V.kr > .72 && V.kr < .84)) return;
    if (V.t < .5) return;
    const straks = (f, dt) => { const r = V.rt; V.rt += dt; const u = f(); V.rt = r; return u };
    if (L.diep) { const T = straks(() => V.maatje(m), .32 + .7), D = straks(() => V.dek(m), .32 + .32); const x = T.x * (m.by - 450) / (m.by - T.y); if (D.every(d => Math.abs(d - x) > 36)) veeg(V, T.x, T.y); return }
    if (so === 'pass' || V.een === 1) { const T = L.lang ? straks(() => V.maatje(m), .32 + 1.05) : V.maatje(m); return veeg(V, T.x, T.y) }
    const R = L.schijf ? straks(() => V.ring(m), .32 + .6) : V.ring(m); let X = R.x, Y = R.y;
    if (!L.ring && !L.muur && !L.lob) { X = -Math.sign(V.kx || V.hint) * m.gb * .36; if (L.straf) X = -V.hint * m.gb * .33; Y = m.top + m.gh * .6; if (L.straf && V.t < 1) return }
    if (L.lob) Y = m.top + m.gh * .26;
    let bocht = 0; if (L.effect || L.hoek) bocht = L.hoek ? V.kant * 48 : Math.sign(R.x) * 62; else if (L.muur && Y > m.top + m.gh * .45) bocht = Math.sign(R.x || 1) * 60;
    if (L.knal) { const s = x => (x + m.vb / 2) * m.s; boog(V, m, s, X, Y, bocht); V.up(s(X), Y * m.s, W0, H0) } else veeg(V, X, Y, bocht);
  };
  const stap = (V, slecht) => { nep += 1 / 60; bot(V, slecht); V.upd(1 / 60, W0, H0) };
  const naarVoetbal = () => { nepklok(); if (!document.getElementById('menu').hidden) document.querySelector('[data-ga=voetbal]').click(); document.getElementById('keuze').hidden = true; return __proef.S.voetbal };
  /* beeldreeks: rijen [[nummer, van, tot], ...] */
  window.voetblad = (rijen, kol = 10, hoog = 470, boven = 225, slecht = 0) => {
    const V = naarVoetbal(), oud = document.querySelector('canvas[style*=fixed]'); if (oud) oud.remove();
    const e = document.createElement('canvas'), w = innerWidth / kol, sch = w / 330, hh = hoog * sch; e.width = innerWidth; e.height = hh * rijen.length; e.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#fff'; const c = e.getContext('2d');
    rijen.forEach(([nr, van, tot, sl], r) => {
      V.over = 1; V.zet(nr); let t = 0;
      for (let i = 0; i < kol; i++) {
        const doel = van + (tot - van) * i / (kol - 1); while (t < doel) { stap(V, sl ?? slecht); t += 1 / 60 }
        const k = document.createElement('canvas'); k.width = 330 * sch; k.height = 700 * sch; const q = k.getContext('2d'); q.scale(sch, sch); V.draw(q, 330, 700); c.drawImage(k, 0, boven * sch, 330 * sch, hh, i * w, r * hh, w - 2, hh - 2);
      }
    }); document.body.append(e);
  };
  /* speelt een oefening of toernooi helemaal uit en vertelt hoe het afliep */
  window.speelUit = (nr, slecht = 0, max = 900) => {
    const V = naarVoetbal(); V.over = 9; V.zet(nr); let t = 0; const log = [];
    while (!V.klaar && t < max) { stap(V, slecht); t += 1 / 60; if (V.T && (V.fase === 'stand' || V.fase === 'prijs')) { log.push(`${V.voor()}-${V.T.tegen}`); const b = document.querySelector('#onder button'); if (b) b.click() } }
    return [V.L.items[nr].id, V.klaar ? document.getElementById('ut').textContent : 'NIET KLAAR ' + V.fase, document.getElementById('up').textContent.slice(0, 60), Math.round(t) + 's', V.score, log.join(' ')].join(' | ');
  };
})();
