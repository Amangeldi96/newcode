/* Firebase: every device signs in anonymously; an ACCOUNT is found by a secret nickname
   (never shown to others) and confirmed with the birth year.
   accounts/{ak}  ak = sha256(nick)   → name, avatar, yh = sha256(nick:year), uids[], card fields, data (progress JSON)
   users/{ak}                          → public leaderboard row (name, avatar, xp, …) */
import { store } from './store.js';

const firebaseConfig = {
  apiKey: 'AIzaSyDyHchJAtr6x1pQIABGl_HKIcpXB-8413I',
  authDomain: 'javascript-860f7.firebaseapp.com',
  projectId: 'javascript-860f7',
  storageBucket: 'javascript-860f7.firebasestorage.app',
  messagingSenderId: '972160592629',
  appId: '1:972160592629:web:5730562e877c964f3373bc',
  measurementId: 'G-3PS07N7GCZ',
};

let F = null, ready = null, status = { state: 'wait', uid: null, email: null, error: null };
const subs = new Set();
const setStatus = s => { status = { ...status, ...s }; subs.forEach(f => f(status)); };
export const cloudStatus = () => status;
export const onCloud = f => { subs.add(f); f(status); return () => subs.delete(f); };

export const normNick = n => String(n || '').trim().toLowerCase();
export const nickOk = n => /^[a-zа-яөүңё0-9_.-]{3,16}$/i.test(String(n || '').trim());
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
export const accKey = nick => sha('itcode:' + normNick(nick));
const yearHash = (nick, year) => sha('itcode:' + normNick(nick) + ':' + String(year).trim());
export const myAccount = () => store.get('acct', null);
/* accounts disappear after 30 days without a visit: every visit pushes `expireAt` forward (Firestore TTL deletes expired docs) */
export const KEEP_DAYS = 30;
const expireAt = () => F.S.Timestamp.fromMillis(Date.now() + KEEP_DAYS * 864e5);   // { ak, nick }
export const setAccount = a => store.set('acct', a);

async function load() {
  const [app, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const a = app.initializeApp(firebaseConfig);
  F = { app: a, auth: auth.getAuth(a), db: fs.getFirestore(a), A: auth, S: fs };
  import('firebase/analytics').then(an => an.isSupported().then(ok => ok && an.getAnalytics(a))).catch(() => {});
  return F;
}
export function startCloud() {
  if (ready) return ready;
  ready = (async () => {
    try {
      const f = await load();
      const user = await new Promise(res => { const un = f.A.onAuthStateChanged(f.auth, u => { un(); res(u); }); });
      const u = user || (await f.A.signInAnonymously(f.auth)).user;
      setStatus({ state: 'ok', uid: u.uid, email: u.email || null, error: null });
      return u.uid;
    } catch (e) { setStatus({ state: 'off', error: e.code || e.message }); ready = null; return null; }
  })();
  return ready;
}
const need = async () => { const uid = await startCloud(); if (!uid) throw new Error(status.error || 'offline'); return uid; };
const accDoc = ak => F.S.doc(F.db, 'accounts', ak);

/* ---- registration / login ---- */
export async function nickTaken(nick) { await need(); const s = await F.S.getDoc(accDoc(await accKey(nick))); return s.exists(); }
export async function createAccount({ nick, year, name, avatar }) {
  const uid = await need(), ak = await accKey(nick), ref = accDoc(ak);
  await F.S.runTransaction(F.db, async tx => {
    const s = await tx.get(ref); if (s.exists()) throw Object.assign(new Error('taken'), { code: 'taken' });
    tx.set(ref, { expireAt: expireAt(), name, avatar, yh: await yearHash(nick, year), uids: [uid], xp: 0, rank: 0, streak: 0, stars: 0, lessons: 0, path: '', data: '', created: F.S.serverTimestamp(), updatedAt: F.S.serverTimestamp() });
  });
  setAccount({ ak, nick: nick.trim() });
  return ak;
}
/* public card shown on "is this you?" — no year, no nick */
export async function findAccount(nick) {
  await need(); const s = await F.S.getDoc(accDoc(await accKey(nick)));
  if (!s.exists()) return null; const d = s.data();
  return { name: d.name, avatar: d.avatar, xp: d.xp || 0, rank: d.rank || 0, streak: d.streak || 0, stars: d.stars || 0, lessons: d.lessons || 0, path: d.path || '' };
}
export async function joinAccount(nick, year) {
  const uid = await need(), ak = await accKey(nick), ref = accDoc(ak), s = await F.S.getDoc(ref);
  if (!s.exists()) return { ok: false, why: 'nf' };
  const d = s.data(); if (d.yh !== await yearHash(nick, year)) return { ok: false, why: 'year' };
  if (!(d.uids || []).includes(uid)) await F.S.updateDoc(ref, { uids: F.S.arrayUnion(uid) });
  setAccount({ ak, nick: nick.trim() });
  return { ok: true, data: d.data ? JSON.parse(d.data) : null };
}
export async function getIdToken() {
  if (location.hostname === 'localhost' && store.get('pk_test_token', null)) return store.get('pk_test_token');
  await need(); return F.auth.currentUser.getIdToken();
}
/* passkeys live inside the account document: accounts/{ak}.passkeys.{credId} = { publicKey, counter, transports, device, created } */
export async function savePasskeyToAccount(pk) {
  const acc = myAccount(); await need();
  await F.S.updateDoc(accDoc(acc.ak), new F.S.FieldPath('passkeys', pk.id), { publicKey: pk.publicKey, counter: pk.counter || 0, transports: pk.transports || [], device: pk.device || '', created: Date.now() });
}
export async function listAccountPasskeys() {
  const acc = myAccount(); if (!acc) return []; await need();
  const s = await F.S.getDoc(accDoc(acc.ak)); const m = (s.exists() && s.data().passkeys) || {};
  return Object.entries(m).map(([id, v]) => ({ id, device: v.device, created: v.created }));
}
export async function removePasskeyFromAccount(id) { const acc = myAccount(); await need(); await F.S.updateDoc(accDoc(acc.ak), new F.S.FieldPath('passkeys', id), F.S.deleteField()); }
/* after the server confirmed a passkey: join the account on this device and load it */
export async function joinByKey(ak) {
  const uid = await need(), ref = accDoc(ak), s = await F.S.getDoc(ref);
  if (!s.exists()) throw Object.assign(new Error('unknown-passkey'), { code: 'unknown-passkey' });
  const d = s.data(); if (!(d.uids || []).includes(uid)) await F.S.updateDoc(ref, { uids: F.S.arrayUnion(uid) });
  setAccount({ ak, nick: null });
  return { name: d.name, avatar: d.avatar, data: d.data ? JSON.parse(d.data) : null };
}
/* on every app start: is the account still there? yes → extend its life by 30 days; deleted → 'gone' */
export async function touchAccount() {
  const acc = myAccount(); if (!acc) return 'none';
  try {
    await need(); const s = await F.S.getDoc(accDoc(acc.ak));
    if (!s.exists()) return 'gone';
    await F.S.updateDoc(accDoc(acc.ak), { expireAt: expireAt(), lastSeen: F.S.serverTimestamp() });
    F.S.updateDoc(F.S.doc(F.db, 'users', acc.ak), { expireAt: expireAt() }).catch(() => {});
    return 'ok';
  } catch { return 'offline'; }
}
export function signOutLocal() { store.set('acct', null); }

/* ---- sync ---- */
const timers = {};
const debounce = (k, ms, fn) => { clearTimeout(timers[k]); timers[k] = setTimeout(fn, ms); };
export function pushPublic(row) {
  debounce('pub', 2500, async () => {
    const acc = myAccount(); if (!acc) return;
    try { await need(); await F.S.setDoc(F.S.doc(F.db, 'users', acc.ak), { ...row, expireAt: expireAt(), updatedAt: F.S.serverTimestamp() }, { merge: true }); await F.S.updateDoc(accDoc(acc.ak), { expireAt: expireAt(), name: row.name, avatar: row.avatar, xp: row.xp, rank: row.rank, streak: row.streak, stars: row.stars, lessons: row.lessons, path: row.path || '', updatedAt: F.S.serverTimestamp() }); setStatus({ state: 'ok', error: null }); }
    catch (e) { setStatus({ state: 'off', error: e.code || e.message }); }
  });
}
export function pushProgress(data) {
  debounce('prog', 4000, async () => {
    const acc = myAccount(); if (!acc) return;
    try { await need(); await F.S.updateDoc(accDoc(acc.ak), { data: JSON.stringify(data), expireAt: expireAt(), updatedAt: F.S.serverTimestamp() }); } catch (e) { setStatus({ state: 'off', error: e.code || e.message }); }
  });
}
export async function pullProgress() {
  const acc = myAccount(); if (!acc) return null;
  try { await need(); const s = await F.S.getDoc(accDoc(acc.ak)); const d = s.exists() ? s.data().data : ''; return d ? JSON.parse(d) : null; } catch (e) { setStatus({ state: 'off', error: e.code || e.message }); return null; }
}
export async function leaderboard(myXp) {
  await need(); const acc = myAccount();
  const snap = await F.S.getDocs(F.S.query(F.S.collection(F.db, 'users'), F.S.orderBy('xp', 'desc'), F.S.limit(100)));
  const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  const me = acc ? acc.ak : null;
  let place = me ? rows.findIndex(r => r.id === me) + 1 : 0, total = null;
  try {
    if (!place) place = (await F.S.getCountFromServer(F.S.query(F.S.collection(F.db, 'users'), F.S.where('xp', '>', myXp)))).data().count + 1;
    total = (await F.S.getCountFromServer(F.S.collection(F.db, 'users'))).data().count;
  } catch { /* counts are optional */ }
  return { rows, place, total, uid: me };
}
export async function googleSignIn() { throw new Error('Google кирүү азыр өчүк: ник жана туулган жыл колдонулат'); }
