/* which learning path (JS or HTML/CSS) is shown on the Learn tab */
import { store } from './store.js';
let cur = store.get('track', null);
const subs = new Set();
export const getTrack = p => cur || (p?.profile?.why === 'site' ? 'web' : 'js');
export function setTrack(t) { cur = t; store.set('track', t); subs.forEach(f => f()); }
export const onTrack = f => { subs.add(f); return () => subs.delete(f); };
