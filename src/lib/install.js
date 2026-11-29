/* "install on this computer / phone" (PWA) */
import { useSyncExternalStore } from 'react';
let deferred = null; const subs = new Set(); const emit = () => subs.forEach(f => f());
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; emit(); });
  window.addEventListener('appinstalled', () => { deferred = null; emit(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
export const standalone = () => typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
export const useInstall = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => deferred);
export async function install() { if (!deferred) return false; deferred.prompt(); const r = await deferred.userChoice; deferred = null; emit(); return r.outcome === 'accepted'; }
