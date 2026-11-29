/* Face ID / fingerprint (passkeys) on the client — free, no server secrets */
import { startRegistration, startAuthentication } from '@simplewebauthn/browser';
import { myAccount, savePasskeyToAccount, listAccountPasskeys, removePasskeyFromAccount, joinByKey } from './cloud.js';
import { store } from './store.js';

export async function passkeySupported() {
  try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch { return false; }
}
export const passkeyOnHere = () => !!store.get('pkOn', false);
async function call(action, extra = {}) {
  let r; try { r = await fetch('/api/passkey', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...extra }) }); } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); }
  let j = {}; try { j = await r.json(); } catch { /* not json: e.g. dev server without /api */ }
  if (!r.ok || (!j.options && !j.ok)) throw Object.assign(new Error(j.error || 'http ' + r.status), { code: j.error || (r.status === 404 ? 'no-api' : 'http'), status: r.status });
  return j;
}
/* local tests only (localhost + flag): keep passkeys in the test server's memory instead of Firestore */
const testMem = () => location.hostname === 'localhost' && store.get('pk_mem', false);
const deviceName = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Түзмөк'; };

export async function registerPasskey(name) {
  const acc = myAccount(); if (!acc) throw Object.assign(new Error('no-account'), { code: 'no-account' });
  let exclude = []; if (!testMem()) try { exclude = (await listAccountPasskeys()).map(k => k.id); } catch { /* offline: server excludes nothing */ }
  const { options } = await call('reg-options', { ak: acc.ak, name: name || 'IT Code', exclude });
  const response = await startRegistration({ optionsJSON: options });
  const { passkey } = await call('reg-verify', { response });
  if (testMem()) await call('test-save', { ak: acc.ak, passkey: { ...passkey, device: deviceName() } }); else await savePasskeyToAccount({ ...passkey, device: deviceName() });
  store.set('pkOn', true);
  return true;
}
export async function loginPasskey() {
  const { options } = await call('auth-options');
  const response = await startAuthentication({ optionsJSON: options });
  const { ak } = await call('auth-verify', { response });
  const r = testMem() ? { ...(await call('test-join', { ak })), } : await joinByKey(ak);
  if (testMem()) (await import('./cloud.js')).setAccount({ ak, nick: null });
  store.set('pkOn', true);
  return r;
}
export const listPasskeys = () => listAccountPasskeys();
export const removePasskey = id => removePasskeyFromAccount(id);
export function pkError(e, t) {
  const c = (e?.code === 'ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY' ? e?.cause?.name : null) || e?.code || e?.name || '';
  if (c === 'NotAllowedError' || c === 'AbortError') return t('pk_cancel');
  if (c === 'InvalidStateError' || c === 'ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED') return t('pk_exists');
  if (c === 'unknown-passkey') return t('pk_unknown');
  if (c === 'no-account') return t('pk_noacc');
  if (c === 'offline' || c === 'no-api' || /offline|network|permission/i.test(e?.message || '')) return t('w_offline');
  return t('pk_fail') + (c ? ` (${c})` : '');
}
