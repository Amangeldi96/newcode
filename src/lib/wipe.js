/* removes everything this site stored on the device (progress, account link, settings) */
export function wipeLocal() {
  try { Object.keys(localStorage).filter(k => k.startsWith('kodust4:') || k.startsWith('firebase:')).forEach(k => localStorage.removeItem(k)); } catch { /* storage blocked */ }
  try { indexedDB.deleteDatabase('firebaseLocalStorageDb'); } catch { /* ignore */ }
  try { caches.keys().then(ks => ks.forEach(k => caches.delete(k))); } catch { /* ignore */ }
}
/* run before the app starts: no visit for 30 days → nothing stays on this device either */
export function expireLocal(days = 30) {
  try {
    const K = 'kodust4:lastSeen', last = +localStorage.getItem(K) || 0;
    if (last && Date.now() - last > days * 864e5) wipeLocal();
    localStorage.setItem(K, String(Date.now()));
  } catch { /* storage blocked */ }
}
