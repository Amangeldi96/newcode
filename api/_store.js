/* storage for passkeys: Firestore through firebase-admin (production) or memory (local tests: PASSKEY_TEST=1).
   Collections used only by the server (client rules deny them):
     accounts/{ak}/passkeys/{credId}   public key, counter, transports
     passkeyIndex/{credId}            { ak }   — find the account from a passkey
     passkeyChallenges/{uid}          one pending challenge per device */
let cached = null;

function memoryStore() {
  const M = (globalThis.__pkMem = globalThis.__pkMem || { accounts: {}, passkeys: {}, index: {}, ch: {} });
  return {
    verifyToken: async t => { if (!/^test:/.test(t || '')) throw new Error('auth'); return t.slice(5); },
    getAccount: async ak => M.accounts[ak] || null,
    listPasskeys: async ak => Object.values(M.passkeys[ak] || {}),
    saveChallenge: async (uid, c) => { M.ch[uid] = c; },
    takeChallenge: async uid => { const c = M.ch[uid]; delete M.ch[uid]; return c || null; },
    savePasskey: async (ak, c) => { (M.passkeys[ak] = M.passkeys[ak] || {})[c.id] = c; M.index[c.id] = ak; },
    findPasskeyAccount: async id => M.index[id] || null,
    getPasskey: async (ak, id) => (M.passkeys[ak] || {})[id],
    updatePasskeyCounter: async (ak, id, n) => { M.passkeys[ak][id].counter = n; },
    addDevice: async (ak, uid) => { const a = M.accounts[ak]; if (!a.uids.includes(uid)) a.uids.push(uid); return a; },
    removePasskey: async (ak, id) => { delete (M.passkeys[ak] || {})[id]; delete M.index[id]; },
    _mem: M,
  };
}

async function firestoreStore() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
  const sa = JSON.parse(raw); if (sa.private_key) sa.private_key = sa.private_key.replace(/\\n/g, '\n');
  const { initializeApp, getApps, cert } = await import('firebase-admin/app');
  const { getFirestore, FieldValue } = await import('firebase-admin/firestore');
  const { getAuth } = await import('firebase-admin/auth');
  const app = getApps()[0] || initializeApp({ credential: cert(sa) });
  const db = getFirestore(app), auth = getAuth(app);
  const acc = ak => db.collection('accounts').doc(ak);
  return {
    verifyToken: async t => (await auth.verifyIdToken(String(t || ''))).uid,
    getAccount: async ak => { if (!/^[0-9a-f]{64}$/.test(ak)) return null; const s = await acc(ak).get(); return s.exists ? s.data() : null; },
    listPasskeys: async ak => (await acc(ak).collection('passkeys').get()).docs.map(d => d.data()),
    saveChallenge: async (uid, c) => { await db.collection('passkeyChallenges').doc(uid).set(c); },
    takeChallenge: async uid => { const ref = db.collection('passkeyChallenges').doc(uid); const s = await ref.get(); if (!s.exists) return null; await ref.delete(); return s.data(); },
    savePasskey: async (ak, c) => { await acc(ak).collection('passkeys').doc(c.id).set(c); await db.collection('passkeyIndex').doc(c.id).set({ ak }); },
    findPasskeyAccount: async id => { const s = await db.collection('passkeyIndex').doc(id).get(); return s.exists ? s.data().ak : null; },
    getPasskey: async (ak, id) => { const s = await acc(ak).collection('passkeys').doc(id).get(); return s.exists ? s.data() : null; },
    updatePasskeyCounter: async (ak, id, n) => { await acc(ak).collection('passkeys').doc(id).update({ counter: n, used: Date.now() }); },
    addDevice: async (ak, uid) => { await acc(ak).update({ uids: FieldValue.arrayUnion(uid) }); return (await acc(ak).get()).data(); },
    removePasskey: async (ak, id) => { await acc(ak).collection('passkeys').doc(id).delete(); await db.collection('passkeyIndex').doc(id).delete(); },
  };
}

export async function getStore() {
  if (cached) return cached;
  cached = process.env.PASSKEY_TEST === '1' ? memoryStore() : await firestoreStore();
  return cached;
}
