/* Face ID / fingerprint (passkeys) on the client */
import { startRegistration, startAuthentication } from '@simplewebauthn/browser';
import { getIdToken, myAccount, setAccount } from './cloud.js';
import { store } from './store.js';

export async function passkeySupported() {
  try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch { return false; }
}
export const passkeyOnHere = () => !!store.get('pkOn', false);
async function call(action, extra = {}) {
  const idToken = await getIdToken();
  const r = await fetch('/api/passkey', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, idToken, ...extra }) });
  let j = {}; try { j = await r.json(); } catch { /* not json */ }
  if (!r.ok) throw Object.assign(new Error(j.error || 'http ' + r.status), { code: j.error || 'http', status: r.status });
  return j;
}
const deviceName = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Түзмөк'; };

/* turn on Face ID for the current account on this device */
export async function registerPasskey() {
  const acc = myAccount(); if (!acc) throw Object.assign(new Error('no-account'), { code: 'no-account' });
  const { options } = await call('reg-options', { ak: acc.ak });
  const response = await startRegistration({ optionsJSON: options });
  await call('reg-verify', { response, device: deviceName() });
  store.set('pkOn', true);
  return true;
}
/* sign in with Face ID: the phone shows its saved passkeys for this site */
export async function loginPasskey() {
  const { options } = await call('auth-options');
  const response = await startAuthentication({ optionsJSON: options });
  const r = await call('auth-verify', { response });
  setAccount({ ak: r.ak, nick: null }); store.set('pkOn', true);
  return r;
}
export async function listPasskeys() { const acc = myAccount(); if (!acc) return []; return (await call('list', { ak: acc.ak })).passkeys; }
export async function removePasskey(id) { const acc = myAccount(); await call('remove', { ak: acc.ak, id }); }
/* readable error for the UI */
export function pkError(e, t) {
  const c = (e?.code === 'ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY' ? e?.cause?.name : null) || e?.code || e?.name || '';
  if (c === 'NotAllowedError' || c === 'AbortError') return t('pk_cancel');
  if (c === 'InvalidStateError') return t('pk_exists');
  if (c === 'not-configured') return t('pk_notcfg');
  if (c === 'unknown-passkey') return t('pk_unknown');
  if (c === 'no-account') return t('pk_noacc');
  if (c === 'auth' || /offline|network/i.test(e?.message || '')) return t('w_offline');
  return t('pk_fail') + (c ? ` (${c})` : '');
}
