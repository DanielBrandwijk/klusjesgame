// Kleine hulpjes voor alle schermen.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let klok;
export function meld(tekst, fout = false) {
  const el = document.getElementById('melding');
  el.textContent = tekst;
  el.classList.toggle('fout', fout);
  el.classList.add('zichtbaar');
  clearTimeout(klok);
  klok = setTimeout(() => el.classList.remove('zichtbaar'), fout ? 6000 : 3000);
}

// Eigen voorvoegsel: de Gezinsplanner staat op hetzelfde adres.
export function lees(sleutel, anders = null) {
  try { return JSON.parse(localStorage.getItem('klusjesgame.' + sleutel)) ?? anders; } catch (e) { return anders; }
}
export function bewaar(sleutel, waarde) {
  try {
    if (waarde === null) localStorage.removeItem('klusjesgame.' + sleutel);
    else localStorage.setItem('klusjesgame.' + sleutel, JSON.stringify(waarde));
  } catch (e) { /* opslag vol of uitgeschakeld */ }
}
