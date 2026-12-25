// Zet een nieuwe versie van de app vanzelf aan, op een moment dat het niet stoort.
export function houdBij(vrij) {
  if (!('serviceWorker' in navigator) || location.hostname === 'localhost') return;
  const sw = navigator.serviceWorker;
  let had = !!sw.controller, nieuw = false;
  const kijk = () => { if (nieuw && !document.hidden && vrij()) { nieuw = false; location.reload(); } };
  sw.addEventListener('controllerchange', () => { if (had) nieuw = true; had = true; kijk(); });
  sw.register('sw.js').then((reg) => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { /* geen verbinding */ }); });
  }).catch(() => { /* werkt ook zonder */ });
  setInterval(kijk, 3000);
}
