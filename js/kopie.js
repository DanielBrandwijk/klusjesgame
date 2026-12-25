// Reservekopie: alles van het gezin in één bestand op deze telefoon of computer.
// Niet erin: de pincode, het wachtwoord en de adressen voor de avondmelding.
// Per tabel: waarop gesorteerd wordt, en hoeveel rijen er per keer komen (foto's en post zijn groot).
export const TABELLEN = [
  ['kg_kinderen', 'kind_id'], ['kg_taken', 'id'], ['kg_dagen', 'kind_id,datum'], ['kg_regels', 'id'], ['kg_spel', 'kind_id'],
  ['kg_keuzes', 'kind_id,wereld,nr'], ['kg_oefeningen', 'kind_id,oefening'], ['kg_samen', 'week'], ['kg_pauzes', 'kind_id,van'],
  ['kg_briefjes', 'id'], ['kg_groei', 'kind_id,stap'], ['kg_speeltijd', 'kind_id,datum'], ['kg_ouders', 'ouder_id'],
  ['kg_oudertaken', 'id'], ['kg_oudergedaan', 'taak_id,periode'], ['kg_fotos', 'id', 20], ['kg_post', 'id', 20]
];

// Haalt alles op in stukken, want de database geeft hoogstens 1000 rijen per keer.
export async function verzamel(haal, stap = () => {}) {
  const uit = { app: 'Klusjesgame', soort: 'reservekopie', versie: 1, gemaakt: new Date().toISOString(), tabellen: {} };
  uit.tabellen.gp_personen = await haal('gp_personen', 'select=id,naam,soort,volgorde&soort=in.(kind,ouder)&order=volgorde');
  for (const [i, [tabel, orde, aantal = 500]] of TABELLEN.entries()) {
    const rijen = [];
    for (;;) {
      const deel = await haal(tabel, `select=*&order=${orde}&limit=${aantal}&offset=${rijen.length}`);
      rijen.push(...deel);
      if (deel.length < aantal) break;
    }
    uit.tabellen[tabel] = rijen; stap((i + 1) / TABELLEN.length);
  }
  return uit;
}

export function bewaarBestand(kopie, dag) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(kopie)], { type: 'application/json' })), a = document.createElement('a');
  a.href = url; a.download = `klusjesgame-${dag}.json`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
