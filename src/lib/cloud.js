/* Firebase: anonymous account per device (optionally linked to Google), public profile for the leaderboard, private progress backup */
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

async function load() {
  const [app, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const a = app.initializeApp(firebaseConfig);
  F = { app: a, auth: auth.getAuth(a), db: fs.getFirestore(a), A: auth, S: fs };
  import('firebase/analytics').then(an => an.isSupported().then(ok => ok && an.getAnalytics(a))).catch(() => {});
  return F;
}
/* start: sign in anonymously (or reuse the saved session) */
export function startCloud() {
  if (ready) return ready;
  ready = (async () => {
    try {
      const f = await load();
      const user = await new Promise(res => { const un = f.A.onAuthStateChanged(f.auth, u => { un(); res(u); }); });
      const u = user || (await f.A.signInAnonymously(f.auth)).user;
      setStatus({ state: 'ok', uid: u.uid, email: u.email || (u.providerData[0] && u.providerData[0].email) || null, error: null });
      return u.uid;
    } catch (e) { setStatus({ state: 'off', error: e.code || e.message }); return null; }
  })();
  return ready;
}
const timers = {};
const debounce = (k, ms, fn) => { clearTimeout(timers[k]); timers[k] = setTimeout(fn, ms); };

/* public row in the leaderboard */
export function pushPublic(row) {
  debounce('pub', 2500, async () => {
    const uid = await startCloud(); if (!uid) return;
    try { await F.S.setDoc(F.S.doc(F.db, 'users', uid), { ...row, updatedAt: F.S.serverTimestamp() }, { merge: true }); setStatus({ state: 'ok', error: null }); }
    catch (e) { setStatus({ state: 'off', error: e.code || e.message }); }
  });
}
/* private progress backup */
export function pushProgress(data) {
  debounce('prog', 4000, async () => {
    const uid = await startCloud(); if (!uid) return;
    try { await F.S.setDoc(F.S.doc(F.db, 'progress', uid), { data: JSON.stringify(data), updatedAt: F.S.serverTimestamp() }); } catch (e) { setStatus({ state: 'off', error: e.code || e.message }); }
  });
}
export async function pullProgress() {
  const uid = await startCloud(); if (!uid) return null;
  try { const s = await F.S.getDoc(F.S.doc(F.db, 'progress', uid)); return s.exists() ? JSON.parse(s.data().data) : null; } catch (e) { setStatus({ state: 'off', error: e.code || e.message }); return null; }
}
export async function leaderboard(myXp) {
  const uid = await startCloud(); if (!uid) throw new Error(status.error || 'offline');
  const q = F.S.query(F.S.collection(F.db, 'users'), F.S.orderBy('xp', 'desc'), F.S.limit(100));
  const snap = await F.S.getDocs(q);
  const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  let place = rows.findIndex(r => r.id === uid) + 1, total = null;
  try {
    if (!place) place = (await F.S.getCountFromServer(F.S.query(F.S.collection(F.db, 'users'), F.S.where('xp', '>', myXp)))).data().count + 1;
    total = (await F.S.getCountFromServer(F.S.collection(F.db, 'users'))).data().count;
  } catch { /* counts are optional */ }
  return { rows, place, total, uid };
}
/* Google: link this device's anonymous account, or sign into an existing one */
export async function googleSignIn() {
  await startCloud(); const f = F; if (!f) throw new Error(status.error || 'offline');
  const prov = new f.A.GoogleAuthProvider();
  try {
    const r = f.auth.currentUser && f.auth.currentUser.isAnonymous ? await f.A.linkWithPopup(f.auth.currentUser, prov) : await f.A.signInWithPopup(f.auth, prov);
    setStatus({ uid: r.user.uid, email: r.user.email }); return { uid: r.user.uid, switched: false };
  } catch (e) {
    if (e.code === 'auth/credential-already-in-use') { const cred = f.A.GoogleAuthProvider.credentialFromError(e); const r = await f.A.signInWithCredential(f.auth, cred); setStatus({ uid: r.user.uid, email: r.user.email }); return { uid: r.user.uid, switched: true }; }
    throw e;
  }
}
