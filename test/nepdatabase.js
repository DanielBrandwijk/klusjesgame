// Alleen voor testen in de browser: vervangt fetch door een database in het geheugen. Wordt niet door de app geladen.
(() => {
  window.echt = window.echt || window.fetch.bind(window);
  const V = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());
  const plus = (s, n) => { const d = new Date(s + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const wd = (s) => ((new Date(s + 'T12:00Z').getUTCDay() + 6) % 7) + 1, ma = (s) => plus(s, 1 - wd(s));
  let nr = 0; const id = () => 'id' + ++nr;
  const DB = window.NEP = { V, plus, gp_personen: [{ id: 'k1', naam: 'Kind Een', volgorde: 1 }, { id: 'k2', naam: 'Kind Twee', volgorde: 2 }], kg_kinderen: [], kg_taken: [], kg_dagen: [], kg_regels: [], kg_spel: [], kg_keuzes: [], kg_oefeningen: [], kg_samen: [], kg_push: [], uit: false, log: [] };
  const stop = (t) => { throw new Error(t); };
  const regel = (r) => DB.kg_regels.push({ id: id(), periode: null, taak_id: null, gemaakt_op: String(nr).padStart(6, '0'), ...r });
  DB.regel = regel;
  const RPC = {
    kg_begin({ p_kind, p_wereld }) {
      DB.kg_kinderen.push({ kind_id: p_kind, wereld: p_wereld, pauze: false, begonnen: V });
      DB.kg_spel.push({ kind_id: p_kind, beurten: 0, inrichting: {} });
      [['Tanden poetsen, ochtend', 'dag', 10, 5], ['Schone kleren aan', 'dag', 10, 5], ['Bed opmaken', 'dag', 5, 2], ['Wc hygiëne', 'dag', 10, 5], ['Kleren opruimen: vies in de wasmand, schoon in de kast', 'dag', 5, 2], ['Tanden poetsen, avond', 'dag', 10, 5], ['Kamer opruimen', 'week', 20, 10], ['Kleren opvouwen', 'week', 20, 10], ['Tafel dekken', 'bonus', 10, 0], ['Tafel afruimen', 'bonus', 10, 0]]
        .forEach((t, i) => DB.kg_taken.push({ id: id(), kind_id: p_kind, naam: t[0], soort: t[1], plus: t[2], min: t[3], uiterlijk: 7, volgorde: i + 1, actief: true }));
    },
    kg_zet({ p_taak, p_datum, p_gedaan }) {
      const t = DB.kg_taken.find((x) => x.id === p_taak), per = t.soort === 'week' ? ma(p_datum) : p_datum, r = DB.kg_regels.find((x) => x.taak_id === p_taak && x.periode === per);
      if (p_gedaan) { if (r) Object.assign(r, { uitkomst: 'ja', punten: t.plus, datum: p_datum }); else regel({ kind_id: t.kind_id, datum: p_datum, periode: per, taak_id: t.id, soort: 'taak', uitkomst: 'ja', punten: t.plus }); }
      else if (r && DB.kg_dagen.some((d) => d.kind_id === t.kind_id && d.datum === p_datum) && (t.soort === 'dag' || (t.soort === 'week' && wd(p_datum) === t.uiterlijk))) Object.assign(r, { uitkomst: 'nee', punten: -t.min });
      else DB.kg_regels = DB.kg_regels.filter((x) => x !== r);
    },
    kg_rondje({ p_kind, p_datum, p_gedaan, p_niet }) {
      DB.kg_dagen.push({ kind_id: p_kind, datum: p_datum });
      for (const t of DB.kg_taken.filter((x) => x.kind_id === p_kind && x.actief)) {
        const per = t.soort === 'week' ? ma(p_datum) : p_datum, ja = p_gedaan.includes(t.id), nee = p_niet.includes(t.id) && (t.soort === 'dag' || (t.soort === 'week' && wd(p_datum) === t.uiterlijk));
        if ((ja || nee) && !DB.kg_regels.some((x) => x.taak_id === t.id && x.periode === per)) regel({ kind_id: p_kind, datum: p_datum, periode: per, taak_id: t.id, soort: 'taak', uitkomst: ja ? 'ja' : 'nee', punten: ja ? t.plus : -t.min });
      }
    },
    kg_luister({ p_kind, p_soort }) { regel({ kind_id: p_kind, datum: V, soort: p_soort, uitkomst: p_soort === 'niet' ? 'nee' : 'ja', punten: { niet: -5, meteen: 5, waarschuwing: 0 }[p_soort] }); },
    kg_herstel({ p_regel }) { const r = DB.kg_regels.find((x) => x.id === p_regel) || stop('Goedmaken kan niet.'); Object.assign(r, { uitkomst: 'hersteld', punten: 0 }); },
    kg_beurt({ p_kind }) { const s = DB.kg_spel.find((x) => x.kind_id === p_kind); if (!s.beurten) stop('De oefenbeurten zijn op. Met een klusje krijg je er weer een.'); return --s.beurten; },
    kg_oefening({ p_kind, p_oefening, p_gelukt, p_medaille }) { let o = DB.kg_oefeningen.find((x) => x.kind_id === p_kind && x.oefening === p_oefening); if (!o) DB.kg_oefeningen.push(o = { kind_id: p_kind, oefening: p_oefening, gelukt: 0, best: 0 }); o.gelukt += +p_gelukt; o.best = Math.max(o.best, p_medaille); },
    kg_kies({ p_kind, p_nr, p_ding }) { const l = DB.kg_keuzes.filter((x) => x.kind_id === p_kind); if (p_nr !== l.length + 1) stop('Er is al gekozen op de andere telefoon.'); if (Math.min(p_nr, 30) * 50 + Math.max(0, p_nr - 30) * 100 > DB.kg_regels.filter((x) => x.kind_id === p_kind && x.punten > 0).reduce((a, x) => a + x.punten, 0)) stop('Hiervoor zijn nog niet genoeg punten.'); DB.kg_keuzes.push({ kind_id: p_kind, wereld: DB.kg_kinderen.find((x) => x.kind_id === p_kind).wereld, nr: p_nr, ding: p_ding }); },
    kg_totalen() { const m = {}; for (const r of DB.kg_regels) { const s = r.kind_id + '|' + r.datum; m[s] = (m[s] || 0) + r.punten; } return Object.entries(m).map(([s, punten]) => ({ kind: s.split('|')[0], datum: s.split('|')[1], punten })); }
  };
  const klaar = (d, status = 200) => new Response(d === undefined ? '' : JSON.stringify(d), { status });
  window.fetch = async (u, o = {}) => {
    const url = new URL(u), pad = url.pathname, body = o.body && JSON.parse(o.body), m = o.method || 'GET';
    DB.log.push(m + ' ' + pad);
    if (DB.uit) throw new TypeError('Failed to fetch');
    if (pad.startsWith('/auth')) return body && body.password === 'fout' ? klaar({ error_code: 'invalid_credentials', msg: 'x' }, 400) : klaar({ access_token: 'a', refresh_token: 'b', expires_in: 3600, user: { id: 'u', email: 'proef@voorbeeld.nl' } });
    const naam = pad.split('/').pop();
    if (pad.includes('/rpc/')) { try { return klaar(JSON.parse(JSON.stringify(RPC[naam](body) ?? null))); } catch (e) { return klaar({ message: e.message }, 400); } }
    const eq = [...url.searchParams].filter(([k, v]) => v.startsWith('eq.') && k !== 'soort').map(([k, v]) => [k, v.slice(3)]), past = (r) => eq.every(([k, v]) => r[k] === v);
    if (m === 'POST') { const r = { id: id(), actief: true, ...body }; DB[naam].push(r); return klaar([r]); }
    if (m === 'PATCH') { const l = DB[naam].filter(past); l.forEach((r) => Object.assign(r, body)); return klaar(l); }
    if (m === 'DELETE') { const l = DB[naam].filter(past); DB[naam] = DB[naam].filter((r) => !past(r)); return klaar(l); }
    return klaar(DB[naam]);
  };
  DB.rpc = RPC;
})();
