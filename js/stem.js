// Voorlezen met de Nederlandse stem van de telefoon zelf.
import { lees, bewaar } from './hulp.js';

const S = window.speechSynthesis;
const nl = () => S.getVoices().filter((v) => /^nl\b/i.test(v.lang.replace('_', '-')));
if (S) S.getVoices(); // stemmen alvast laten laden
// Zolang de stemmen nog niet geladen zijn, gaan we ervan uit dat het kan.
export const kanLezen = () => !!S && (!S.getVoices().length || nl().length > 0);

// Vanzelf voorlezen staat per telefoon aan of uit.
export const vanzelf = () => !!lees('voorlezen') && kanLezen();
export const zetVanzelf = (aan) => { bewaar('voorlezen', aan ? 1 : null); if (!aan) zwijg(); };

let klok = 0;
export const praat = () => !!S && (S.speaking || S.pending || !!klok);
export function zwijg() { clearTimeout(klok); klok = 0; if (S) S.cancel(); }
export function zeg(...stukken) {
  if (!kanLezen()) return;
  zwijg();
  const tekst = stukken.filter(Boolean).flatMap((s) => String(s).split('\n')).map((s) => s.trim()).filter(Boolean).map((s) => (/[.!?:]$/.test(s) ? s : s + '.')).join(' ');
  const u = new SpeechSynthesisUtterance(tekst), stem = nl().find((v) => /NL$/i.test(v.lang)) || nl()[0];
  if (stem) u.voice = stem;
  u.lang = 'nl-NL'; u.rate = 0.92;
  klok = setTimeout(() => { klok = 0; S.speak(u); }, 60); // direct na stoppen slaan sommige telefoons de tekst over
}
document.addEventListener('visibilitychange', () => { if (document.hidden) zwijg(); });
addEventListener('pagehide', zwijg);
export const LUID = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500V4.500L8 9Z" fill="currentColor"/><path d="M16.200 9a4.200 4.200 0 0 1 0 6M18.800 6.400a8 8 0 0 1 0 11.200" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
