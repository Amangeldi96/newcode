/* Face ID / fingerprint login (passkeys, WebAuthn) — Vercel serverless function.
   POST /api/passkey  { action, idToken, ... }
     reg-options  → options to create a passkey for the signed-in account (device must already be in accounts/{ak}.uids)
     reg-verify   → checks the new passkey and saves its public key
     auth-options → options to sign in with any saved passkey (discoverable credential)
     auth-verify  → checks the signature, adds this device to the account, returns the account
   The face / fingerprint never leaves the phone: the phone signs a random challenge with a private key,
   and here we check the signature with the public key saved at registration.
   Needs env FIREBASE_SERVICE_ACCOUNT (the service-account JSON from Firebase → Project settings → Service accounts). */
import { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server';
import { getStore } from './_store.js';

const b64 = u8 => Buffer.from(u8).toString('base64url');
const unb64 = s => new Uint8Array(Buffer.from(s, 'base64url'));
const host = req => String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
const rp = req => { const h = host(req); const rpID = h.split(':')[0]; const local = rpID === 'localhost'; return { rpID, origin: `${local ? 'http' : 'https'}://${h}` }; };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let store;
  try { store = await getStore(); } catch (e) { return res.status(503).json({ error: 'not-configured', detail: String(e.message || e) }); }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const { action, idToken } = body;
  let uid;
  try { uid = await store.verifyToken(idToken); } catch { return res.status(401).json({ error: 'auth' }); }
  const { rpID, origin } = rp(req);
  try {
    if (action === 'reg-options') {
      const ak = String(body.ak || ''); const acc = await store.getAccount(ak);
      if (!acc || !(acc.uids || []).includes(uid)) return res.status(403).json({ error: 'not-owner' });
      const existing = await store.listPasskeys(ak);
      const options = await generateRegistrationOptions({
        rpName: 'IT Code', rpID, userName: acc.name || 'IT Code', userDisplayName: acc.name || 'IT Code', userID: new TextEncoder().encode(ak.slice(0, 32)),
        attestationType: 'none', excludeCredentials: existing.map(c => ({ id: c.id, transports: c.transports })),
        authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
      });
      await store.saveChallenge(uid, { challenge: options.challenge, ak, kind: 'reg', exp: Date.now() + 5 * 60e3 });
      return res.json({ options });
    }
    if (action === 'reg-verify') {
      const ch = await store.takeChallenge(uid);
      if (!ch || ch.kind !== 'reg' || ch.exp < Date.now()) return res.status(400).json({ error: 'challenge' });
      const v = await verifyRegistrationResponse({ response: body.response, expectedChallenge: ch.challenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true });
      if (!v.verified) return res.status(400).json({ error: 'verify' });
      const c = v.registrationInfo.credential;
      await store.savePasskey(ch.ak, { id: c.id, publicKey: b64(c.publicKey), counter: c.counter, transports: body.response?.response?.transports || [], device: String(body.device || '').slice(0, 60), created: Date.now() });
      return res.json({ ok: true });
    }
    if (action === 'auth-options') {
      const options = await generateAuthenticationOptions({ rpID, userVerification: 'required' });
      await store.saveChallenge(uid, { challenge: options.challenge, kind: 'auth', exp: Date.now() + 5 * 60e3 });
      return res.json({ options });
    }
    if (action === 'auth-verify') {
      const ch = await store.takeChallenge(uid);
      if (!ch || ch.kind !== 'auth' || ch.exp < Date.now()) return res.status(400).json({ error: 'challenge' });
      const credId = body.response?.id; const ak = credId && await store.findPasskeyAccount(credId);
      if (!ak) return res.status(404).json({ error: 'unknown-passkey' });
      const cred = await store.getPasskey(ak, credId);
      const v = await verifyAuthenticationResponse({ response: body.response, expectedChallenge: ch.challenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true, credential: { id: cred.id, publicKey: unb64(cred.publicKey), counter: cred.counter || 0, transports: cred.transports } });
      if (!v.verified) return res.status(401).json({ error: 'verify' });
      await store.updatePasskeyCounter(ak, credId, v.authenticationInfo.newCounter);
      const acc = await store.addDevice(ak, uid);
      return res.json({ ok: true, ak, name: acc.name, avatar: acc.avatar, data: acc.data ? JSON.parse(acc.data) : null });
    }
    if (action === 'list') {
      const ak = String(body.ak || ''); const acc = await store.getAccount(ak);
      if (!acc || !(acc.uids || []).includes(uid)) return res.status(403).json({ error: 'not-owner' });
      return res.json({ passkeys: (await store.listPasskeys(ak)).map(c => ({ id: c.id, device: c.device, created: c.created })) });
    }
    if (action === 'remove') {
      const ak = String(body.ak || ''); const acc = await store.getAccount(ak);
      if (!acc || !(acc.uids || []).includes(uid)) return res.status(403).json({ error: 'not-owner' });
      await store.removePasskey(ak, String(body.id || '')); return res.json({ ok: true });
    }
    return res.status(400).json({ error: 'action' });
  } catch (e) {
    return res.status(400).json({ error: 'failed', detail: String(e.message || e) });
  }
}
