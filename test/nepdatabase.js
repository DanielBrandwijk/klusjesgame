// Alleen voor testen in de browser: vervangt fetch door een database in het geheugen. Wordt niet door de app geladen.
(() => {
  window.echt = window.echt || window.fetch.bind(window);
  const V = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());
  const plus = (s, n) => { const d = new Date(s + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const wd = (s) => ((new Date(s + 'T12:00Z').getUTCDay() + 6) % 7) + 1, ma = (s) => plus(s, 1 - wd(s));
  let nr = 0; const id = () => 'id' + ++nr;
  const DB = window.NEP = { V, plus, gp_personen: [{ id: 'k1', naam: 'Kind Een', soort: 'kind', volgorde: 3 }, { id: 'k2', naam: 'Kind Twee', soort: 'kind', volgorde: 4 }, { id: 'o1', naam: 'Ouder Een', soort: 'ouder', volgorde: 1 }, { id: 'o2', naam: 'Ouder Twee', soort: 'ouder', volgorde: 2 }], kg_kinderen: [], kg_taken: [], kg_dagen: [], kg_regels: [], kg_spel: [], kg_keuzes: [], kg_oefeningen: [], kg_samen: [], kg_push: [], kg_pauzes: [], kg_fotos: [], kg_briefjes: [], kg_groei: [], kg_speeltijd: [], kg_ouders: [], kg_oudertaken: [], kg_oudergedaan: [], kg_post: [], pin: null, uit: false, log: [] };
  const stop = (t) => { throw new Error(t); };
  const regel = (r) => DB.kg_regels.push({ id: id(), periode: null, taak_id: null, gemaakt_op: String(nr).padStart(6, '0'), ...r });
  DB.regel = regel;
  const tijd = (k) => { let r = DB.kg_speeltijd.find((x) => x.kind_id === k && x.datum === V); if (!r) DB.kg_speeltijd.push(r = { kind_id: k, datum: V, seconden: 0, extra_tot: null }); return r; };
  DB.tijd = tijd;
  const RPC = {
    kg_begin({ p_kind, p_wereld }) {
      DB.kg_kinderen.push({ kind_id: p_kind, wereld: p_wereld, pauze: false, begonnen: V, moeilijk: 'gewoon', speeltijd: null, speel_tot: null });
      DB.kg_spel.push({ kind_id: p_kind, beurten: 0, inrichting: {} });
      [['Tanden poetsen, ochtend', 'dag', 10, 5, 1, 'Doe een beetje tandpasta op je borstel.\nPoets twee minuten: binnenkant, buitenkant en bovenkant.\nSpuug uit en spoel je borstel schoon.'], ['Schone kleren aan', 'dag', 10, 5, 1, 'Trek een schone onderbroek en schone sokken aan.\nTrek een schoon shirt en een broek of rok aan.'], ['Bed opmaken', 'dag', 5, 2, 1, 'Leg je kussen recht.\nTrek je dekbed glad.'], ['Wc hygiëne', 'dag', 10, 5, 0, 'Veeg goed af, tot het papier schoon is.\nSpoel door en kijk of de wc schoon is.\nWas je handen met zeep en droog ze af.'], ['Kleren opruimen: vies in de wasmand, schoon in de kast', 'dag', 5, 2], ['Tanden poetsen, avond', 'dag', 10, 5], ['Kamer opruimen', 'week', 20, 10], ['Kleren opvouwen', 'week', 20, 10], ['Tafel dekken', 'bonus', 10, 0], ['Tafel afruimen', 'bonus', 10, 0]]
        .forEach((t, i) => DB.kg_taken.push({ id: id(), kind_id: p_kind, naam: t[0], soort: t[1], plus: t[2], min: t[3], ochtend: !!t[4], uitleg: t[5] || null, uiterlijk: 7, volgorde: i + 1, actief: true }));
    },
    kg_zet({ p_taak, p_datum, p_gedaan }) {
      const t = DB.kg_taken.find((x) => x.id === p_taak), per = t.soort === 'week' ? ma(p_datum) : p_datum, r = DB.kg_regels.find((x) => x.taak_id === p_taak && x.periode === per);
      if (p_gedaan) { if (r) Object.assign(r, { uitkomst: 'ja', punten: t.plus, datum: p_datum }); else regel({ kind_id: t.kind_id, datum: p_datum, periode: per, taak_id: t.id, soort: 'taak', uitkomst: 'ja', punten: t.plus }); }
      else if (r && DB.kg_dagen.some((d) => d.kind_id === t.kind_id && d.datum === p_datum) && (t.soort === 'dag' || (t.soort === 'week' && wd(p_datum) === t.uiterlijk))) Object.assign(r, { uitkomst: 'nee', punten: -t.min });
      else DB.kg_regels = DB.kg_regels.filter((x) => x !== r);
    },
    kg_rondje({ p_kind, p_datum, p_gedaan, p_niet, p_klaar = true }) {
      if (DB.kg_pauzes.some((x) => x.kind_id === p_kind && p_datum >= x.van && (!x.tot || p_datum <= x.tot))) stop('Die dag stond op pauze.');
      if (p_klaar) DB.kg_dagen.push({ kind_id: p_kind, datum: p_datum });
      for (const t of DB.kg_taken.filter((x) => x.kind_id === p_kind && x.actief)) {
        const per = t.soort === 'week' ? ma(p_datum) : p_datum, ja = p_gedaan.includes(t.id), nee = p_niet.includes(t.id) && (t.soort === 'dag' || (t.soort === 'week' && wd(p_datum) === t.uiterlijk));
        if ((ja || nee) && !DB.kg_regels.some((x) => x.taak_id === t.id && x.periode === per)) regel({ kind_id: p_kind, datum: p_datum, periode: per, taak_id: t.id, soort: 'taak', uitkomst: ja ? 'ja' : 'nee', punten: ja ? t.plus : -t.min });
      }
    },
    kg_luister({ p_kind, p_soort }) { regel({ kind_id: p_kind, datum: V, soort: p_soort, uitkomst: p_soort === 'niet' ? 'nee' : 'ja', punten: { niet: -5, meteen: 5, waarschuwing: 0 }[p_soort] }); },
    kg_herstel({ p_regel }) { const r = DB.kg_regels.find((x) => x.id === p_regel) || stop('Goedmaken kan niet.'); Object.assign(r, { uitkomst: 'hersteld', punten: 0 }); },
    kg_beurt({ p_kind }) { const s = DB.kg_spel.find((x) => x.kind_id === p_kind); if (!s.beurten) stop('De oefenbeurten zijn op. Met een klusje krijg je er weer een.'); return --s.beurten; },
    kg_oefening({ p_kind, p_oefening, p_gelukt, p_medaille }) { let o = DB.kg_oefeningen.find((x) => x.kind_id === p_kind && x.oefening === p_oefening); if (!o) DB.kg_oefeningen.push(o = { kind_id: p_kind, oefening: p_oefening, gelukt: 0, best: 0 }); o.gelukt += +p_gelukt; if (p_medaille > o.best) o.best_op = new Date().toISOString(); o.best = Math.max(o.best, p_medaille); },
    kg_kies({ p_kind, p_nr, p_ding }) { const l = DB.kg_keuzes.filter((x) => x.kind_id === p_kind); if (p_nr !== l.length + 1) stop('Er is al gekozen op de andere telefoon.'); if ((p_nr <= 30 ? p_nr * 50 : p_nr <= 60 ? 1500 + (p_nr - 30) * 100 : 4500 + Math.ceil(((p_nr - 60) * 500) / 3)) > DB.kg_regels.filter((x) => x.kind_id === p_kind && x.punten > 0).reduce((a, x) => a + x.punten, 0)) stop('Hiervoor zijn nog niet genoeg punten.'); DB.kg_keuzes.push({ kind_id: p_kind, wereld: DB.kg_kinderen.find((x) => x.kind_id === p_kind).wereld, nr: p_nr, ding: p_ding }); },
    kg_totalen() { const m = {}; for (const r of DB.kg_regels) { const s = r.kind_id + '|' + r.datum, q = m[s] ??= { plus: 0, min: 0 }; if (r.punten > 0) q.plus += r.punten; else q.min -= r.punten; } return Object.entries(m).map(([s, q]) => ({ kind: s.split('|')[0], datum: s.split('|')[1], punten: q.plus - q.min, ...q })); },
    // zelfde regels als in de database: ja telt door, nee begint opnieuw, hersteld en niet ingevuld tellen niet mee
    kg_reeksen() {
      const uit = [];
      for (const t of DB.kg_taken.filter((x) => x.soort === 'dag')) {
        let nu = 0; const st = {}, l = DB.kg_regels.filter((r) => r.taak_id === t.id && r.soort === 'taak').sort((a, b) => (a.datum < b.datum ? -1 : 1));
        for (const r of l) { if (r.uitkomst === 'nee') nu = 0; else if (r.uitkomst === 'ja') { nu++; if ([7, 14, 30, 60, 100, 200, 365, 500].includes(nu)) { st[nu] ??= { n: nu, datum: r.datum, keer: 0 }; st[nu].keer++; } } }
        if (l.length) uit.push({ taak: t.id, kind: t.kind_id, nu, stickers: Object.values(st) });
      }
      return uit;
    },
    kg_speel({ p_kind, p_seconden }) { const r = tijd(p_kind); return r.seconden += Math.min(3600, p_seconden); },
    kg_speel_extra({ p_kind, p_minuten }) { const r = tijd(p_kind); return r.extra_tot = new Date(Math.max(Date.now(), r.extra_tot ? new Date(r.extra_tot) : 0) + p_minuten * 6e4).toISOString(); },
    kg_ouder_vink({ p_taak, p_kind, p_gedaan }) { const t = DB.kg_oudertaken.find((x) => x.id === p_taak), per = t.soort === 'week' ? ma(V) : V; DB.kg_oudergedaan = DB.kg_oudergedaan.filter((x) => x.taak_id !== p_taak || x.periode !== per); if (p_gedaan) DB.kg_oudergedaan.push({ taak_id: p_taak, periode: per, datum: V, kind_id: p_kind }); },
    kg_pin_stand() { return DB.pin !== null; },
    kg_pin_klopt({ p_pin }) { return DB.pin === null ? 'geen' : DB.pin === p_pin ? 'ja' : 'nee'; },
    kg_pin_zet({ p_nieuw, p_oud }) { if (DB.pin !== null && DB.pin !== p_oud && !DB.versIngelogd) return 'nee'; DB.pin = p_nieuw; return 'ja'; }
  };
  const klaar = (d, status = 200) => new Response(d === undefined ? '' : JSON.stringify(d), { status });
  window.fetch = async (u, o = {}) => {
    const url = new URL(u), pad = url.pathname, body = o.body && JSON.parse(o.body), m = o.method || 'GET';
    DB.log.push(m + ' ' + pad);
    if (DB.uit) throw new TypeError('Failed to fetch');
    if (pad.startsWith('/auth') && body && body.password) DB.versIngelogd = body.password !== 'fout';
    if (pad.startsWith('/auth')) return body && body.password === 'fout' ? klaar({ error_code: 'invalid_credentials', msg: 'x' }, 400) : klaar({ access_token: 'a', refresh_token: 'b', expires_in: 3600, user: { id: 'u', email: 'proef@voorbeeld.nl' } });
    const naam = pad.split('/').pop();
    if (pad.includes('/rpc/')) { try { return klaar(JSON.parse(JSON.stringify(RPC[naam](body) ?? null))); } catch (e) { return klaar({ message: e.message }, 400); } }
    const eq = [...url.searchParams].filter(([k, v]) => v.startsWith('eq.') && k !== 'soort').map(([k, v]) => [k, v.slice(3)]), past = (r) => eq.every(([k, v]) => r[k] === v);
    if (m === 'POST' && naam === 'kg_groei') DB.kg_groei = DB.kg_groei.filter((x) => x.kind_id !== body.kind_id || x.stap !== body.stap);
    if (m === 'POST' && naam === 'kg_ouders') DB.kg_ouders = DB.kg_ouders.filter((x) => x.ouder_id !== body.ouder_id);
    if (m === 'POST' && naam === 'kg_post' && DB.kg_post.filter((x) => x.kind_id === body.kind_id).length >= 10) return klaar({ message: 'Je hebt vandaag al 10 keer post gestuurd. Morgen mag het weer.' }, 400);
    if (m === 'POST') { const r = { id: id(), actief: true, gemaakt_op: new Date().toISOString(), ...body }; DB[naam].push(r); return klaar([r]); }
    if (m === 'PATCH') { const l = DB[naam].filter(past);
      if (naam === 'kg_kinderen' && 'pauze' in body) for (const r of l) if (body.pauze !== r.pauze) { if (body.pauze) DB.kg_pauzes.push({ kind_id: r.kind_id, van: V, tot: null }); else { DB.kg_pauzes = DB.kg_pauzes.filter((x) => x.kind_id !== r.kind_id || x.tot || x.van < V); DB.kg_pauzes.forEach((x) => { if (x.kind_id === r.kind_id && !x.tot) x.tot = plus(V, -1); }); } } l.forEach((r) => Object.assign(r, body)); return klaar(l); }
    if (m === 'DELETE') { const l = DB[naam].filter(past); DB[naam] = DB[naam].filter((r) => !past(r)); return klaar(l); }
    const leeg = [...url.searchParams].filter(([, v]) => v === 'is.null' || v === 'not.is.null');
    const alles = DB[naam].filter((r) => (['kg_fotos', 'kg_briefjes', 'kg_post', 'kg_speeltijd'].includes(naam) ? past(r) : 1) && leeg.every(([k, v]) => (r[k] == null) === (v === 'is.null')) && (naam !== 'kg_oudertaken' || !url.searchParams.get('actief') || r.actief) && (naam !== 'kg_oudergedaan' || !url.searchParams.get('periode') || r.periode >= url.searchParams.get('periode').slice(4)));
    const van = +(url.searchParams.get('offset') || 0), aantal = +(url.searchParams.get('limit') || 1000);
    return klaar(alles.slice(van, van + aantal));
  };
  DB.rpc = RPC;
})();
