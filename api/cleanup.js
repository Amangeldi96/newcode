/* Daily cleanup (Vercel Cron, free): deletes accounts and leaderboard rows that nobody opened for 30 days.
   Every visit moves `expireAt` 30 days forward; here we delete everything whose `expireAt` is in the past.
   Firestore rules allow listing/deleting a document only after its `expireAt` has passed, so no secret is needed. */
const PROJECT = 'javascript-860f7';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

async function expired(collection, beforeIso) {
  const r = await fetch(`${BASE}:runQuery`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: collection }], where: { fieldFilter: { field: { fieldPath: 'expireAt' }, op: 'LESS_THAN', value: { timestampValue: beforeIso } } }, limit: 300 } }),
  });
  if (!r.ok) throw new Error(`${collection} query ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).filter(x => x.document).map(x => x.document.name);
}
async function remove(name) { const r = await fetch(`https://firestore.googleapis.com/v1/${name}`, { method: 'DELETE' }); return r.ok; }

export default async function handler(req, res) {
  // a minute of margin so the rule check (expireAt < request.time) always passes
  const before = new Date(Date.now() - 60e3).toISOString(), out = {};
  try {
    for (const col of ['accounts', 'users']) {
      const names = await expired(col, before); let ok = 0;
      for (const n of names) if (await remove(n)) ok++;
      out[col] = { found: names.length, deleted: ok };
    }
    return res.status(200).json({ ok: true, before, ...out });
  } catch (e) { return res.status(500).json({ ok: false, error: String(e.message || e) }); }
}
