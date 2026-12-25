// De avondmelding op deze telefoon. Elke telefoon zet hem zelf aan.
import * as api from './api.js';

export const kanMelden = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const abonnement = async () => (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()) || null;
const bij = (sub) => 'endpoint=eq.' + encodeURIComponent(sub.endpoint);

// null = staat uit op deze telefoon, anders { tijd: '19:00' }
export async function meldStand() {
  const sub = kanMelden() && await abonnement(), r = sub && (await api.haal('kg_push', 'select=tijd&' + bij(sub)))[0];
  return r ? { tijd: r.tijd.slice(0, 5) } : null;
}
export async function meldAan(tijd) {
  if (await Notification.requestPermission() !== 'granted') throw new Error('Meldingen staan uit voor deze app. Zet ze aan bij de instellingen van je telefoon.');
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, f) => setTimeout(() => f(new Error('De app is nog niet klaar. Open hem opnieuw en probeer het nog eens.')), 8000))]);
  const { publiek } = await api.functie('klusjes-melden', { vraag: 'sleutel' });
  const sleutel = Uint8Array.from(atob(publiek.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const bewaar = async () => {
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: sleutel }), j = sub.toJSON();
    try { await api.voegToe('kg_push?on_conflict=endpoint', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, tijd, laatst: null }, 'merge-duplicates'); } catch (e) {
      if (e.offline || e.uitgelogd) throw e;
      await sub.unsubscribe(); // hoorde nog bij het andere account op deze telefoon
      throw Object.assign(e, { opnieuw: true });
    }
    return j.endpoint;
  };
  const endpoint = await bewaar().catch((e) => { if (e.opnieuw) return bewaar(); throw e; });
  await api.functie('klusjes-melden', { vraag: 'test', endpoint }).catch(() => { /* de echte melding komt gewoon */ });
}
export async function meldTijd(tijd) { await api.wijzig('kg_push', bij(await abonnement()), { tijd }); }
export async function meldAf() {
  const sub = kanMelden() && await abonnement();
  if (!sub) return;
  try { await api.verwijder('kg_push', bij(sub)); } finally { await sub.unsubscribe(); }
}
