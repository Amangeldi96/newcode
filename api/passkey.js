/* Face ID / fingerprint login (passkeys, WebAuthn) — Vercel serverless function, zero configuration.
   The face / fingerprint never leaves the phone. The phone keeps a private key; we keep its public key
   inside the account (accounts/{ak}.passkeys). To sign in, the phone signs a fresh challenge and this
   function checks the signature with that public key.
   No server secret is needed:
   - every challenge carries its creation time, and the phone's signature covers the challenge, so an old
     signature can't be reused after 5 minutes;
   - the public key is read by the server from Firestore itself (never trusted from the browser).
   POST /api/passkey { action: 'reg-options' | 'reg-verify' | 'auth-options' | 'auth-verify', ... } */
import { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server';
import { randomBytes } from 'crypto';

const API_KEY = 'AIzaSyDyHchJAtr6x1pQIABGl_HKIcpXB-8413I', PROJECT = 'javascript-860f7';
const MAX_AGE = 5 * 60e3;
const b64 = u8 => Buffer.from(u8).toString('base64url');
const unb64 = s => new Uint8Array(Buffer.from(s, 'base64url'));
const host = req => String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
const rpOf = req => { const h = host(req), rpID = h.split(':')[0]; return { rpID, origin: `${rpID === 'localhost' ? 'http' : 'https'}://${h}` }; };
/* challenge = "<time>.<random>" encoded; freshness is checked on verify */
const newChallenge = () => new Uint8Array(Buffer.from(`${Date.now()}.${randomBytes(24).toString('base64url')}`));
const fresh = ch => { try { const t = +Buffer.from(ch, 'base64url').toString().split('.')[0]; return t > 0 && Date.now() - t < MAX_AGE && t - Date.now() < 60e3; } catch { return false; } };

/* read an account with a server-side anonymous Firebase session (rules allow `get` for signed-in users) */
let tok = null;
async function idToken() {
  if (tok && tok.exp > Date.now() + 60e3) return tok.id;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  const j = await r.json(); if (!j.idToken) throw new Error('firebase-auth');
  tok = { id: j.idToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 }; return tok.id;
}
export async function readAccount(ak) {
  if (!/^[0-9a-f]{64}$/.test(ak)) return null;
  if (process.env.PASSKEY_TEST === '1') return globalThis.__pkAccounts?.[ak] || null;
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/accounts/${ak}`, { headers: { Authorization: 'Bearer ' + await idToken() } });
  if (r.status === 404) return null; if (!r.ok) throw new Error('firestore ' + r.status);
  const f = (await r.json()).fields || {}, pk = f.passkeys?.mapValue?.fields || {};
  const passkeys = {}; for (const [id, v] of Object.entries(pk)) { const m = v.mapValue?.fields || {}; passkeys[id] = { publicKey: m.publicKey?.stringValue, counter: +(m.counter?.integerValue || 0), transports: (m.transports?.arrayValue?.values || []).map(x => x.stringValue) }; }
  return { name: f.name?.stringValue || '', passkeys };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const { rpID, origin } = rpOf(req);
  try {
    if (body.action === 'reg-options') {
      const ak = String(body.ak || ''); if (!/^[0-9a-f]{64}$/.test(ak)) return res.status(400).json({ error: 'ak' });
      const name = String(body.name || 'IT Code').slice(0, 40);
      const options = await generateRegistrationOptions({
        rpName: 'IT Code', rpID, userName: name, userDisplayName: name, userID: new TextEncoder().encode(ak), challenge: newChallenge(),
        attestationType: 'none', excludeCredentials: (body.exclude || []).slice(0, 20).map(id => ({ id: String(id) })),
        authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
      });
      return res.json({ options });
    }
    if (body.action === 'reg-verify') {
      const v = await verifyRegistrationResponse({ response: body.response, expectedChallenge: fresh, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true });
      if (!v.verified) return res.status(400).json({ error: 'verify' });
      const c = v.registrationInfo.credential;
      return res.json({ ok: true, passkey: { id: c.id, publicKey: b64(c.publicKey), counter: c.counter, transports: body.response?.response?.transports || [] } });
    }
    if (body.action === 'auth-options') {
      return res.json({ options: await generateAuthenticationOptions({ rpID, userVerification: 'required', challenge: newChallenge() }) });
    }
    if (body.action === 'auth-verify') {
      const r = body.response || {}, handle = r.response?.userHandle;
      const ak = handle ? Buffer.from(handle, 'base64url').toString() : '';
      const acc = await readAccount(ak), cred = acc?.passkeys?.[r.id];
      if (!cred || !cred.publicKey) return res.status(404).json({ error: 'unknown-passkey' });
      const v = await verifyAuthenticationResponse({ response: r, expectedChallenge: fresh, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true, credential: { id: r.id, publicKey: unb64(cred.publicKey), counter: 0, transports: cred.transports } });
      if (!v.verified) return res.status(401).json({ error: 'verify' });
      return res.json({ ok: true, ak });
    }
    if (process.env.PASSKEY_TEST === '1' && body.action === 'test-save') { const a = (globalThis.__pkAccounts[body.ak] = globalThis.__pkAccounts[body.ak] || { name: 'Test', passkeys: {} }); a.passkeys[body.passkey.id] = body.passkey; return res.json({ ok: true }); }
    if (process.env.PASSKEY_TEST === '1' && body.action === 'test-join') { const a = globalThis.__pkAccounts[body.ak]; return res.json({ ok: true, name: a.name, avatar: a.avatar, data: a.data ? JSON.parse(a.data) : null }); }
    return res.status(400).json({ error: 'action' });
  } catch (e) {
    console.error('[passkey]', body.action, e?.message || e);
    return res.status(400).json({ error: 'failed', detail: String(e.message || e).slice(0, 200) });
  }
}
