import { useEffect, useState } from 'react';
import { BotFace } from './ui.jsx';
import { useLang } from '../lib/i18n.js';
import { store } from '../lib/store.js';
import { myAccount } from '../lib/cloud.js';
import { passkeySupported, passkeyOnHere, registerPasskey, pkError } from '../lib/passkey.js';
import { sfx, confetti } from '../lib/sound.js';
import { FaceIcon } from '../screens/Welcome.jsx';

/* offered once after a new account is created: turn on Face ID / fingerprint */
export default function FacePrompt() {
  const [, t] = useLang(), [show, setShow] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [done, setDone] = useState(false);
  useEffect(() => { if (store.get('pkOffer', false) && myAccount() && !passkeyOnHere()) passkeySupported().then(ok => { if (ok) setTimeout(() => setShow(true), 1200); else store.set('pkOffer', false); }); }, []);
  if (!show) return null;
  const close = () => { store.set('pkOffer', false); setShow(false); };
  const on = async () => { setBusy(true); setErr(''); try { await registerPasskey(); setDone(true); sfx.win(); confetti(); store.set('pkOffer', false); setTimeout(() => setShow(false), 1800); } catch (e) { setErr(pkError(e, t)); sfx.err(); } setBusy(false); };
  return <div className="celeb" onClick={close}><div className="celeb-box sticker faceprompt" onClick={e => e.stopPropagation()}>
    <div className="fp-ic">{done ? '✅' : <FaceIcon />}</div>
    <h2>{done ? t('pk_done') : t('pk_title')}</h2>
    {!done && <p className="fp-t">{t('pk_offer')}</p>}
    {err && <p className="werr">{err}</p>}
    {!done && <><button className="btn mint big" disabled={busy} onClick={on}>{busy ? '…' : t('pk_on')}</button><button className="btn" onClick={close}>{t('pk_later')}</button></>}
    {done && <BotFace mood="happy" size={70} />}
  </div></div>;
}
